import { Component, EventEmitter, Output, output } from '@angular/core';

@Component({
  selector: 'app-navbar',
  imports: [],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  @Output() logoutEvent = new EventEmitter<boolean>();

  signout() {
    localStorage.removeItem('token');
    this.logoutEvent.emit(false);
  }
}
