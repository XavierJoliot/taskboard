import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Project, ProjectDetail } from '../models/project.model';
import { CreateTaskPayload, Task, TaskStatus } from '../models/task.model';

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
}
