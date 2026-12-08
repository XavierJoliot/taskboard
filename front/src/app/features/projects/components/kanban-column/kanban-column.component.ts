// Composant de présentation (« dumb ») : affiche UNE colonne du kanban (en-tête + liste de cartes).
// Il reçoit la colonne déjà calculée par le store et délègue l'affichage de chaque tâche à app-task-card.
// Drag & drop : il ne sait PAS persister ; il se contente d'émettre taskDropped vers le parent (smart).
import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Column } from '../../models/kanban.model';
import { Task, TaskStatus } from '../../models/task.model';
import { TaskCardComponent } from '../task-card/task-card.component';

export interface TaskDropEvent {
  taskId: number;
  status: TaskStatus;
}

@Component({
  selector: 'app-kanban-column',
  standalone: true,
  imports: [TaskCardComponent, CdkDropList, CdkDrag],
  templateUrl: './kanban-column.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // L'élément hôte est inline par défaut : 'block' préserve les marges/espacements du parent (space-y-3, grid)
  host: { class: 'block' },
})
export class KanbanColumnComponent {
  readonly column = input.required<Column>();
  // output() : « une carte a été lâchée dans MA colonne » → c'est le parent qui décide quoi en faire
  readonly taskDropped = output<TaskDropEvent>();
  // Simple relais des intentions de la carte vers le parent (la colonne reste presentational)
  readonly taskEdit = output<Task>();
  readonly taskDelete = output<Task>();

  onDrop(event: CdkDragDrop<Column, Column, Task>): void {
    // Lâchée dans sa colonne d'origine : pas de changement de statut (l'ordre est fixé par la priorité)
    if (event.previousContainer === event.container) {
      return;
    }
    this.taskDropped.emit({ taskId: event.item.data.id, status: this.column().status });
  }
}
