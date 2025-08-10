import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { UnauthorizedComponent } from './components/unauthorized/unauthorized.component';
import { MainLayoutComponent } from './components/main-layout/main-layout.component';
import { roleGuard } from './guard/role.guard';
import { UserDashboardComponent } from './components/user-dashboard/user-dashboard.component';
import { TeacherDashboardComponent } from './components/teacher-dashboard/teacher-dashboard.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { UserComponent } from './components/user/user.component';
import { CourseComponent } from './components/course/course.component';
import { CourseListComponent } from './components/course/course-list/course-list.component';
import { CourseFormComponent } from './components/course/course-form/course-form.component';
import { CourseLessonComponent } from './components/course/course-lesson/course-lesson.component'; // New Component
import { ProfileComponent } from './components/profile/profile.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },

  {
    path: 'main',
    component: MainLayoutComponent,
    canActivate: [roleGuard],
    data: { roles: ['USER', 'TEACHER', 'ADMIN'] },
    children: [
      { path: 'user-dashboard', component: UserDashboardComponent },
      {
        path: 'teacher-dashboard',
        component: TeacherDashboardComponent,
        data: { roles: ['TEACHER', 'ADMIN'] },
      },
      {
        path: 'admin-dashboard',
        component: AdminDashboardComponent,
        data: { roles: ['ADMIN'] },
      },

      { path: 'user', component: UserComponent },
      {
        path: 'course',
        component: CourseComponent,
        children: [
          { path: '', redirectTo: 'list', pathMatch: 'full' },
          { path: 'list', component: CourseListComponent },
          { path: 'form', component: CourseFormComponent },
          { path: 'form/:id', component: CourseFormComponent },
          // Add this route to view the lesson for a specific course
          { path: 'lesson/:id', component: CourseLessonComponent },
        ],
      },
      {
        path: 'profile', // Path to access the profile, e.g., /main/profile
        component: ProfileComponent,
        // Since 'main' already has roleGuard, this child route inherits it.
        // However, explicitly defining data ensures clarity for this specific route.
        data: { roles: ['USER', 'TEACHER', 'ADMIN'] }, // Accessible by any logged-in user role
      },
    ],
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
];
