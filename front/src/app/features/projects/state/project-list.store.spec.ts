import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { ProjectListStore } from './project-list.store';

describe('ProjectListStore', () => {
  let store: ProjectListStore;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/projects`;
  const project = (id: number, name: string) => ({ id, name, createdAt: '2026-01-01', updatedAt: null });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectListStore, provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(ProjectListStore);
    http = TestBed.inject(HttpTestingController);

    store.load();
    http.expectOne(url).flush([project(1, 'A'), project(2, 'B')]);
  });

  afterEach(() => http.verify());

  it('create POSTs the name and appends the project', async () => {
    const done = store.create('C');
    const req = http.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'C' });
    req.flush(project(3, 'C'));

    expect(await done).toBeTrue();
    expect(store.projects().map((p) => p.name)).toEqual(['A', 'B', 'C']);
  });

  it('delete removes the project only after the API confirms', async () => {
    const done = store.delete(1);
    const req = http.expectOne(`${url}/1`);
    expect(store.projects().length).toBe(2);

    req.flush(null, { status: 204, statusText: 'No Content' });
    expect(await done).toBeTrue();
    expect(store.projects().map((p) => p.id)).toEqual([2]);
  });

  it('rename exposes the API error message on failure', async () => {
    const done = store.rename(1, '');
    http.expectOne(`${url}/1`).flush(
      { error: { code: 422, message: 'Les données envoyées sont invalides.' } },
      { status: 422, statusText: 'Unprocessable Entity' },
    );

    expect(await done).toBeFalse();
    expect(store.actionError()).toBe('Les données envoyées sont invalides.');
    expect(store.projects()[0].name).toBe('A');
  });
});
