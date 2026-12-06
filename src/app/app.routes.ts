import { Routes } from '@angular/router';
import { LoginComponent } from './core/auth/login/login.component';
import { AuthLayoutComponent } from './core/layouts/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './core/layouts/main-layout/main-layout.component';
import { authGuard } from './core/guards/auth-guard';
import { isLoggedGuard } from './core/guards/is-logged-guard';
import { NotfoundComponent } from './features/notfound/notfound.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Auth-layout
  {
    path: '',
    component: AuthLayoutComponent,
    canActivate: [isLoggedGuard],
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./core/auth/login/login.component').then((c) => c.LoginComponent),
        title: 'Login-Page',
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./core/auth/register/register.component').then((c) => c.RegisterComponent),
        title: 'Register-Page',
      },
      {
        path: 'forgot',
        loadComponent: () =>
          import('./core/auth/forgot-password/forgot-password.component').then(
            (c) => c.ForgotPasswordComponent,
          ),
        title: 'Forgot-Page',
      },
    ],
  },

  //main-layout
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((c) => c.DashboardComponent),
        title: 'Dashboard-Page',
      },
      {
        path: 'account',
        loadComponent: () =>
          import('./features/account/account.component').then((c) => c.AccountComponent),
        title: 'Account-Page',
      },
      {
        path: 'diploma/:id',
        loadComponent: () =>
          import('./features/diploma/diploma.component').then((c) => c.DiplomaComponent),
      },
      {
        path: 'exam/:diplomaId/:examId',
        loadComponent: () => import('./features/exam/exam.component').then((c) => c.ExamComponent),
      },
    ],
  },
  { path: '**', component: NotfoundComponent, title: 'Notfound-Page' },
];
