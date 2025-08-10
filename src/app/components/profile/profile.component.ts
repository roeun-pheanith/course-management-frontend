// src/app/profile/profile.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import {
  ProfileService,
  UserProfileResponse,
  UserProfileUpdateRequest,
} from '../../services/profile.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  profileForm!: FormGroup;
  currentUserProfile: UserProfileResponse | null = null;
  selectedFile: File | null = null;
  profilePicturePreview: string | ArrayBuffer | null = null;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService
  ) {}

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      dateOfBirth: [''],
      phoneNumber: [''],
      address: [''],
    });

    this.getProfileData();
  }

  getProfileData(): void {
    this.profileService.getProfile().subscribe({
      next: (data) => {
        this.currentUserProfile = data;
        this.profileForm.patchValue({
          firstName: data.firstName,
          lastName: data.lastName,
          dateOfBirth: data.dateOfBirth,
          phoneNumber: data.phoneNumber,
          address: data.address,
        });

        // Initialize profilePicturePreview with the actual URL from backend
        if (data.profilePictureUrl) {
          this.profilePicturePreview =
            this.profileService.getProfilePictureFullUrl(
              data.profilePictureUrl
            );
        } else {
          this.profilePicturePreview =
            'https://cdn.pixabay.com/photo/2019/08/11/18/59/icon-4399701_1280.png'; // Default
        }
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage =
          'Failed to load profile: ' + (err.error?.message || err.message);
        console.error(err);
        this.currentUserProfile = null;
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.profilePicturePreview = reader.result;
      };
      reader.readAsDataURL(this.selectedFile);
    } else {
      this.selectedFile = null;
      // If no file is selected, revert preview to current profile picture (if any) or default
      this.profilePicturePreview = this.currentUserProfile?.profilePictureUrl
        ? this.profileService.getProfilePictureFullUrl(
            this.currentUserProfile.profilePictureUrl
          )
        : 'https://cdn.pixabay.com/photo/2019/08/11/18/59/icon-4399701_1280.png';
    }
  }

  onSubmit(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.profileForm.invalid) {
      this.errorMessage = 'Please fill out all required fields correctly.';
      return;
    }

    const formValues = this.profileForm.value;

    // CRITICAL FIX: Construct the UserProfileUpdateRequest with the profilePictureUrl
    const profileUpdate: UserProfileUpdateRequest = {
      firstName: formValues.firstName,
      lastName: formValues.lastName,
      dateOfBirth: formValues.dateOfBirth,
      phoneNumber: formValues.phoneNumber,
      address: formValues.address,
      // Logic for profilePictureUrl in the DTO:
      // - If a new file is selected (`this.selectedFile` is true), we send `null` here.
      //   The backend will handle the new file via the `profilePictureFile` part and update the URL.
      // - If NO new file is selected, we send the *current* `profilePictureUrl` from `currentUserProfile`.
      //   This tells the backend to KEEP the existing picture URL.
      // - If you had a "Remove Photo" button, you would handle that separately (e.g., send `""` for `profilePictureUrl`).
      profilePictureUrl: this.selectedFile
        ? null
        : this.currentUserProfile?.profilePictureUrl || null,
    };

    if (profileUpdate.dateOfBirth) {
      profileUpdate.dateOfBirth = this.formatDateForBackend(
        profileUpdate.dateOfBirth
      );
    }

    this.profileService
      .updateProfile(profileUpdate, this.selectedFile) // Send the constructed DTO and the selected file
      .subscribe({
        next: (updatedProfile) => {
          this.currentUserProfile = updatedProfile;
          this.successMessage = 'Profile updated successfully!';
          this.selectedFile = null; // Clear selected file after successful update
          // Update preview based on the *new* URL returned from the backend
          if (updatedProfile.profilePictureUrl) {
            this.profilePicturePreview =
              this.profileService.getProfilePictureFullUrl(
                updatedProfile.profilePictureUrl
              );
          } else {
            this.profilePicturePreview =
              'https://cdn.pixabay.com/photo/2019/08/11/18/59/icon-4399701_1280.png'; // Default
          }
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage =
            'Failed to update profile: ' +
            (err.error?.message || err.message || 'Unknown error');
          console.error(err);
        },
      });
  }

  private formatDateForBackend(dateString: string | Date): string {
    if (typeof dateString === 'string') {
      return dateString;
    }
    const d = new Date(dateString);
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
