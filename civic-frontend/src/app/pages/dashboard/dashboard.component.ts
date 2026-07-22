import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { PetitionService } from '../../services/petition.service';
import { PollService } from '../../services/poll.service';
import { ToastService } from '../../services/toast.service';
import { Petition } from '../../models/petition.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatSelectModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private auth = inject(AuthService);
  private petitionService = inject(PetitionService);
  private pollService = inject(PollService);
  private toast = inject(ToastService);

  get user() { return this.auth.getUser(); }
  get firstName(): string { return this.user?.name?.split(' ')[0] ?? 'there'; }

  petitions: Petition[] = [];
  myPetitions: Petition[] = [];
  loading = true;
  selectedCategory = 'All Categories';
  categories = ['All Categories', 'Environment', 'Infrastructure', 'Education', 'Public Safety', 'Transportation', 'Healthcare', 'Housing'];

  stats = {
    myPetitions: 0,
    totalPetitions: 0,
    approvedPetitions: 0,
    rejectedPetitions: 0,
    addressed: 0,
    active: 0,
    polls: 0,
    supporters: 0
  };

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.loadMyPetitions();
    this.loadPetitionTotals();
    this.loadPollsCount();
    this.loadPetitions();
  }

  loadMyPetitions(): void {
    this.petitionService.getMyPetitions(0, 500).subscribe({
      next: (res) => {
        this.myPetitions = res.content;
        this.stats = {
          ...this.stats,
          myPetitions: res.totalElements,
          addressed: this.myPetitions.filter((petition) =>
            petition.status === 'APPROVED' ||
            petition.status === 'CLOSED' ||
            petition.status === 'REJECTED'
          ).length,
          active: this.myPetitions.filter((petition) =>
            petition.status === 'ACTIVE' ||
            petition.status === 'UNDER_REVIEW'
          ).length,
          supporters: this.myPetitions.reduce(
            (total, petition) => total + petition.currentSignatures,
            0
          )
        };
      },
      error: () => {
        this.toast.error('Failed to load dashboard stats.');
      }
    });
  }

  loadPetitionTotals(): void {
    this.petitionService.getAllPetitions(0, 1).subscribe({
      next: (res) => {
        this.stats = {
          ...this.stats,
          totalPetitions: res.totalElements
        };
      },
      error: () => {
        this.toast.error('Failed to load total petitions.');
      }
    });

    this.petitionService.getAllPetitions(0, 1, undefined, 'APPROVED').subscribe({
      next: (res) => {
        this.stats = {
          ...this.stats,
          approvedPetitions: res.totalElements
        };
      },
      error: () => {
        this.toast.error('Failed to load approved petitions.');
      }
    });

    this.petitionService.getAllPetitions(0, 1, undefined, 'REJECTED').subscribe({
      next: (res) => {
        this.stats = {
          ...this.stats,
          rejectedPetitions: res.totalElements
        };
      },
      error: () => {
        this.toast.error('Failed to load rejected petitions.');
      }
    });
  }

  loadPollsCount(): void {
    this.pollService.getAllPolls(0, 1).subscribe({
      next: (res) => {
        this.stats = {
          ...this.stats,
          polls: res.totalElements
        };
      },
      error: () => {
        this.stats = {
          ...this.stats,
          polls: 0
        };
      }
    });
  }

  loadPetitions(): void {
    const cat = this.selectedCategory !== 'All Categories' ? this.selectedCategory : undefined;
    this.loading = true;

    this.petitionService.getAllPetitions(0, 10, cat).subscribe({
      next: (res) => {
        this.petitions = res.content;
        this.loading = false;
      },
      error: () => {
        this.petitions = [];
        this.loading = false;
        this.toast.error('Failed to load petitions.');
      }
    });
  }

  get displayPetitions(): Petition[] {
    return this.petitions;
  }
}
