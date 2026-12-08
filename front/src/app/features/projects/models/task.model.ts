// Les valeurs de l'enum PHP TaskStatus
export type TaskStatus = 'todo' | 'in_progress' | 'done';

// Une tâche (groupe task:read)
export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: number;
  dueDate: string | null;
}

// Ce qu'on envoie en POST : le miroir du DTO CreateTaskRequest
export interface CreateTaskPayload {
  title: string;
  description?: string | null;
  priority?: number;
  status?: TaskStatus;
  dueDate?: string | null;
}

// Ce qu'on envoie en PUT : le miroir du DTO UpdateTaskRequest (remplacement complet)
export interface UpdateTaskPayload {
  title: string;
  status: TaskStatus;
  priority: number;
  description?: string | null;
  dueDate?: string | null;
}
