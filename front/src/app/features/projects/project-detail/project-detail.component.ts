// Composant « smart » (conteneur) de la page détail projet : il orchestre, il n'affiche presque rien lui-même.
// Il lit l'id dans l'URL, demande au store de charger le projet, et relie formulaires / cartes / dialogues au store.
import { CdkDropListGroup } from '@angular/cdk/drag-drop';
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { KanbanColumnComponent } from '../components/kanban-column/kanban-column.component';
import { ProjectNameFormComponent } from '../components/project-name-form/project-name-form.component';
import { Task } from '../models/task.model';
import { ProjectDetailStore } from '../state/project-detail.store';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    TaskFormComponent,
    KanbanColumnComponent,
    CdkDropListGroup,
    ConfirmDialogComponent,
    ProjectNameFormComponent,
  ],
  // Une instance du store PAR composant : l'état naît et meurt avec la page
  providers: [ProjectDetailStore],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.css',
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  readonly store = inject(ProjectDetailStore);

  // États purement d'interface (ce qui est ouvert / en cours) : ils restent dans le composant
  readonly showForm = signal(false);
  readonly editingTask = signal<Task | null>(null);
  readonly taskToDelete = signal<Task | null>(null);
  readonly renaming = signal(false);
  readonly confirmProjectDelete = signal(false);
  readonly busy = signal(false);

  ngOnInit(): void {
    // Le :id de la route /projects/:id
    this.store.load(Number(this.route.snapshot.paramMap.get('id')));
  }

  // Appelé quand l'enfant (TaskFormComponent) émet l'événement "created"
  onTaskCreated(task: Task): void {
    this.store.addTask(task);
    this.showForm.set(false);
  }

  onTaskUpdated(task: Task): void {
    this.store.updateTask(task);
    this.editingTask.set(null);
  }

  async onRename(name: string): Promise<void> {
    await this.run(() => this.store.renameProject(name), () => this.renaming.set(false));
  }

  async onConfirmTaskDelete(task: Task): Promise<void> {
    await this.run(() => this.store.deleteTask(task.id), () => this.taskToDelete.set(null));
  }

  async onConfirmProjectDelete(): Promise<void> {
    await this.run(() => this.store.deleteProject(), () => this.router.navigate(['/projects']));
  }

  // Active « busy » pendant l'appel ; n'exécute la suite (fermer, rediriger) qu'en cas de succès
  private async run(action: () => Promise<boolean>, onSuccess: () => unknown): Promise<void> {
    this.busy.set(true);
    const ok = await action();
    this.busy.set(false);
    if (ok) {
      onSuccess();
    }
  }
}
