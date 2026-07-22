import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { Petition } from '../../../models/petition.model';
import { PetitionService } from '../../../services/petition.service';
import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-my-petitions',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule
  ],
  templateUrl: './my-petitions.component.html',
  styleUrl: './my-petitions.component.css'
})
export class MyPetitionsComponent implements OnInit {

  private petitionService = inject(PetitionService);
  private toast = inject(ToastService);

  petitions: Petition[] = [];
  deletingId: number | null = null;
  loading = true;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;

    this.petitionService.getMyPetitions(0, 100).subscribe({
      next: (res) => {
        this.petitions = res.content;
        this.loading = false;
      },
      error: () => {
        this.toast.error('Failed to load your petitions.');
        this.loading = false;
      }
    });
  }

  progress(petition: Petition): number {
    if (!petition.goal) return 0;

    return Math.min(
      (petition.currentSignatures / petition.goal) * 100,
      100
    );
  }

  deletePetition(petition: Petition): void {
    const confirmed = window.confirm(`Delete "${petition.title}"? This action cannot be undone.`);

    if (!confirmed) return;

    this.deletingId = petition.id;

    this.petitionService.deletePetition(petition.id).subscribe({
      next: () => {
        this.petitions = this.petitions.filter((item) => item.id !== petition.id);
        this.toast.success('Petition deleted successfully.');
        this.deletingId = null;
      },
      error: () => {
        this.toast.error('Failed to delete petition.');
        this.deletingId = null;
      }
    });
  }

}
