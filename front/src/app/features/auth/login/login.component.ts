import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true, // composant autonome : il déclare lui-même ce qu'il utilise
  imports: [ReactiveFormsModule], // ce dont le TEMPLATE a besoin
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly error = signal<string | null>(null);
  readonly loading = signal(false);

  // Reactive Form : le formulaire est décrit en TypeScript, avec ses règles de validation
  readonly form = this.fb.nonNullable.group({
    email: ['xavier@test.com', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // affiche les erreurs de tous les champs
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const { email, password } = this.form.getRawValue();

    // C'est le subscribe() qui DÉCLENCHE la requête HTTP (l'Observable est paresseux)
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/projects']),
      error: () => {
        this.error.set('Email ou mot de passe incorrect.');
        this.loading.set(false);
      },
    });
  }
}
