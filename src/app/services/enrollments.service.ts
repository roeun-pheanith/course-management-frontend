import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EnrollmentsService {
  private apiUrl = 'http://localhost:8080/api/enrollments';

  constructor(private http: HttpClient) {}

  // New method to enroll a user in a course
  enrollInCourse(courseId: number): Observable<any> {
    const body = { courseId: courseId };
    return this.http.post(this.apiUrl, body);
  }

  // Your original enroll method, now updated to match the new DTO
  // This method is now redundant and can be removed
  // enrollUserInCourse(userId: number, courseId: number): Observable<any> {
  //   return this.http.post<any>(`${this.apiUrl}/enroll`, { userId, courseId });
  // }
}
