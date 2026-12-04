// Pipe pur : donne les classes Tailwind (fond, texte, bordure) de la pastille de priorité d'une tâche.
// Centralise le style de la priorité : un seul endroit à modifier si la charte change.
import { Pipe, PipeTransform } from '@angular/core';

const PRIORITY_CLASSES: Record<number, string> = {
  1: 'bg-red-50 text-red-700 ring-red-200',
  2: 'bg-amber-50 text-amber-700 ring-amber-200',
  3: 'bg-zinc-50 text-zinc-600 ring-zinc-200',
};

@Pipe({ name: 'priorityClass', standalone: true, pure: true })
export class PriorityClassPipe implements PipeTransform {
  transform(priority: number): string {
    return PRIORITY_CLASSES[priority] ?? '';
  }
}
