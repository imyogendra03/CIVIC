package com.civic.service;

import com.civic.dto.PetitionRequest;
import com.civic.dto.PetitionResponse;
import org.springframework.data.domain.Page;
import com.civic.enums.PetitionStatus;

public interface PetitionService {

    PetitionResponse createPetition(PetitionRequest request);

    PetitionResponse getPetitionById(Long id);

    Page<PetitionResponse> getAllPetitions(
            int page,
            int size,
            String category,
            PetitionStatus status
    );

    Page<PetitionResponse> getMyPetitions(
            int page,
            int size
    );

    PetitionResponse updatePetition(
            Long id,
            PetitionRequest request
    );

    void deletePetition(Long id);



    PetitionResponse updatePetitionStatus(
        Long id,
        PetitionStatus status
);
}
