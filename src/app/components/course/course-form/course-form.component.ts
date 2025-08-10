// src/app/components/course-form/course-form.component.ts
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CourseService } from '../../../services/course.service';
import {
  CourseRequestDTO,
  CourseResponseDTO,
} from '../../../services/course.dto'; // Import both DTOs
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-course-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './course-form.component.html',
  styleUrl: './course-form.component.css',
})
export class CourseFormComponent implements OnInit {
  courseForm!: FormGroup;
  thumbnailFile: File | null = null; // Changed to null for clearer initial state
  videoFile: File | null = null; // Changed to null
  isEditMode: boolean = false;
  courseId: number | null = null;

  constructor(
    private fb: FormBuilder, // Injected FormBuilder for cleaner form initialization
    private courseService: CourseService,
    private toastrService: ToastrService,
    private router: Router,
    private activatedRoute: ActivatedRoute // To get route parameters (e.g., course ID)
  ) {}

  ngOnInit(): void {
    // Initialize the form with all fields, including 'content'
    this.courseForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      content: ['', Validators.required], // Included 'content' here
      isFree: [false],
      // Add these for displaying current files in edit mode; they are not sent in CourseRequestDTO
      thumbnailUrl: [''],
      videoUrl: [''],
    });

    // Check if we are in edit mode by looking for a course ID in the URL
    this.activatedRoute.paramMap.subscribe((params) => {
      const idParam = params.get('id');
      if (idParam) {
        this.courseId = +idParam; // Convert string ID to number
        this.isEditMode = true;
        this.loadCourseForEdit(this.courseId);
      }
    });
  }

  loadCourseForEdit(id: number): void {
    this.courseService.getCourseById(id).subscribe({
      next: (course: CourseResponseDTO) => {
        // Patch the form with data from the fetched course
        this.courseForm.patchValue({
          title: course.title,
          description: course.description,
          content: course.content, // Patch 'content' field
          isFree: course.isFree,
          // Pre-fill existing URLs for display/reference, ensure full URL for display
          thumbnailUrl: course.thumbnailUrl
            ? 'http://localhost:8080' + course.thumbnailUrl
            : '',
          videoUrl: course.videoUrl
            ? 'http://localhost:8080' + course.videoUrl
            : '',
        });
        console.log('Course loaded for edit:', course);
      },
      error: (err) => {
        console.error('Error loading course for edit:', err);
        this.toastrService.error('Error', 'Failed to load course details.');
        this.router.navigate(['/courses']); // Redirect to list if course not found or error
      },
    });
  }

  onThumbnailSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.thumbnailFile = file;
      // Optionally, you might want to show a preview of the newly selected file
      // this.courseForm.patchValue({ thumbnailUrl: URL.createObjectURL(file) });
    }
  }

  onVideoSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.videoFile = file;
      // Optionally, you might want to show a preview of the newly selected file
      // this.courseForm.patchValue({ videoUrl: URL.createObjectURL(file) });
    }
  }

  onSubmit() {
    // Mark all controls as touched to display validation errors
    this.courseForm.markAllAsTouched();

    if (this.courseForm.invalid) {
      this.toastrService.warning(
        'Validation Error',
        'Please fill in all required fields correctly.'
      );
      return;
    }

    // Check file requirements for new course
    if (!this.isEditMode && (!this.thumbnailFile || !this.videoFile)) {
      this.toastrService.error(
        'Missing Files',
        'Thumbnail and Video files are required for new courses.'
      );
      return;
    }

    // Construct the CourseRequestDTO from form values
    const courseData: CourseRequestDTO = {
      title: this.courseForm.get('title')?.value,
      description: this.courseForm.get('description')?.value,
      content: this.courseForm.get('content')?.value, // Get 'content' value
      isFree: this.courseForm.get('isFree')?.value,
    };

    if (this.isEditMode && this.courseId !== null) {
      // Call updateCourse for existing course
      this.courseService
        .updateCourse(
          this.courseId,
          courseData,
          this.thumbnailFile || undefined,
          this.videoFile || undefined
        )
        .subscribe({
          next: (res) => {
            this.toastrService.success(
              'SUCCESS!',
              'Course updated successfully!'
            );
            console.log('Updated course response:', res);
            this.router.navigate(['course/list']); // Navigate back to list after update
          },
          error: (err) => {
            this.toastrService.error(
              'FAILED!',
              'Course update failed! Check console for details.'
            );
            console.error('Course update error:', err);
          },
        });
    } else {
      // Call uploadCourse for new course
      this.courseService
        .uploadCourse(courseData, this.thumbnailFile!, this.videoFile!) // Use non-null assertion as checks are done above
        .subscribe({
          next: (value) => {
            this.toastrService.success(
              'SUCCESS!',
              'Course uploaded successfully!'
            );
            console.log('Uploaded course response:', value);
            this.courseForm.reset({ isFree: false }); // Reset form, keep isFree default
            this.thumbnailFile = null; // Clear file inputs (Angular cannot reset file inputs directly by value)
            this.videoFile = null;
            // You might need to manually clear file input elements if staying on the same page
            // e.g., by targeting them with @ViewChild
            this.router.navigate(['course/list']); // Navigate back to list after upload
          },
          error: (err) => {
            this.toastrService.error(
              'FAILED!',
              'Course upload failed! Check console for details.'
            );
            console.error('Course upload error:', err);
          },
        });
    }
  }

  goBackToList(): void {
    this.router.navigate(['/main/course']);
  }
}
