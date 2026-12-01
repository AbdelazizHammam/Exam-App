import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const isLoggedGuard: CanActivateFn = (route, state) => {
  const id = inject(PLATFORM_ID);
  const router = inject(Router);

  if (isPlatformBrowser(id)) {
    const token = localStorage.getItem('token');
    if (token) {
      return router.createUrlTree(['/dashboard']);
    }
  }

  return true;
};
