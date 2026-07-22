package com.civic.controller;

import com.civic.dto.PetitionRequest;
import com.civic.dto.PetitionResponse;
import com.civic.dto.PetitionStatusRequest;
import com.civic.enums.PetitionStatus;
import com.civic.service.PetitionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/petitions")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class PetitionController {

    private final PetitionService petitionService;

    // ===========================
    // Citizen APIs
    // ===========================

    @PreAuthorize("hasRole('CITIZEN')")
    @PostMapping
    public PetitionResponse createPetition(
            @Valid @RequestBody PetitionRequest request
    ) {
        return petitionService.createPetition(request);
    }

    @GetMapping
    public Page<PetitionResponse> getAllPetitions(

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "10")
            int size,

            @RequestParam(required = false)
            String category,

            @RequestParam(required = false)
            PetitionStatus status

    ) {

        return petitionService.getAllPetitions(
                page,
                size,
                category,
                status
        );

    }

    @GetMapping("/{id}")
    public PetitionResponse getPetitionById(
            @PathVariable Long id
    ) {

        return petitionService.getPetitionById(id);

    }

    @PreAuthorize("hasRole('CITIZEN')")
    @GetMapping("/my")
    public Page<PetitionResponse> getMyPetitions(

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "10")
            int size

    ) {

        return petitionService.getMyPetitions(
                page,
                size
        );

    }

    @PreAuthorize("hasRole('CITIZEN')")
    @PutMapping("/{id}")
    public PetitionResponse updatePetition(

            @PathVariable Long id,

            @Valid @RequestBody PetitionRequest request

    ) {

        return petitionService.updatePetition(
                id,
                request
        );

    }

    @PreAuthorize("hasRole('CITIZEN')")
    @DeleteMapping("/{id}")
    public void deletePetition(
            @PathVariable Long id
    ) {

        petitionService.deletePetition(id);

    }

    // ===========================
    // Official APIs
    // ===========================

   @PreAuthorize("hasRole('OFFICIAL')")
@PutMapping("/{id}/status")
public PetitionResponse updatePetitionStatus(
        @PathVariable Long id,
        @RequestBody PetitionStatusRequest request
) {

    return petitionService.updatePetitionStatus(
            id,
            request.getStatus()
    );

}
}
