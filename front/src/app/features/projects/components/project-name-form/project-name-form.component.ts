// Petit formulaire presentational pour le NOM d'un projet, réutilisé pour créer et pour renommer.
// Il valide la saisie (obligatoire, 255 max, comme le DTO Symfony) puis émet le nom ; le parent fait l'appel API.
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-project-name-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './project-name-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ProjectNameFormComponent implements OnInit {
  private fb = inject(FormBuilder);

  readonly name = input(''); // valeur initiale (vide en création, nom actuel en renommage)
  readonly submitLabel = input('Créer');
  readonly saving = input(false);

  readonly submitted = output<string>();
  readonly cancelled = output<void>();

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(255)]],
  });

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  constructor() {
    afterNextRender(() => this.field().nativeElement.select());
  }

  ngOnInit(): void {
    // Les input() sont disponibles à partir de ngOnInit
    this.form.setValue({ name: this.name() });
  }

  submit(): void {
    const name = this.form.controls.name.value.trim();
    if (this.form.invalid || !name) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitted.emit(name);
  }
}
