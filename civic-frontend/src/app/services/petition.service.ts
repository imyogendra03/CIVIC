import { Injectable, inject } from '@angular/core';
    import { HttpClient, HttpParams } from '@angular/common/http';
    import { Observable } from 'rxjs';
    import { environment } from '../../environments/environment';
    import { Petition, PageResponse, CreatePetitionRequest, UpdatePetitionRequest } from '../models/petition.model';

    @Injectable({ providedIn: 'root' })
    export class PetitionService {
    private http = inject(HttpClient);
    private baseUrl = `${environment.apiUrl}/petitions`;

    getAllPetitions(page = 0, size = 10, category?: string, status?: string): Observable<PageResponse<Petition>> {
      let params = new HttpParams().set('page', page).set('size', size);
      if (category) params = params.set('category', category);
      if (status) params = params.set('status', status);
      return this.http.get<PageResponse<Petition>>(this.baseUrl, { params });
    }

    getMyPetitions(page = 0, size = 10): Observable<PageResponse<Petition>> {
      const params = new HttpParams().set('page', page).set('size', size);
      return this.http.get<PageResponse<Petition>>(`${this.baseUrl}/my`, { params });
    }

    getPetitionById(id: number): Observable<Petition> {
      return this.http.get<Petition>(`${this.baseUrl}/${id}`);
    }

    createPetition(data: CreatePetitionRequest): Observable<Petition> {
      return this.http.post<Petition>(this.baseUrl, data);
    }

    updatePetition(id: number, data: UpdatePetitionRequest): Observable<Petition> {
      return this.http.put<Petition>(`${this.baseUrl}/${id}`, data);
    }

    deletePetition(id: number): Observable<void> {
      return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }
    updateStatus(id: number, status: string) {
  return this.http.put(
    `${this.baseUrl}/${id}/status`,
    { status }
  );
}

    signPetition(id: number): Observable<string> {
      return this.http.post(`${environment.apiUrl}/signatures/${id}`, {}, { responseType: 'text' });
    }
    }
    
