import { Component, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { UserService } from '../../services/user.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-user',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './user.component.html',
  styleUrl: './user.component.css',
})
export class UserComponent implements OnInit {
  userForm!: FormGroup;
  isSubmitted = false;

  roleNames = ['Sale', 'Admin'];

  constructor(private fb: FormBuilder, private userService: UserService) {}

  get roles() {
    return this.userForm.get('roles') as FormArray;
  }
  ngOnInit(): void {
    this.userForm = this.fb.group({
      username: [],
      email: [],
      password: [],
      roles: this.fb.array([]),
    });

    for (let i of this.roleNames) {
      this.roles.push(this.fb.control(''));
    }
  }

  private getUserData() {
    let data = this.userForm.value;
    let selectedRole = [];
    for (let i = 0; i < data.roles.length; i++) {
      if (data.roles[i]) {
        selectedRole.push(this.roleNames[i]);
      }
    }
    data.roles = selectedRole;
    return data;
  }

  public saveUser() {
    this.isSubmitted = true;

    let data = this.getUserData();
    this.userService.saveUser(data).subscribe(
      (data) => {
        console.log('user saved!');
        console.log(data);
      },
      (error) => {
        console.log(error);
      }
    );
  }
}
