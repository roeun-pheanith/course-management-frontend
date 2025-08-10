// src/app/services/course.dto.ts

/**
 * DTO for sending Course data to the backend (for creation or update).
 * Corresponds to Spring Boot's CourseRequestDTO.
 */
export interface CourseRequestDTO {
  title: string;
  description: string;
  content: string; // Explicitly included as a distinct field
  isFree: boolean;
  // thumbnailUrl and videoUrl are NOT here because they are handled as File objects
  // in the service methods (upload/update), and the backend sends back the *new* URLs
  // in CourseResponseDTO upon successful processing.
}

/**
 * DTO for receiving Course data from the backend.
 * Corresponds to Spring Boot's CourseResponseDTO.
 */
export interface CourseResponseDTO {
  id: number;
  title: string;
  description: string;
  content: string; // Explicitly included as a distinct field
  isFree: boolean;
  thumbnailUrl: string; // The URL path on the server (e.g., /uploads/thumbs/abc.jpg)
  videoUrl: string; // The URL path on the server (e.g., /uploads/videos/xyz.mp4)
}

export interface CourseWithAccess extends CourseResponseDTO {
  hasAccess: boolean;
}
