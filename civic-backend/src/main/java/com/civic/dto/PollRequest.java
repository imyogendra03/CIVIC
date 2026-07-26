package com.civic.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PollRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotEmpty(message = "At least 2 options are required")
    private List<String> options;

    @NotBlank(message = "Target location is required")
    private String targetLocation;

    @NotNull(message = "Close date is required")
    @Future(message = "Close date must be in the future")
    private LocalDateTime closeDate;
}