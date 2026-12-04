import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// Guard « fonctionnel » : appelé AVANT d'afficher une route protégée.
// true = on laisse passer ; UrlTree = on redirige.
// ⚠️ C'est du confort d'affichage, PAS de la sécurité : la vraie protection,
// c'est l'API (JWT + Voter). Un guard se contourne dans les DevTools.
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.isLoggedIn() ? true : router.createUrlTree(['/login']);
};
