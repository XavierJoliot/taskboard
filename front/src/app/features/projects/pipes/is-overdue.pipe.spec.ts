import { IsOverduePipe } from './is-overdue.pipe';

describe('IsOverduePipe', () => {
  const pipe = new IsOverduePipe();
  const daysFromNow = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  };

  it('is true when the due date is past and the task is not done', () => {
    expect(pipe.transform({ dueDate: daysFromNow(-3), status: 'todo' })).toBeTrue();
    expect(pipe.transform({ dueDate: daysFromNow(-3), status: 'in_progress' })).toBeTrue();
  });

  it('is false when the task is done, even if the due date is past', () => {
    expect(pipe.transform({ dueDate: daysFromNow(-3), status: 'done' })).toBeFalse();
  });

  it('is false for a future due date or no due date', () => {
    expect(pipe.transform({ dueDate: daysFromNow(3), status: 'todo' })).toBeFalse();
    expect(pipe.transform({ dueDate: null, status: 'todo' })).toBeFalse();
  });
});
