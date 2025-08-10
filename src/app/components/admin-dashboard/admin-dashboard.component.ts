import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  imports: [FormsModule, CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {

  constructor(public authService: AuthService) { }

  // ទិន្នន័យ Dummy សម្រាប់គ្រប់គ្រងប្រព័ន្ធ
  users = [
    { id: 1, name: 'John Doe', role: 'ADMIN' },
    { id: 2, name: 'Jane Smith', role: 'TEACHER' },
    { id: 3, name: 'Peter Jones', role: 'USER' }
  ];

  courses = [
    { id: 101, title: 'Data Structures', teacher: 'Jane Smith' },
    { id: 201, title: 'Operating Systems', teacher: 'Admin' }
  ];

  ngOnInit(): void {
    // ឧទាហរណ៍: Fetch data ពី Backend សម្រាប់ Admin Panel
    // this.adminService.getAllUsers().subscribe(users => this.users = users);
    // this.adminService.getAllCourses().subscribe(courses => this.courses = courses);
  }

  onManageUser(userId: number): void {
    console.log(`Managing user with ID: ${userId}`);
    // Navigate to user management page
  }
}