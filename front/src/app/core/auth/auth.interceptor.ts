import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

// Intercepteur « fonctionnel » : la forme moderne (une simple fonction)
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();

  // Une requête est IMMUABLE : on ne la modifie pas, on la clone avec le header en plus
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Token expiré ou invalide → on déconnecte (sauf sur le login lui-même)
      if (error.status === 401 && !req.url.endsWith('/login')) {
        auth.logout();
      }
      return throwError(() => error); // on laisse l'erreur continuer vers le composant
    }),
  );
};
