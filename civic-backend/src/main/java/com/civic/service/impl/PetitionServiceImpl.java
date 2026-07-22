package com.civic.service.impl;

import com.civic.dto.PetitionRequest;
import com.civic.dto.PetitionResponse;
import com.civic.entity.Petition;
import com.civic.entity.User;
import com.civic.enums.PetitionStatus;
import com.civic.repository.PetitionRepository;
import com.civic.repository.SignatureRepository;
import com.civic.repository.UserRepository;
import com.civic.service.PetitionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PetitionServiceImpl implements PetitionService {

    private final PetitionRepository petitionRepository;
    private final UserRepository userRepository;
    private final SignatureRepository signatureRepository;

    private User getLoggedInUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }

    private PetitionResponse mapToResponse(Petition petition) {

        User user = getLoggedInUser();

        return PetitionResponse.builder()
                .id(petition.getId())
                .title(petition.getTitle())
                .description(petition.getDescription())
                .category(petition.getCategory())
                .location(petition.getLocation())
                .goal(petition.getGoal())
                .currentSignatures(petition.getCurrentSignatures())
                .status(petition.getStatus())
                .creatorName(petition.getCreator().getName())
                .creatorEmail(petition.getCreator().getEmail())
                .signedByCurrentUser(signatureRepository.existsByPetitionAndUser(petition, user))
                .ownedByCurrentUser(petition.getCreator().getId().equals(user.getId()))
                .createdAt(petition.getCreatedAt())
                .updatedAt(petition.getUpdatedAt())
                .build();
    }

    @Override
    public PetitionResponse createPetition(PetitionRequest request) {

        User user = getLoggedInUser();

        Petition petition = Petition.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .location(request.getLocation())
                .goal(request.getGoal())
                .currentSignatures(0)
                .status(PetitionStatus.ACTIVE)
                .creator(user)
                .build();

        petition = petitionRepository.save(petition);

        return mapToResponse(petition);
    }

    @Override
    public PetitionResponse getPetitionById(Long id) {

        Petition petition = petitionRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Petition not found"));

        return mapToResponse(petition);
    }

    @Override
    public Page<PetitionResponse> getAllPetitions(
            int page,
            int size,
            String category,
            PetitionStatus status
    ) {

        Pageable pageable =
                PageRequest.of(page, size, Sort.by("createdAt").descending());

        Page<Petition> petitions;

        boolean hasCategory = category != null && !category.isBlank();

        if (hasCategory && status != null) {

            petitions = petitionRepository
                    .findByCategoryAndStatus(category, status, pageable);

        } else if (hasCategory) {

            petitions = petitionRepository
                    .findByCategory(category, pageable);

        } else if (status != null) {

            petitions = petitionRepository
                    .findByStatus(status, pageable);

        } else {

            petitions = petitionRepository.findAll(pageable);

        }

        return petitions.map(this::mapToResponse);
    }

    @Override
    public Page<PetitionResponse> getMyPetitions(
            int page,
            int size
    ) {

        User user = getLoggedInUser();

        Pageable pageable =
                PageRequest.of(page, size, Sort.by("createdAt").descending());

        return petitionRepository
                .findByCreator(user, pageable)
                .map(this::mapToResponse);
    }

    @Override
    public PetitionResponse updatePetition(
            Long id,
            PetitionRequest request
    ) {

        User user = getLoggedInUser();

        Petition petition = petitionRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Petition not found"));

        if (!petition.getCreator().getId().equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to update this petition"
            );

        }

        petition.setTitle(request.getTitle());
        petition.setDescription(request.getDescription());
        petition.setCategory(request.getCategory());
        petition.setLocation(request.getLocation());
        petition.setGoal(request.getGoal());

        petition = petitionRepository.save(petition);

        return mapToResponse(petition);
    }

    @Override
    @Transactional
    public void deletePetition(Long id) {

        User user = getLoggedInUser();

        Petition petition = petitionRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Petition not found"));

        if (!petition.getCreator().getId().equals(user.getId())) {

            throw new RuntimeException(
                    "You are not allowed to delete this petition"
            );

        }

        signatureRepository.deleteByPetition(petition);

        petitionRepository.delete(petition);

    }



   @Override
public PetitionResponse updatePetitionStatus(
        Long id,
        PetitionStatus status
) {

    User user = getLoggedInUser();

    if (user.getRole() == null || !user.getRole().name().equals("OFFICIAL")) {
        throw new RuntimeException("Only officials can update petition status.");
    }

    Petition petition = petitionRepository.findById(id)
            .orElseThrow(() ->
                    new RuntimeException("Petition not found"));

    petition.setStatus(status);

    petition = petitionRepository.save(petition);

    return mapToResponse(petition);
}

}
