import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { Task } from '../models/task.model';
import { ProjectDetailStore } from './project-detail.store';

describe('ProjectDetailStore', () => {
  let store: ProjectDetailStore;
  let http: HttpTestingController;

  const task = (id: number, status: Task['status'], priority: number): Task => ({
    id, title: `T${id}`, description: null, status, priority, dueDate: null,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectDetailStore, provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(ProjectDetailStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads the project and groups tasks by status, sorted by priority', () => {
    store.load(1);
    http.expectOne(`${environment.apiUrl}/projects/1`).flush({
      id: 1, name: 'P', createdAt: '2026-01-01', updatedAt: null,
      tasks: [task(1, 'todo', 3), task(2, 'todo', 1), task(3, 'done', 2)],
    });

    expect(store.loading()).toBeFalse();
    const [todo, inProgress, done] = store.columns();
    expect(todo.tasks.map((t) => t.id)).toEqual([2, 1]);
    expect(inProgress.tasks).toEqual([]);
    expect(done.tasks.map((t) => t.id)).toEqual([3]);
  });

  it('sets a specific error on 403', () => {
    store.load(1);
    http.expectOne(`${environment.apiUrl}/projects/1`).flush(null, { status: 403, statusText: 'Forbidden' });
    expect(store.error()).toBe("Ce projet ne t'appartient pas.");
    expect(store.loading()).toBeFalse();
  });

  it('addTask adds the task to the right column', () => {
    store.load(1);
    http.expectOne(`${environment.apiUrl}/projects/1`).flush({
      id: 1, name: 'P', createdAt: '2026-01-01', updatedAt: null, tasks: [],
    });
    store.addTask(task(9, 'in_progress', 2));
    expect(store.columns()[1].tasks.map((t) => t.id)).toEqual([9]);
  });

  describe('moveTask', () => {
    const url = (id: number) => `${environment.apiUrl}/tasks/${id}/status`;

    beforeEach(() => {
      store.load(1);
      http.expectOne(`${environment.apiUrl}/projects/1`).flush({
        id: 1, name: 'P', createdAt: '2026-01-01', updatedAt: null, tasks: [task(5, 'done', 1)],
      });
    });

    it('moves the card immediately (optimistic) and sends a PATCH', () => {
      store.moveTask(5, 'in_progress');
      expect(store.columns()[1].tasks.map((t) => t.id)).toEqual([5]); // avant la réponse

      const req = http.expectOne(url(5));
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ status: 'in_progress' });
      req.flush(task(5, 'in_progress', 1));
      expect(store.columns()[1].tasks.map((t) => t.id)).toEqual([5]);
    });

    it('rolls back and shows the API message in a toast for 4 s on error', fakeAsync(() => {
      store.moveTask(5, 'todo');
      expect(store.columns()[0].tasks.map((t) => t.id)).toEqual([5]);

      http.expectOne(url(5)).flush(
        { error: { code: 422, message: 'Impossible de passer une tâche de « Terminée » à « À faire ».' } },
        { status: 422, statusText: 'Unprocessable Entity' },
      );

      expect(store.columns()[0].tasks).toEqual([]);
      expect(store.columns()[2].tasks.map((t) => t.id)).toEqual([5]);
      expect(store.toast()).toContain('Impossible de passer');

      tick(4000);
      expect(store.toast()).toBeNull();
    }));

    it('does nothing when the card is dropped in its own column', () => {
      store.moveTask(5, 'done');
      http.expectNone(url(5));
    });
  });

  describe('updateTask / deleteTask', () => {
    beforeEach(() => {
      store.load(1);
      http.expectOne(`${environment.apiUrl}/projects/1`).flush({
        id: 1, name: 'P', createdAt: '2026-01-01', updatedAt: null,
        tasks: [task(1, 'todo', 2), task(2, 'todo', 1)],
      });
    });

    it('updateTask replaces the task and moves it to its new column', () => {
      store.updateTask({ ...task(1, 'in_progress', 2), title: 'Renommée' });
      expect(store.columns()[0].tasks.map((t) => t.id)).toEqual([2]);
      expect(store.columns()[1].tasks[0].title).toBe('Renommée');
    });

    it('deleteTask is PESSIMISTIC: the card stays until the API confirms', async () => {
      const done = store.deleteTask(1);

      // Requête partie, mais pas encore de réponse : la carte est toujours là
      const req = http.expectOne(`${environment.apiUrl}/tasks/1`);
      expect(req.request.method).toBe('DELETE');
      expect(store.project()!.tasks.map((t) => t.id)).toEqual([1, 2]);

      req.flush(null, { status: 204, statusText: 'No Content' });
      expect(await done).toBeTrue();
      expect(store.project()!.tasks.map((t) => t.id)).toEqual([2]);
    });

    it('deleteTask keeps the card and shows the API message when it fails', async () => {
      const done = store.deleteTask(1);
      http.expectOne(`${environment.apiUrl}/tasks/1`).flush(
        { error: { code: 403, message: 'Access Denied.' } },
        { status: 403, statusText: 'Forbidden' },
      );

      expect(await done).toBeFalse();
      expect(store.project()!.tasks.map((t) => t.id)).toEqual([1, 2]);
      expect(store.toast()).toBe('Access Denied.');
    });

    it('renameProject updates the name from the API response', async () => {
      const done = store.renameProject('Nouveau nom');
      const req = http.expectOne(`${environment.apiUrl}/projects/1`);
      expect(req.request.method).toBe('PUT');
      req.flush({ id: 1, name: 'Nouveau nom', createdAt: '2026-01-01', updatedAt: '2026-12-04' });

      expect(await done).toBeTrue();
      expect(store.project()!.name).toBe('Nouveau nom');
      expect(store.project()!.tasks.length).toBe(2); // les tâches sont conservées
    });
  });
});
