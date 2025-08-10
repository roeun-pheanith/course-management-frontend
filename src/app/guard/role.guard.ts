import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { catchError, filter, of, switchMap, take } from 'rxjs';

export const roleGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state
) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const requiredRole = route.data['roles'] as string[];
  console.log(requiredRole);

  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  return authService.userProfileFetched$.pipe(
    filter((fetched) => fetched === true),
    take(1),
    switchMap(() => {
      if (requiredRole && requiredRole.length > 0) {
        if (!authService.hasAnyRoles(requiredRole)) {
          return of(router.createUrlTree(['/unauthorized']));
        }
      }
      return of(true);
    }),
    catchError((error) => {
      console.error(
        'RoleGuard: Error during role check or profile fetching.',
        error
      );
      authService.logout();
      return of(router.createUrlTree(['/login']));
    })
  );
};
