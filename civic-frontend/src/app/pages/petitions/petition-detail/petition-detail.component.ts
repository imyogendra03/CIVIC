import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';

import { FormsModule } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

import { PetitionService } from '../../../services/petition.service';
import { ToastService } from '../../../services/toast.service';
import { AuthService } from '../../../services/auth.service';

import { Petition } from '../../../models/petition.model';

@Component({
  selector: 'app-petition-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatDividerModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  templateUrl: './petition-detail.component.html',
  styleUrl: './petition-detail.component.css'
})
export class PetitionDetailComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private petitionService = inject(PetitionService);
  private toast = inject(ToastService);
  private authService = inject(AuthService);

  petition: Petition | null = null;

  signing = false;
  updatingStatus = false;

  isOfficial = false;

  selectedStatus: Petition['status'] = 'UNDER_REVIEW';

  statusList = [
    'UNDER_REVIEW',
    'APPROVED',
    'REJECTED',
    'CLOSED'
  ];

  ngOnInit(): void {

    this.isOfficial = this.authService.isOfficial();

    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.loadPetition(id);

  }

  loadPetition(id: number): void {

    this.petitionService.getPetitionById(id).subscribe({

      next: (p) => {

        this.petition = p;

        this.selectedStatus = p.status;

      },

      error: () => {

        this.toast.error('Failed to load petition.');

      }

    });

  }

  sign(): void {

    if (!this.petition || this.petition.signedByCurrentUser) return;

    this.signing = true;

    this.petitionService.signPetition(this.petition.id).subscribe({

      next: () => {

        this.toast.success('You have signed this petition!');

        this.petition!.currentSignatures++;
        this.petition!.signedByCurrentUser = true;

        this.signing = false;

      },

      error: () => {

        this.toast.error('Failed to sign petition.');

        this.signing = false;

      }

    });

  }

  get canSign(): boolean {

    if (!this.petition || this.isOfficial) return false;

    return !this.petition.signedByCurrentUser &&
      (this.petition.status === 'UNDER_REVIEW' || this.petition.status === 'ACTIVE');

  }

  updateStatus(): void {

    if (!this.petition) return;

    this.updatingStatus = true;

    this.petitionService
      .updateStatus(this.petition.id, this.selectedStatus)
      .subscribe({

        next: () => {

          this.petition!.status = this.selectedStatus;

          this.toast.success('Petition status updated successfully.');

          this.updatingStatus = false;

        },

        error: () => {

          this.toast.error('Failed to update petition status.');

          this.updatingStatus = false;

        }

      });

  }

  get progress(): number {

    if (!this.petition) return 0;

    return Math.min(

      (this.petition.currentSignatures / this.petition.goal) * 100,

      100

    );

  }

}
