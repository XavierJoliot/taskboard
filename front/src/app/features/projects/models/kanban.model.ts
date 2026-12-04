// Modèle d'affichage du kanban : une colonne = un statut, son libellé, sa pastille de couleur et ses tâches.
// Ce n'est pas une donnée de l'API, c'est une forme calculée côté front pour la vue.
import { Task, TaskStatus } from './task.model';

export interface Column {
  status: TaskStatus;
  label: string;
  dot: string;
  tasks: Task[];
}
