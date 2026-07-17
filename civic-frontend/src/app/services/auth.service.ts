import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  User
} from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly API = environment.apiUrl + '/auth';

  private readonly TOKEN_KEY = 'token';
  private readonly USER_KEY = 'loggedUser';

  constructor() {}

  register(data: RegisterRequest): Observable<RegisterResponse> {

    return this.http.post<RegisterResponse>(
      `${this.API}/register`,
      data
    );

  }

  login(credentials: LoginRequest): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(
      `${this.API}/login`,
      credentials
    ).pipe(

      tap(response => {

        localStorage.setItem(
          this.TOKEN_KEY,
          response.token
        );

        localStorage.setItem(
          this.USER_KEY,
          JSON.stringify(response.user)
        );

      })

    );

  }

  getCurrentUser(): Observable<User> {

    return this.http.get<User>(
      `${this.API}/me`
    );

  }

  logout(): void {

    localStorage.removeItem(this.TOKEN_KEY);

    localStorage.removeItem(this.USER_KEY);

    this.router.navigate(['/auth/login']);

  }

  getToken(): string | null {

    const token = localStorage.getItem(this.TOKEN_KEY);

    return token && token !== 'undefined' && token !== 'null'
      ? token
      : null;

  }

  getUser(): User | null {

    const user = localStorage.getItem(this.USER_KEY);

    if (!user) return null;

    try {
      return JSON.parse(user);
    } catch {
      localStorage.removeItem(this.USER_KEY);
      return null;
    }

  }

  isLoggedIn(): boolean {

    return !!this.getToken();

  }

  isOfficial(): boolean {

    return this.getUser()?.role === 'OFFICIAL';

  }

}
