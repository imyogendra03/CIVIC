package com.civic.controller;

import com.civic.dto.VoteRequest;
import com.civic.dto.VoteResponse;
import com.civic.service.VoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/polls")
@RequiredArgsConstructor
public class VoteController {

    private final VoteService voteService;

    @PostMapping("/{pollId}/vote")
    public ResponseEntity<VoteResponse> castVote(
            @PathVariable Long pollId,
            @Valid @RequestBody VoteRequest request) {

        VoteResponse response = voteService.castVote(pollId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}