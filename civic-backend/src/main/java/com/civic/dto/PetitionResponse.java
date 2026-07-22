package com.civic.dto;

import com.civic.enums.PetitionStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PetitionResponse {

    private Long id;

    private String title;

    private String description;

    private String category;

    private String location;

    private Integer goal;

    private Integer currentSignatures;

    private PetitionStatus status;

    private String creatorName;

    private String creatorEmail;

    private Boolean signedByCurrentUser;

    private Boolean ownedByCurrentUser;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

}
