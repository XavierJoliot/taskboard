import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  let fixture: ComponentFixture<ConfirmDialogComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ConfirmDialogComponent] }).compileComponents();
    fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('title', 'Supprimer ?');
    fixture.componentRef.setInput('message', 'Action irréversible.');
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('renders the title and the message', () => {
    expect(el.querySelector('h2')?.textContent).toContain('Supprimer ?');
    expect(el.textContent).toContain('Action irréversible.');
  });

  it('emits confirmed / cancelled from the buttons', () => {
    let confirmed = 0;
    let cancelled = 0;
    fixture.componentInstance.confirmed.subscribe(() => confirmed++);
    fixture.componentInstance.cancelled.subscribe(() => cancelled++);

    const [cancelBtn, confirmBtn] = Array.from(el.querySelectorAll('button'));
    cancelBtn.click();
    confirmBtn.click();

    expect(cancelled).toBe(1);
    expect(confirmed).toBe(1);
  });

  it('does not cancel while busy', () => {
    let cancelled = 0;
    fixture.componentInstance.cancelled.subscribe(() => cancelled++);
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();

    fixture.componentInstance.cancel();
    expect(cancelled).toBe(0);
  });
});
