import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly storageKey = 'taskboard_token';

  readonly token = signal<string | null>(localStorage.getItem(this.storageKey));
  readonly isLoggedIn = computed(() => this.token() !== null);

  // Le payload d'un JWT est lisible (base64, pas chiffré) : on y lit l'email sans appeler l'API
  readonly email = computed<string | null>(() => {
    const token = this.token();
    if (!token) {
      return null;
    }
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(payload)).username ?? null;
    } catch {
      return null;
    }
  });

  login(email: string, password: string): Observable<void> {
    return this.http
      .post<{
        token: string;
      }>(`${environment.apiUrl}/login`, { email, password })
      .pipe(
        tap((response) => {
          localStorage.setItem(this.storageKey, response.token);
          this.token.set(response.token);
        }),
        map(() => undefined),
      );
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    this.token.set(null);
    this.router.navigate(['/login']);
  }
}
