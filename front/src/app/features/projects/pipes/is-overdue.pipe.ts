// Pipe pur : indique si une tâche est en retard (échéance passée ET statut différent de « done »).
// Remplace l'ancienne méthode isOverdue() du composant, qui était réévaluée à chaque détection de changements.
import { Pipe, PipeTransform } from '@angular/core';
import { Task } from '../models/task.model';

@Pipe({ name: 'isOverdue', standalone: true, pure: true })
export class IsOverduePipe implements PipeTransform {
  transform(task: Pick<Task, 'dueDate' | 'status'>): boolean {
    if (!task.dueDate || task.status === 'done') {
      return false;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(task.dueDate) < today;
  }
}
