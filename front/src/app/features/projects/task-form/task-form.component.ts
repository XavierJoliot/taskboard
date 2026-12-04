import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, output, signal } from '@angular/core';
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

  readonly saving = signal(false);
  readonly errors = signal<string[]>([]);

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    priority: [2],
    status: ['todo' as TaskStatus],
    dueDate: [''],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errors.set([]);
    const values = this.form.getRawValue();

    this.projectService
      .createTask(this.projectId(), {
        title: values.title,
        description: values.description || null,
        priority: Number(values.priority),
        status: values.status,
        dueDate: values.dueDate || null, // <input type="date"> donne "2026-12-10", que l'API accepte
      })
      .subscribe({
        next: (task) => {
          this.created.emit(task); // on prévient le parent
          this.form.reset();
          this.saving.set(false);
        },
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
