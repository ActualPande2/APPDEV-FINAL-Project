import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { RegisterServiceService } from './register-service.service';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(RegisterServiceService);
  
  const currentUser = authService.currentUserValue;
  if (currentUser) {
    return true;
  }

  router.navigate(['/login'], { queryParams: { returnUrl: state.url }});
  return false;
};