import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskCardComponent } from './task-card.component';

describe('TaskCardComponent', () => {
  let fixture: ComponentFixture<TaskCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TaskCardComponent] }).compileComponents();
    fixture = TestBed.createComponent(TaskCardComponent);
    fixture.componentRef.setInput('task', {
      id: 1, title: 'Écrire les tests', description: 'Avec Jasmine', status: 'todo', priority: 1, dueDate: '2000-01-01',
    });
    fixture.detectChanges();
  });

  it('renders title, priority label and overdue state', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h3')?.textContent).toContain('Écrire les tests');
    expect(el.textContent).toContain('Haute');
    expect(el.textContent).toContain('En retard');
  });

  it('emits editRequested / deleteRequested with the task', () => {
    const component = fixture.componentInstance;
    const events: string[] = [];
    component.editRequested.subscribe((t) => events.push(`edit:${t.id}`));
    component.deleteRequested.subscribe((t) => events.push(`delete:${t.id}`));

    const [editBtn, deleteBtn] = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'));
    editBtn.click();
    deleteBtn.click();

    expect(events).toEqual(['edit:1', 'delete:1']);
  });
});
