import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-teacher-dashboard',
  imports: [FormsModule, CommonModule],
  templateUrl: './teacher-dashboard.component.html',
  styleUrl: './teacher-dashboard.component.css'
})
export class TeacherDashboardComponent implements OnInit {

  constructor(public authService: AuthService) { }

  // នេះជាទិន្នន័យ Dummy សម្រាប់ Course របស់ Teacher
  myCourses = [
    { id: 101, title: 'Data Structures and Algorithms', students: 35 },
    { id: 102, title: 'Introduction to Web Development', students: 52 }
  ];

  ngOnInit(): void {
    // ឧទាហរណ៍: Fetch Course របស់ Teacher ពី Backend
    // this.teacherService.getMyCourses().subscribe(courses => {
    //   this.myCourses = courses;
    // });
  }

  // មុខងារសម្រាប់គ្រប់គ្រង Course
  onManageCourse(courseId: number): void {
    console.log(`Managing course with ID: ${courseId}`);
    // Navigate to course management page
  }

  onViewStudents(courseId: number): void {
    console.log(`Viewing students for course with ID: ${courseId}`);
  }
}
