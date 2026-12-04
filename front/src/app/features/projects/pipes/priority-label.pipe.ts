// Pipe pur : transforme une priorité numérique (1, 2, 3) en libellé lisible (Haute, Moyenne, Basse).
// « Pur » = Angular ne le recalcule que si la valeur d'entrée change (contrairement à une méthode appelée dans le template).
import { Pipe, PipeTransform } from '@angular/core';

const PRIORITY_LABELS: Record<number, string> = {
  1: 'Haute',
  2: 'Moyenne',
  3: 'Basse',
};

@Pipe({ name: 'priorityLabel', standalone: true, pure: true })
export class PriorityLabelPipe implements PipeTransform {
  transform(priority: number): string {
    return PRIORITY_LABELS[priority] ?? '';
  }
}
