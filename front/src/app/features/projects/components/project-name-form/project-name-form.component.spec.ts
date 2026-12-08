import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectNameFormComponent } from './project-name-form.component';

describe('ProjectNameFormComponent', () => {
  let fixture: ComponentFixture<ProjectNameFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ProjectNameFormComponent] }).compileComponents();
    fixture = TestBed.createComponent(ProjectNameFormComponent);
    fixture.componentRef.setInput('name', 'Ancien nom');
    fixture.detectChanges();
  });

  it('is pre-filled and emits the trimmed name', () => {
    const component = fixture.componentInstance;
    expect(component.form.controls.name.value).toBe('Ancien nom');

    const emitted: string[] = [];
    component.submitted.subscribe((name) => emitted.push(name));
    component.form.setValue({ name: '  Nouveau  ' });
    component.submit();

    expect(emitted).toEqual(['Nouveau']);
  });

  it('does not emit an empty name', () => {
    const component = fixture.componentInstance;
    const emitted: string[] = [];
    component.submitted.subscribe((name) => emitted.push(name));
    component.form.setValue({ name: '   ' });
    component.submit();

    expect(emitted).toEqual([]);
  });
});
