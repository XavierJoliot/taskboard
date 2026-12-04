// Composant « smart » (conteneur) de la page détail projet : il orchestre, il n'affiche presque rien lui-même.
// Il lit l'id dans l'URL, demande au store de charger le projet, et relie le formulaire au store.
import { CdkDropListGroup } from '@angular/cdk/drag-drop';
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Task } from '../models/task.model';
import { KanbanColumnComponent } from '../components/kanban-column/kanban-column.component';
import { ProjectDetailStore } from '../state/project-detail.store';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [RouterLink, DatePipe, TaskFormComponent, KanbanColumnComponent, CdkDropListGroup],
  // Une instance du store PAR composant : l'état naît et meurt avec la page
  providers: [ProjectDetailStore],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.css',
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  readonly store = inject(ProjectDetailStore);

  // État purement d'interface (formulaire ouvert/fermé) : il reste dans le composant
  readonly showForm = signal(false);

  ngOnInit(): void {
    // Le :id de la route /projects/:id
    this.store.load(Number(this.route.snapshot.paramMap.get('id')));
  }

  // Appelé quand l'enfant (TaskFormComponent) émet l'événement "created"
  onTaskCreated(task: Task): void {
    this.store.addTask(task);
    this.showForm.set(false);
  }
}
