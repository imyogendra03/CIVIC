package com.civic.dto;

import com.civic.enums.PollStatus;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PollResponse {

    private Long id;

    private String title;

    private String description;

    private List<String> options;

    private PollStatus status;

    private String targetLocation;

    private Long createdById;

    private String createdByName;

    private long totalVotes;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private LocalDateTime closeDate;
}