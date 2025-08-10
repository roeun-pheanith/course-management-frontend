import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CourseRequestDTO, CourseResponseDTO } from './course.dto';
import { PageDTO } from '../page/page.dto';
import { CourseWithAccess } from './course.dto'; // <-- Import the new DTO

@Injectable({
  providedIn: 'root',
})
export class CourseService {
  private apiUrl = 'http://localhost:8080/api/courses';

  constructor(private http: HttpClient) {}

  uploadCourse(
    course: CourseRequestDTO,
    thumbnail: File,
    video: File
  ): Observable<CourseResponseDTO> {
    const formData = new FormData();
    formData.append(
      'course',
      new Blob([JSON.stringify(course)], { type: 'application/json' })
    );
    formData.append('thumbnail', thumbnail);
    formData.append('video', video);

    return this.http.post<CourseResponseDTO>(`${this.apiUrl}/upload`, formData);
  }

  getCourses(params: { [key: string]: any }): Observable<PageDTO> {
    let httpParams = new HttpParams();
    for (const key in params) {
      if (
        params.hasOwnProperty(key) &&
        params[key] !== '' &&
        params[key] !== null &&
        params[key] !== undefined
      ) {
        const value =
          typeof params[key] === 'boolean' ? String(params[key]) : params[key];
        httpParams = httpParams.append(key, value);
      }
    }
    return this.http.get<PageDTO>(`${this.apiUrl}/filter`, {
      params: httpParams,
    });
  }

  getCourseById(id: number): Observable<CourseResponseDTO> {
    return this.http.get<CourseResponseDTO>(`${this.apiUrl}/${id}`);
  }

  updateCourse(
    id: number,
    course: CourseRequestDTO,
    thumbnail?: File,
    video?: File
  ): Observable<CourseResponseDTO> {
    const formData = new FormData();
    formData.append(
      'course',
      new Blob([JSON.stringify(course)], { type: 'application/json' })
    );

    if (thumbnail) {
      formData.append('thumbnail', thumbnail);
    }
    if (video) {
      formData.append('video', video);
    }

    return this.http.put<CourseResponseDTO>(`${this.apiUrl}/${id}`, formData);
  }

  deleteCourse(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // <-- Add this new method to your service
  getCourseAccessStatus(courseId: number): Observable<CourseWithAccess> {
    return this.http.get<CourseWithAccess>(
      `${this.apiUrl}/access/status/${courseId}`
    );
  }
}
