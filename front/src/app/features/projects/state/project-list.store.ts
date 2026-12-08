// Store local de la page « mes projets » : même principe que ProjectDetailStore.
// Il détient la liste (signals) et fait les appels HTTP de création / renommage / suppression.
// Les actions d'écriture renvoient une Promise<boolean> : le composant sait quand fermer un formulaire.
import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Project } from '../models/project.model';
import { ProjectService } from '../services/project.service';

@Injectable()
export class ProjectListStore {
  private projectService = inject(ProjectService);

  private readonly _projects = signal<Project[]>([]);
  private readonly _loading = signal(true);
  private readonly _error = signal<string | null>(null);
  // Erreur d'une ACTION (créer, renommer, supprimer) : la liste reste affichée, on montre juste un bandeau
  private readonly _actionError = signal<string | null>(null);
  private readonly _saving = signal(false);

  readonly projects = this._projects.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly actionError = this._actionError.asReadonly();
  readonly saving = this._saving.asReadonly();

  load(): void {
    this._loading.set(true);
    this._error.set(null);

    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this._projects.set(projects);
        this._loading.set(false);
      },
      error: () => {
        this._error.set('Impossible de charger les projets.');
        this._loading.set(false);
      },
    });
  }

  create(name: string): Promise<boolean> {
    return this.run('Impossible de créer le projet.', async () => {
      const project = await firstValueFrom(this.projectService.createProject(name));
      this._projects.update((projects) => [...projects, project]);
    });
  }

  rename(id: number, name: string): Promise<boolean> {
    return this.run('Impossible de renommer le projet.', async () => {
      const saved = await firstValueFrom(this.projectService.renameProject(id, name));
      this._projects.update((projects) => projects.map((p) => (p.id === id ? saved : p)));
    });
  }

  // Pessimiste : la carte ne disparaît qu'une fois la suppression confirmée par l'API
  delete(id: number): Promise<boolean> {
    return this.run('Impossible de supprimer le projet.', async () => {
      await firstValueFrom(this.projectService.deleteProject(id));
      this._projects.update((projects) => projects.filter((p) => p.id !== id));
    });
  }

  clearActionError(): void {
    this._actionError.set(null);
  }

  // Squelette commun des actions : saving pendant l'appel, message de l'API en cas d'échec
  private async run(fallback: string, action: () => Promise<void>): Promise<boolean> {
    this._saving.set(true);
    this._actionError.set(null);
    try {
      await action();
      return true;
    } catch (err) {
      // Format de l'ApiExceptionSubscriber : { error: { code, message } }
      this._actionError.set((err as HttpErrorResponse)?.error?.error?.message ?? fallback);
      return false;
    } finally {
      this._saving.set(false);
    }
  }
}
