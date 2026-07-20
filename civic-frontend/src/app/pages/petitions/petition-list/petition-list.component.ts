import { Component, inject, OnInit } from '@angular/core';
    import { CommonModule } from '@angular/common';
    import { RouterModule } from '@angular/router';
    import { MatCardModule } from '@angular/material/card';
    import { MatButtonModule } from '@angular/material/button';
    import { MatIconModule } from '@angular/material/icon';
    import { MatInputModule } from '@angular/material/input';
    import { MatFormFieldModule } from '@angular/material/form-field';
    import { MatSelectModule } from '@angular/material/select';
    import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
    import { FormsModule } from '@angular/forms';
    import { PetitionService } from '../../../services/petition.service';
    import { ToastService } from '../../../services/toast.service';
    import { Petition } from '../../../models/petition.model';

    @Component({
    selector: 'app-petition-list',
    standalone: true,
    imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatInputModule, MatFormFieldModule, MatSelectModule, MatPaginatorModule, FormsModule],
    templateUrl: './petition-list.component.html',
    styleUrl: './petition-list.component.css'
    })
    export class PetitionListComponent implements OnInit {
    private petitionService = inject(PetitionService);
    private toast = inject(ToastService);

    petitions: Petition[] = [];
    allPetitions: Petition[] = [];
    totalElements = 0;
    page = 0;
    pageSize = 10;
    selectedCategory = '';
    selectedLocation = '';
    selectedStatus = '';
    searchTerm = '';
    categories = ['', 'Environment', 'Infrastructure', 'Education', 'Public Safety', 'Transportation', 'Healthcare', 'Housing'];

    ngOnInit(): void { this.load(); }

    load(): void {
      this.petitionService.getAllPetitions(0, 500, this.selectedCategory || undefined).subscribe({
        next: (res) => {
          this.allPetitions = res.content;
          this.applyFilters();
        },
        error: () => this.toast.error('Failed to load petitions.')
      });
    }

    applyFilters(): void {
      const term = this.searchTerm.trim().toLowerCase();
      const filtered = this.allPetitions.filter((petition) =>
        (!this.selectedLocation || petition.location === this.selectedLocation) &&
        (!this.selectedStatus || petition.status === this.selectedStatus) &&
        (!term || `${petition.title} ${petition.description}`.toLowerCase().includes(term))
      );
      this.totalElements = filtered.length;
      const start = this.page * this.pageSize;
      this.petitions = filtered.slice(start, start + this.pageSize);
    }

    get locations(): string[] {
      return [...new Set(this.allPetitions.map(p => p.location).filter(Boolean))].sort();
    }

    onFilterChange(): void { this.page = 0; this.applyFilters(); }
    onCategoryChange(): void { this.page = 0; this.load(); }
    onPage(e: PageEvent): void { this.page = e.pageIndex; this.pageSize = e.pageSize; this.applyFilters(); }
    }
    
