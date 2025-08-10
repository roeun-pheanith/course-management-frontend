import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Define the DTO interfaces to match your Spring Boot DTOs
export interface UserProfileResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string | null; // Use string for ISO date format (YYYY-MM-DD)
  phoneNumber: string | null;
  address: string | null;
  profilePictureUrl: string | null; // Ensure this matches backend response DTO
  roles: string[];
}

export interface UserProfileUpdateRequest {
  firstName: string;
  lastName: string;
  dateOfBirth: string | null; // Send as 'YYYY-MM-DD'
  phoneNumber: string | null;
  address: string | null;
  profilePictureUrl?: string | null; // <--- UNCOMMENT/ENSURE THIS IS HERE!
  // Make it optional (?) because sometimes a file is sent instead.
  // But if no file, this field will carry the current URL.
}

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private apiUrl = 'http://localhost:8080/api/profile'; // Adjust if your backend URL is different
  private baseUrl = 'http://localhost:8080'; // Base URL for serving static files

  constructor(private http: HttpClient) {}

  getProfile(): Observable<UserProfileResponse> {
    return this.http.get<UserProfileResponse>(this.apiUrl);
  }

  updateProfile(
    profileData: UserProfileUpdateRequest,
    profilePictureFile?: File | null // This parameter is for the file itself
  ): Observable<UserProfileResponse> {
    const formData = new FormData();

    // The JSON part of the request. profileData now correctly includes profilePictureUrl.
    formData.append(
      'profile',
      new Blob([JSON.stringify(profileData)], { type: 'application/json' })
    );

    // Only append the 'profilePicture' file part if a new file is actually selected.
    if (profilePictureFile) {
      formData.append(
        'profilePicture',
        profilePictureFile,
        profilePictureFile.name
      );
    }
    // If profilePictureFile is null, the backend will rely on the profileData.profilePictureUrl
    // that we've explicitly put in the JSON part.

    return this.http.put<UserProfileResponse>(this.apiUrl, formData);
  }

  getProfilePictureFullUrl(relativePath: string | null): string {
    if (relativePath) {
      console.log(relativePath);
      return `${this.baseUrl}${relativePath}`;
    }
    return ''; // Return empty string or a default image path if no relativePath
  }
}
