package com.civic.service;

import com.civic.dto.PollRequest;
import com.civic.dto.PollResponse;
import com.civic.dto.PollResultResponse;
import com.civic.enums.PollStatus;

import java.util.List;

public interface PollService {

    PollResponse createPoll(PollRequest request);

    PollResponse updatePoll(Long pollId, PollRequest request);

    void deletePoll(Long pollId);

    PollResponse getPollById(Long pollId);

    List<PollResponse> getAllPolls();

    List<PollResponse> getMyPolls();

    List<PollResponse> getPollsByStatus(PollStatus status);

    PollResultResponse getPollResults(Long pollId);
}