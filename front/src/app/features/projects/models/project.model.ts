import { Task } from './task.model';

// GET /api/projects (groupe project:list)
export interface Project {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string | null;
}

// GET /api/projects/{id} (groupe project:read) = un projet + ses tâches
export interface ProjectDetail extends Project {
  tasks: Task[];
}
