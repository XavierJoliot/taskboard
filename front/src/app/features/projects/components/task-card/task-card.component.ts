// Composant de présentation (« dumb ») : affiche UNE carte de tâche.
// Il ne connaît ni l'API ni le store : il reçoit sa donnée via input() et se contente de l'afficher.
// Modifier / Supprimer : il ÉMET une intention (output), c'est le composant smart qui agit.
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Task } from '../../models/task.model';
import { IsOverduePipe } from '../../pipes/is-overdue.pipe';
import { PriorityClassPipe } from '../../pipes/priority-class.pipe';
import { PriorityLabelPipe } from '../../pipes/priority-label.pipe';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [DatePipe, PriorityLabelPipe, PriorityClassPipe, IsOverduePipe],
  templateUrl: './task-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // L'élément hôte est inline par défaut : 'block' préserve les marges/espacements du parent (space-y-3, grid)
  host: { class: 'block' },
})
export class TaskCardComponent {
  readonly task = input.required<Task>();
  readonly editRequested = output<Task>();
  readonly deleteRequested = output<Task>();
}
