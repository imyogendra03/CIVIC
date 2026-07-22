export interface Petition {
    id: number;
    title: string;
    description: string;
    category: string;
    location: string;
    status: 'ACTIVE' | 'UNDER_REVIEW' | 'CLOSED' | 'APPROVED' | 'REJECTED';
    currentSignatures: number;
    goal: number;
    creatorName: string;
    creatorEmail?: string;
    signedByCurrentUser?: boolean;
    ownedByCurrentUser?: boolean;
    createdAt: string;
    updatedAt: string;
    }

    export interface CreatePetitionRequest { title: string; description: string; category: string; location: string; goal: number; }
    export interface UpdatePetitionRequest { title: string; description: string; category: string; location: string; goal: number; }

    export interface PageResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    }
    
