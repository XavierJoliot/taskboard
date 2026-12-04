import { PriorityClassPipe } from './priority-class.pipe';

describe('PriorityClassPipe', () => {
  const pipe = new PriorityClassPipe();

  it('returns the Tailwind classes of each priority', () => {
    expect(pipe.transform(1)).toBe('bg-red-50 text-red-700 ring-red-200');
    expect(pipe.transform(2)).toBe('bg-amber-50 text-amber-700 ring-amber-200');
    expect(pipe.transform(3)).toBe('bg-zinc-50 text-zinc-600 ring-zinc-200');
  });

  it('returns an empty string for an unknown priority', () => {
    expect(pipe.transform(0)).toBe('');
  });
});
