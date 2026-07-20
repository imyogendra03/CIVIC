import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../services/auth.service';
import { PetitionService } from '../../services/petition.service';

@Component({
  selector: 'app-official-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './official-dashboard.component.html',
  styleUrl: './official-dashboard.component.css'
})
export class OfficialDashboardComponent implements OnInit {

  private auth = inject(AuthService);
  private petitionService = inject(PetitionService);

  get user() {
    return this.auth.getUser();
  }

  petitions: any[] = [];

  stats = {
    totalPetitions: 0,
    pendingReview: 0,
    approved: 0,
    rejected: 0
  };

  ngOnInit(): void {
    this.loadPetitions();
  }

  loadPetitions() {

    this.petitionService.getAllPetitions().subscribe({

      next: (data: any) => {

        const petitions = Array.isArray(data) ? data : (data?.content ?? []);

        this.petitions = petitions;

        this.stats.totalPetitions = petitions.length;

        this.stats.pendingReview = petitions.filter(
          (x: any) => x.status === 'ACTIVE' || x.status === 'UNDER_REVIEW'
        ).length;

        this.stats.approved = petitions.filter(
          (x: any) => x.status === 'APPROVED'
        ).length;

        this.stats.rejected = petitions.filter(
          (x: any) => x.status === 'REJECTED'
        ).length;

      },

      error: err => console.log(err)

    });

  }

  approve(id: number) {

    (this.petitionService as any).updateStatus(id, 'APPROVED')
      .subscribe(() => this.loadPetitions());

  }

  reject(id: number) {

    (this.petitionService as any).updateStatus(id, 'REJECTED')
      .subscribe(() => this.loadPetitions());

  }

}