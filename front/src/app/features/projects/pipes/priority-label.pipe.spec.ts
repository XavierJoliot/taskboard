import { PriorityLabelPipe } from './priority-label.pipe';

describe('PriorityLabelPipe', () => {
  const pipe = new PriorityLabelPipe();

  it('maps 1/2/3 to Haute/Moyenne/Basse', () => {
    expect(pipe.transform(1)).toBe('Haute');
    expect(pipe.transform(2)).toBe('Moyenne');
    expect(pipe.transform(3)).toBe('Basse');
  });

  it('returns an empty string for an unknown priority', () => {
    expect(pipe.transform(9)).toBe('');
  });
});
