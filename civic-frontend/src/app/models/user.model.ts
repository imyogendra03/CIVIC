export interface User {

  id: number;

  name: string;

  email: string;

  role: 'CITIZEN' | 'OFFICIAL';

  location: string;

}

export interface LoginRequest {

  email: string;

  password: string;

}

export interface LoginResponse {

  token: string;

  user: User;

}

export interface RegisterRequest {

  name: string;

  email: string;

  password: string;

  role: 'CITIZEN' | 'OFFICIAL';

  location: string;

}

export interface RegisterResponse {

  id: number;

  name: string;

  email: string;

  role: 'CITIZEN' | 'OFFICIAL';

  location: string;

}