import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KanbanColumnComponent } from './kanban-column.component';

describe('KanbanColumnComponent', () => {
  let fixture: ComponentFixture<KanbanColumnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [KanbanColumnComponent] }).compileComponents();
    fixture = TestBed.createComponent(KanbanColumnComponent);
  });

  it('shows "Aucune tâche" when the column is empty', () => {
    fixture.componentRef.setInput('column', { status: 'todo', label: 'À faire', dot: 'bg-zinc-400', tasks: [] });
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h2')?.textContent).toContain('À faire');
    expect(el.textContent).toContain('Aucune tâche');
  });

  it('renders one task card per task', () => {
    fixture.componentRef.setInput('column', {
      status: 'done', label: 'Terminées', dot: 'bg-emerald-500',
      tasks: [
        { id: 1, title: 'A', description: null, status: 'done', priority: 2, dueDate: null },
        { id: 2, title: 'B', description: null, status: 'done', priority: 3, dueDate: null },
      ],
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('app-task-card').length).toBe(2);
  });

  it('emits taskDropped with the target column status when a card comes from another column', () => {
    const column = { status: 'in_progress' as const, label: 'En cours', dot: 'bg-amber-400', tasks: [] };
    fixture.componentRef.setInput('column', column);
    fixture.detectChanges();

    const emitted: unknown[] = [];
    fixture.componentInstance.taskDropped.subscribe((e) => emitted.push(e));
    const item = { data: { id: 7 } };

    // Même conteneur → rien ; conteneur différent → émission
    fixture.componentInstance.onDrop({ previousContainer: 'A', container: 'A', item } as never);
    fixture.componentInstance.onDrop({ previousContainer: 'A', container: 'B', item } as never);

    expect(emitted).toEqual([{ taskId: 7, status: 'in_progress' }]);
  });
});
