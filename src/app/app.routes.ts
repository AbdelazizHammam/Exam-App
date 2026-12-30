import { Routes } from '@angular/router';

import { AuthLayoutComponent } from './core/layouts/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './core/layouts/main-layout/main-layout.component';

import { authGuard } from './core/guards/auth-guard';
import { isLoggedGuard } from './core/guards/is-logged-guard';

import { NotfoundComponent } from './features/notfound/notfound.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Auth Layout
  {
    path: '',
    component: AuthLayoutComponent,
    canActivate: [isLoggedGuard],
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./core/auth/login/login.component').then((c) => c.LoginComponent),
        title: 'Login Page',
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./core/auth/register/register.component').then((c) => c.RegisterComponent),
        title: 'Register Page',
      },
      {
        path: 'forgot',
        loadComponent: () =>
          import('./core/auth/forgot-password/forgot-password.component').then(
            (c) => c.ForgotPasswordComponent,
          ),
        title: 'Forgot Password',
      },
    ],
  },

  // Main Layout
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((c) => c.DashboardComponent),
        title: 'Dashboard',
      },
      {
        path: 'account',
        loadComponent: () =>
          import('./features/account/account.component').then((c) => c.AccountComponent),
        title: 'Account',
      },
      {
        path: 'diploma/:id',
        loadComponent: () =>
          import('./features/diploma/diploma.component').then((c) => c.DiplomaComponent),
        title: 'Diploma',
      },
      {
        path: 'exam/:diplomaId/:examId',
        loadComponent: () => import('./features/exam/exam.component').then((c) => c.ExamComponent),
        title: 'Exam',
      },
    ],
  },

  // Admin Layout
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./core/layouts/admin-layout/admin-layout.component').then(
        (c) => c.AdminLayoutComponent,
      ),
    children: [
      { path: '', redirectTo: 'admin', pathMatch: 'full' },
      {
        path: 'admin',
        loadComponent: () =>
          import('./features/admin-dashboard/admin-dashboard.component').then(
            (c) => c.AdminDashboardComponent,
          ),
        title: 'Admin Diplomas',
      },
      {
        path: 'diploma-view/:id',
        loadComponent: () =>
          import('./features/diploma-view/diploma-view.component').then(
            (c) => c.DiplomaViewComponent,
          ),
        title: 'Diploma View',
      },
      {
        path: 'new-diploma',
        loadComponent: () =>
          import('./features/new-diploma/new-diploma.component').then((c) => c.NewDiplomaComponent),
        title: 'New Diploma',
      },
      {
        path: 'exam-dashboard',
        loadComponent: () =>
          import('./features/exam-dashboard/exam-dashboard.component').then(
            (c) => c.ExamDashboardComponent,
          ),
        title: 'Exam Dashboard',
      },
      {
        path: 'new-exam',
        loadComponent: () =>
          import('./features/new-exam/new-exam.component').then((c) => c.NewExamComponent),
        title: 'New Exam',
      },
      {
        path: 'exam-details/:id',
        loadComponent: () =>
          import('./features/exam-view/exam-view.component').then((c) => c.ExamViewComponent),
        title: 'Exam Details',
      },
      {
        path: 'exam-edit/:id',
        loadComponent: () =>
          import('./features/exam-edit/exam-edit.component').then((c) => c.ExamEditComponent),
        title: 'Edit Exam',
      },
      {
        path: 'new-question/:examId',
        loadComponent: () =>
          import('./features/new-question/new-question.component').then(
            (c) => c.NewQuestionComponent,
          ),
        title: 'New Question',
      },
      {
        path: 'question-edit/:id',
        loadComponent: () =>
          import('./features/new-question/new-question.component').then(
            (c) => c.NewQuestionComponent,
          ),
        title: 'Edit Question',
      },
      {
        path: 'question/:id',
        loadComponent: () =>
          import('./features/question-view/question-view.component').then(
            (c) => c.QuestionViewComponent,
          ),
        title: 'Question Details',
      },
    ],
  },

  // Not Found
  { path: '**', component: NotfoundComponent, title: 'Not Found' },
];
