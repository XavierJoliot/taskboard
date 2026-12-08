import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { Task } from '../models/task.model';
import { TaskFormComponent } from './task-form.component';

describe('TaskFormComponent', () => {
  let component: TaskFormComponent;
  let fixture: ComponentFixture<TaskFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskFormComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('projectId', 1); // input.required() doit être fourni
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('edit mode', () => {
    const task: Task = {
      id: 5, title: 'Existante', description: null, status: 'done', priority: 1, dueDate: '2026-12-10T00:00:00+00:00',
    };

    beforeEach(() => {
      fixture.componentRef.setInput('task', task);
      fixture.detectChanges();
    });

    it('is pre-filled from the task', () => {
      expect(component.isEdit()).toBeTrue();
      expect(component.form.getRawValue()).toEqual({
        title: 'Existante', description: '', priority: 1, status: 'done', dueDate: '2026-12-10',
      });
    });

    it('sends a PUT and shows the business-rule error returned by the API (422)', () => {
      const http = TestBed.inject(HttpTestingController);
      component.form.controls.status.setValue('todo');
      component.submit();

      const req = http.expectOne(`${environment.apiUrl}/tasks/5`);
      expect(req.request.method).toBe('PUT');
      req.flush(
        { error: { code: 422, message: 'Impossible de passer une tâche de « Terminée » à « À faire ».' } },
        { status: 422, statusText: 'Unprocessable Entity' },
      );

      expect(component.errors()).toEqual(['Impossible de passer une tâche de « Terminée » à « À faire ».']);
      expect(component.saving()).toBeFalse();
    });
  });
});
