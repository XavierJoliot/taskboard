// Store local de la page « détail projet » : il détient l'état (signals) et la logique (appels HTTP).
// Fourni dans les `providers` du composant (pas en root) : une instance par page, détruite avec elle.
// Le composant ne fait plus que lire ces signals et déclencher les actions (load, addTask, moveTask…).
import { HttpErrorResponse } from '@angular/common/http';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Column } from '../models/kanban.model';
import { ProjectDetail } from '../models/project.model';
import { Task, TaskStatus } from '../models/task.model';
import { ProjectService } from '../services/project.service';

@Injectable()
export class ProjectDetailStore {
  private projectService = inject(ProjectService);
  private toastTimer: ReturnType<typeof setTimeout> | undefined;

  // Signals privés en écriture, exposés en lecture seule : seul le store peut modifier l'état
  private readonly _project = signal<ProjectDetail | null>(null);
  private readonly _loading = signal(true);
  private readonly _error = signal<string | null>(null);
  private readonly _toast = signal<string | null>(null);

  readonly project = this._project.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  // Message éphémère (ex. : déplacement refusé par l'API), effacé automatiquement après 4 s
  readonly toast = this._toast.asReadonly();

  constructor() {
    // Store fourni par le composant : il est détruit avec la page → on annule le timer en cours
    inject(DestroyRef).onDestroy(() => clearTimeout(this.toastTimer));
  }

  // computed : les colonnes se RECALCULENT toutes seules dès que project change
  // (ex. : quand on ajoute une tâche, elle apparaît dans la bonne colonne sans code en plus)
  readonly columns = computed<Column[]>(() => {
    const tasks = this._project()?.tasks ?? [];
    const byStatus = (status: TaskStatus) =>
      tasks
        .filter((task) => task.status === status)
        .sort((a, b) => a.priority - b.priority);

    return [
      { status: 'todo', label: 'À faire', dot: 'bg-zinc-400', tasks: byStatus('todo') },
      { status: 'in_progress', label: 'En cours', dot: 'bg-amber-400', tasks: byStatus('in_progress') },
      { status: 'done', label: 'Terminées', dot: 'bg-emerald-500', tasks: byStatus('done') },
    ];
  });

  load(id: number): void {
    this._loading.set(true);
    this._error.set(null);

    this.projectService.getProject(id).subscribe({
      next: (project) => {
        this._project.set(project);
        this._loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        // 403 = le Voter Symfony a refusé ; 404 = le projet n'existe pas
        this._error.set(
          err.status === 403
            ? "Ce projet ne t'appartient pas."
            : 'Projet introuvable.',
        );
        this._loading.set(false);
      },
    });
  }

  addTask(task: Task): void {
    // update() : on calcule le nouvel état à partir de l'ancien, SANS le muter (≈ setState(prev => ...))
    this._project.update((project) =>
      project ? { ...project, tasks: [...project.tasks, task] } : project,
    );
  }

  // La tâche a déjà été enregistrée (PUT) par TaskFormComponent : on aligne simplement l'état local
  updateTask(task: Task): void {
    this.patchTask(task.id, task);
  }

  /**
   * Suppression PESSIMISTE : on attend la confirmation de l'API AVANT de retirer la carte.
   * Contrairement au drag & drop (optimiste), une suppression est irréversible : faire disparaître
   * la carte puis la « ressusciter » en cas d'erreur serait trompeur. On préfère 200 ms d'attente.
   * Renvoie une Promise<boolean> : l'appelant sait quand c'est fini (ex. : fermer la confirmation).
   */
  async deleteTask(taskId: number): Promise<boolean> {
    try {
      await firstValueFrom(this.projectService.deleteTask(taskId));
    } catch (err) {
      this.showToast(this.apiMessage(err, 'Impossible de supprimer la tâche.'));
      return false;
    }
    this._project.update((project) =>
      project ? { ...project, tasks: project.tasks.filter((t) => t.id !== taskId) } : project,
    );
    return true;
  }

  async renameProject(name: string): Promise<boolean> {
    const project = this._project();
    if (!project) {
      return false;
    }
    try {
      const saved = await firstValueFrom(this.projectService.renameProject(project.id, name));
      // La réponse (groupe project:list) ne contient pas les tâches : on ne fusionne que nom et date
      this._project.update((p) => (p ? { ...p, name: saved.name, updatedAt: saved.updatedAt } : p));
      return true;
    } catch (err) {
      this.showToast(this.apiMessage(err, 'Impossible de renommer le projet.'));
      return false;
    }
  }

  // Pessimiste aussi : la redirection vers /projects n'a lieu que si l'API a bien supprimé
  async deleteProject(): Promise<boolean> {
    const project = this._project();
    if (!project) {
      return false;
    }
    try {
      await firstValueFrom(this.projectService.deleteProject(project.id));
      return true;
    } catch (err) {
      this.showToast(this.apiMessage(err, 'Impossible de supprimer le projet.'));
      return false;
    }
  }

  /**
   * Drag & drop : mise à jour OPTIMISTE puis appel API, avec ROLLBACK si l'API refuse.
   * L'utilisateur voit la carte bouger instantanément, sans attendre le réseau.
   */
  moveTask(taskId: number, newStatus: TaskStatus): void {
    const task = this._project()?.tasks.find((t) => t.id === taskId);
    // Carte lâchée dans sa propre colonne (ou tâche inconnue) : rien à faire
    if (!task || task.status === newStatus) {
      return;
    }
    const previousStatus = task.status;

    // 1. Optimiste : on déplace la carte tout de suite (columns est recalculé automatiquement)
    this.patchTask(taskId, { status: newStatus });

    // 2. Persistance en base
    this.projectService.changeTaskStatus(taskId, newStatus).subscribe({
      // On aligne la tâche sur la version renvoyée par le serveur (source de vérité)
      next: (saved) => this.patchTask(taskId, saved),
      error: (err: HttpErrorResponse) => {
        // 3. Rollback : on remet l'ancien statut de CETTE tâche uniquement
        this.patchTask(taskId, { status: previousStatus });
        this.showToast(this.apiMessage(err, 'Impossible de déplacer la tâche.'));
      },
    });
  }

  // Remplace une tâche par une copie modifiée, sans muter l'état existant
  private patchTask(taskId: number, changes: Partial<Task>): void {
    this._project.update((project) =>
      project
        ? {
            ...project,
            tasks: project.tasks.map((t) => (t.id === taskId ? { ...t, ...changes } : t)),
          }
        : project,
    );
  }

  // Format de l'ApiExceptionSubscriber : { error: { code, message } }
  private apiMessage(err: unknown, fallback: string): string {
    return (err as HttpErrorResponse)?.error?.error?.message ?? fallback;
  }

  private showToast(message: string): void {
    clearTimeout(this.toastTimer); // un nouveau message repart pour 4 s pleines
    this._toast.set(message);
    this.toastTimer = setTimeout(() => this._toast.set(null), 4000);
  }
}
