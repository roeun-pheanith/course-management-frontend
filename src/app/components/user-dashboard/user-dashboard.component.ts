import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-user-dashboard',
  imports: [FormsModule, CommonModule, ReactiveFormsModule],
  templateUrl: './user-dashboard.component.html',
  styleUrl: './user-dashboard.component.css',
})
export class UserDashboardComponent implements OnInit {
  // ប្រើប្រាស់ public authService ដើម្បីអោយ HTML អាចប្រើបាន
  constructor(public authService: AuthService) {}

  userProfileForm!: FormGroup;

  // នេះជាទិន្នន័យ Dummy សម្រាប់បង្ហាញ Course
  enrolledCourses = [
    { id: 1, title: 'Introduction to Angular', progress: 75 },
    { id: 2, title: 'Advanced Spring Boot', progress: 20 },
    { id: 3, title: 'Database Design', progress: 100 },
  ];

  ngOnInit(): void {
    this.userProfileForm = new FormGroup({
      firstName: new FormControl(null, [Validators.required]),
      lastName: new FormControl(null, [Validators.required]),
      email: new FormControl(null, [Validators.required, Validators.email]),
    });

    // ឧទាហរណ៍: Fetch ទិន្នន័យ Profile របស់ User ពី Backend ហើយ Set វាទៅក្នុង Form
    // this.authService.getProfile().subscribe(profile => {
    //   this.userProfileForm.patchValue(profile);
    // });
  }

  onSaveProfile(): void {
    if (this.userProfileForm.valid) {
      console.log('Saving User Profile...');
      console.log(this.userProfileForm.value);
      // Call Backend API to update profile
    } else {
      console.warn('Form is invalid.');
    }
  }
}
