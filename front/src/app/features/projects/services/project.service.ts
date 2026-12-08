import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Project, ProjectDetail } from '../models/project.model';
import { CreateTaskPayload, Task, TaskStatus, UpdateTaskPayload } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.apiUrl}/projects`);
  }

  getProject(id: number): Observable<ProjectDetail> {
    return this.http.get<ProjectDetail>(`${this.apiUrl}/projects/${id}`);
  }

  createProject(name: string): Observable<Project> {
    return this.http.post<Project>(`${this.apiUrl}/projects`, { name });
  }

  renameProject(id: number, name: string): Observable<Project> {
    return this.http.put<Project>(`${this.apiUrl}/projects/${id}`, { name });
  }

  // 204 No Content : rien dans le corps de la réponse → Observable<void>
  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/projects/${id}`);
  }

  createTask(projectId: number, payload: CreateTaskPayload): Observable<Task> {
    return this.http.post<Task>(
      `${this.apiUrl}/projects/${projectId}/tasks`,
      payload,
    );
  }

  // PATCH : on n'envoie QUE le statut (modification partielle), utilisé par le drag & drop
  changeTaskStatus(taskId: number, status: TaskStatus): Observable<Task> {
    return this.http.patch<Task>(`${this.apiUrl}/tasks/${taskId}/status`, {
      status,
    });
  }

  // PUT : remplacement complet de la tâche (tous les champs du formulaire)
  updateTask(taskId: number, payload: UpdateTaskPayload): Observable<Task> {
    return this.http.put<Task>(`${this.apiUrl}/tasks/${taskId}`, payload);
  }

  deleteTask(taskId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/tasks/${taskId}`);
  }
}
