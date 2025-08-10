import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

interface UserRolesPermissionDto {
  username: string;
  roles: string[];
  permissions: string[];
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  url = 'http://localhost:8080/';
  private jwtToken: string | null = null;
  private userRoles: string[] = [];
  private userPermissions: string[] = [];
  private currentUserId: number | null = null;
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this.isLoggedInSubject.asObservable();
  private userProfileFetchedSubject = new BehaviorSubject<boolean>(
    this.isLoggedIn()
  );
  userProfileFetched$ = this.userProfileFetchedSubject.asObservable();
  constructor(private http: HttpClient) {
    this.loadToken();
  }

  private loadToken(): void {
    this.jwtToken = localStorage.getItem('token');
    if (this.jwtToken) {
      console.log('jwt : ', this.jwtToken);
      this.isLoggedInSubject.next(true);
      this.fetchUserRolesAndPermissions().subscribe({
        next: () => this.userProfileFetchedSubject.next(true),
        error: (err) => {
          this.logout();
          this.userProfileFetchedSubject.next(false);
        },
      });
    } else {
      this.isLoggedInSubject.next(false);
      this.userProfileFetchedSubject.next(true);
    }
  }

  login(credentials: any): Observable<UserRolesPermissionDto> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
      observe: 'response' as 'response', // to get the full response with headers
    };

    return this.http
      .post<HttpResponse<any>>(
        `${this.url}api/auth/signin`,
        credentials,
        httpOptions
      )
      .pipe(
        tap((res: HttpResponse<any>) => {
          const token = res.headers.get('Authorization')!;
          // After a successful login, call your existing setToken method
          this.setToken(token).subscribe();
          console.log('Token received and set.');
        }),
        map((res: HttpResponse<any>) => {
          // This is the line that fixes your error
          return res.body;
        }),
        catchError((err) => {
          console.error('Login failed:', err);
          return throwError(() => new Error('Login failed.'));
        })
      );
  }

  setToken(token: string): Observable<UserRolesPermissionDto> {
    localStorage.setItem('token', token);
    this.jwtToken = token;
    this.isLoggedInSubject.next(true);
    this.userProfileFetchedSubject.next(false);

    return this.fetchUserRolesAndPermissions().pipe(
      tap(() => this.userProfileFetchedSubject.next(true)),
      catchError((err) => {
        this.logout();
        this.userProfileFetchedSubject.next(true);
        return throwError(
          () => new Error('Login success, but fail to fetch user profile.')
        );
      })
    );
  }

  private fetchUserRolesAndPermissions(): Observable<UserRolesPermissionDto> {
    if (!this.jwtToken) {
      return throwError(
        () => new Error('No jwt token avialable to fetch user profile.')
      );
    }
    return this.http.get(`${this.url}api/user/roles-permissions`).pipe(
      tap<any>((profile) => {
        this.currentUserId = profile.id;
        this.userRoles = profile.roles;
        this.userPermissions = profile.permissions;
        console.log('profile: ', profile);
        console.log(
          'User profile fetch: ',
          this.currentUserId,
          this.userRoles,
          this.userPermissions
        );
      }),
      catchError((err) => {
        console.log('Error fetching user profile. ', err);
        this.userRoles = [];
        this.userPermissions = [];
        this.logout();
        return throwError(() => new Error('Failed to fetch user profile.'));
      })
    );
  }
  logout(): void {
    localStorage.removeItem('token');
    this.jwtToken = null;
    this.userRoles = [];
    this.userPermissions = [];
    this.isLoggedInSubject.next(false);
    this.userProfileFetchedSubject.next(false);
  }

  isLoggedIn(): boolean {
    return !!this.jwtToken;
  }

  hasRole(requiredRole: string): boolean {
    return this.userRoles.includes(requiredRole);
  }

  hasAnyRoles(requiredRoles: string[]): boolean {
    return requiredRoles.some((role) => this.userRoles.includes(role));
  }

  hasPermission(requiredPermission: string): boolean {
    return this.userPermissions.includes(requiredPermission);
  }
  hasAnyPermissions(requiredPermissions: string[]): boolean {
    return requiredPermissions.some((permisssion) =>
      this.userPermissions.includes(permisssion)
    );
  }

  getCurrentUserId(): number | null {
    return this.currentUserId;
  }
}
