package com.civic.repository;

import com.civic.entity.Petition;
import com.civic.entity.User;
import com.civic.enums.PetitionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetitionRepository extends JpaRepository<Petition, Long> {

    Page<Petition> findByStatus(PetitionStatus status, Pageable pageable);

    Page<Petition> findByCategory(String category, Pageable pageable);

    Page<Petition> findByCreator(User creator, Pageable pageable);

    Page<Petition> findByCategoryAndStatus(
            String category,
            PetitionStatus status,
            Pageable pageable
    );

}