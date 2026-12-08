import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, TaskStatus } from '../models/task.model';
import { ProjectService } from '../services/project.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.css',
})
export class TaskFormComponent {
  private fb = inject(FormBuilder);
  private projectService = inject(ProjectService);

  // input() : une donnée REÇUE du parent (≈ une prop React)
  readonly projectId = input.required<number>();
  // output() : un événement ENVOYÉ au parent (≈ une prop onCreated en React)
  readonly created = output<Task>();

  // Mode ÉDITION : si une tâche est fournie, le formulaire est pré-rempli et fait un PUT au lieu d'un POST
  readonly task = input<Task | null>(null);
  readonly updated = output<Task>();
  readonly cancelled = output<void>();
  readonly isEdit = computed(() => this.task() !== null);

  readonly saving = signal(false);
  readonly errors = signal<string[]>([]);

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    priority: [2],
    status: ['todo' as TaskStatus],
    dueDate: [''],
  });

  constructor() {
    // effect : se relance dès que l'input task change → le formulaire suit la tâche à modifier
    effect(() => {
      const task = this.task();
      if (task) {
        this.errors.set([]);
        this.form.reset({
          title: task.title,
          description: task.description ?? '',
          priority: task.priority,
          status: task.status,
          // L'API renvoie une date ISO complète ; <input type="date"> attend "aaaa-mm-jj"
          dueDate: task.dueDate?.slice(0, 10) ?? '',
        });
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errors.set([]);
    const values = this.form.getRawValue();

    const payload = {
      title: values.title,
      description: values.description || null,
      priority: Number(values.priority),
      status: values.status,
      dueDate: values.dueDate || null, // <input type="date"> donne "2026-12-10", que l'API accepte
    };
    const task = this.task();

    // Même formulaire, deux requêtes : PUT si on modifie une tâche existante, POST sinon
    const request$ = task
      ? this.projectService.updateTask(task.id, payload)
      : this.projectService.createTask(this.projectId(), payload);

    request$
      .subscribe({
        next: (saved) => {
          this.saving.set(false);
          if (task) {
            this.updated.emit(saved); // le parent ferme le formulaire et met à jour le store
          } else {
            this.created.emit(saved); // on prévient le parent
            this.form.reset();
          }
        },
        // 422 : violations de validation OU règle métier (ex. : « Terminée » → « À faire » interdit)
        error: (err: HttpErrorResponse) => {
          // Le format de notre ApiExceptionSubscriber : { error: { message, violations? } }
          const apiError = err.error?.error;
          const violations: { field: string; message: string }[] =
            apiError?.violations ?? [];
          this.errors.set(
            violations.length
              ? violations.map(
                  (violation) => `${violation.field} : ${violation.message}`,
                )
              : [apiError?.message ?? 'Erreur inattendue.'],
          );
          this.saving.set(false);
        },
      });
  }
}
