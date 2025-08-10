import { Component, OnInit } from '@angular/core';
import { CourseService } from '../../../services/course.service';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { PaginationDTO } from '../../../page/pagination.dto';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  CourseResponseDTO,
  CourseWithAccess,
} from '../../../services/course.dto';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../services/auth.service';
import { EnrollmentsService } from '../../../services/enrollments.service';
import { forkJoin, map, Observable } from 'rxjs';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './course-list.component.html',
  styleUrl: './course-list.component.css',
})
export class CourseListComponent implements OnInit {
  constructor(
    private courseService: CourseService,
    private router: Router,
    private toastrService: ToastrService,
    public authService: AuthService,
    private enrollmentService: EnrollmentsService
  ) {}

  hasAdminRole(): boolean {
    return this.authService.hasRole('ADMIN');
  }
  hasUserRole(): boolean {
    return this.authService.hasRole('USER');
  }
  hasTeacherRole(): boolean {
    return this.authService.hasRole('TEACHER');
  }

  hasCourseWrite(): boolean {
    return this.authService.hasPermission('course:write');
  }
  hasCourseRead(): boolean {
    return this.authService.hasPermission('course:read');
  }

  courses: CourseWithAccess[] = [];

  pagination!: PaginationDTO;

  filters = {
    title: '',
    content: '',
    isFree: '',
    page: 0,
    limit: 5,
  };

  private pagesToShow: number = 5;

  ngOnInit(): void {
    this.loadCourses();
  }

  goToCourseForm() {
    this.router.navigate(['main/course/form']);
  }

  editCourse(courseId: number) {
    this.router.navigate(['main/course/form', courseId]);
  }

  deleteCourse(courseId: number) {
    if (confirm('Are you sure you want to delete this course?')) {
      this.courseService.deleteCourse(courseId).subscribe({
        next: () => {
          this.toastrService.success('Course deleted successfully!');
          this.loadCourses();
        },
        error: (err) => {
          this.toastrService.error('Failed to delete course.');
          console.error(err);
        },
      });
    }
  }

  viewCourseLesson(courseId: number) {
    // Navigate to the new lesson component
    this.router.navigate(['/main/course/lesson', courseId]);
  }

  enrollInCourse(courseId: number) {
    // We now just send the courseId, as the backend gets the user from the token.
    this.enrollmentService.enrollInCourse(courseId).subscribe({
      next: () => {
        this.toastrService.success(
          'You have successfully enrolled in the course!'
        );
        // After successful enrollment, reload courses to update the access status
        this.loadCourses();
      },
      error: (error) => {
        this.toastrService.error('Enrollment Failed!');
        console.log(error);
      },
    });
  }

  loadCourses() {
    this.getRole();
    const filteredParams: any = {};
    const filters = this.filters as Record<string, any>;

    Object.keys(filters).forEach((key) => {
      const value = filters[key];
      if (value !== '' && value !== null && value !== undefined) {
        const paramValue = typeof value === 'boolean' ? String(value) : value;
        filteredParams[key] = paramValue;
      }
    });

    this.courseService.getCourses(filteredParams).subscribe({
      next: (res) => {
        const coursesWithUrls = res.list.map((course: CourseResponseDTO) => ({
          ...course,
          thumbnailUrl: course.thumbnailUrl
            ? 'http://localhost:8080' + course.thumbnailUrl
            : '',
          videoUrl: course.videoUrl
            ? 'http://localhost:8080' + course.videoUrl
            : '',
        }));

        if (this.authService.isLoggedIn()) {
          const accessChecks: Observable<CourseWithAccess>[] =
            coursesWithUrls.map((course: CourseResponseDTO) =>
              this.courseService.getCourseAccessStatus(course.id).pipe(
                map((status: CourseWithAccess) => ({
                  ...course,
                  hasAccess: status.hasAccess,
                }))
              )
            );
          forkJoin(accessChecks).subscribe({
            next: (updatedCourses) => {
              this.courses = updatedCourses;
              this.pagination = res.paginationDTO;
            },
            error: (err) =>
              console.error('Error fetching course access status:', err),
          });
        } else {
          this.courses = coursesWithUrls.map((course) => ({
            ...course,
            hasAccess: course.isFree,
          }));
          this.pagination = res.paginationDTO;
        }
      },
      error: (err) => {
        console.error('Error loading courses:', err);
      },
    });
  }

  goToPage(page: number) {
    if (
      !this.pagination ||
      page < 0 ||
      page >= this.pagination.totalPages ||
      page === this.filters.page
    ) {
      return;
    }
    this.filters.page = page;
    this.loadCourses();
  }

  onFilterChange() {
    this.filters.page = 0;
    this.loadCourses();
  }

  getRole() {
    const token = localStorage.getItem('token');
    console.log('this is token: ' + token);
  }

  onLimitChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    const limit = parseInt(target.value, 10);
    this.filters.limit = limit;
    this.filters.page = 0;
    this.loadCourses();
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    if (!this.pagination || this.pagination.totalPages === 0) {
      return [];
    }
    const totalPages = this.pagination.totalPages;
    const currentPage = this.filters.page;
    const pagesToShow = this.pagesToShow;
    let startPage = Math.max(0, currentPage - Math.floor(pagesToShow / 2));
    let endPage = Math.min(totalPages - 1, startPage + pagesToShow - 1);
    if (endPage - startPage + 1 < pagesToShow) {
      startPage = Math.max(0, endPage - pagesToShow + 1);
    }
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }
}
