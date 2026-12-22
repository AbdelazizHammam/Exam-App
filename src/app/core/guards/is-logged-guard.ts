import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const isLoggedGuard: CanActivateFn = (route, state) => {
  const id = inject(PLATFORM_ID);
  const router = inject(Router);

  // السيرفر: سيبه يعدي، المتصفح هيتحقق من الـ token
  if (!isPlatformBrowser(id)) {
    return true;
  }

  return localStorage.getItem('token') ? router.createUrlTree(['/dashboard']) : true;
};
