package com.civic.service.impl;

import com.civic.dto.OptionResult;
import com.civic.dto.PollRequest;
import com.civic.dto.PollResponse;
import com.civic.dto.PollResultResponse;
import com.civic.entity.Poll;
import com.civic.entity.User;
import com.civic.enums.PollStatus;
import com.civic.repository.PollRepository;
import com.civic.repository.UserRepository;
import com.civic.repository.VoteRepository;
import com.civic.service.PollService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PollServiceImpl implements PollService {

    private final PollRepository pollRepository;
    private final UserRepository userRepository;
    private final VoteRepository voteRepository;

    @Override
    public PollResponse createPoll(PollRequest request) {

        Authentication authentication =
                org.springframework.security.core.context.SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (request.getOptions().size() < 2) {
            throw new RuntimeException("Minimum 2 options required.");
        }

        Poll poll = Poll.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .options(request.getOptions())
                .targetLocation(request.getTargetLocation())
                .closeDate(request.getCloseDate())
                .status(PollStatus.ACTIVE)
                .createdBy(user)
                .build();

        Poll savedPoll = pollRepository.save(poll);

        return mapToResponse(savedPoll);
    }

    private PollResponse mapToResponse(Poll poll) {

   return PollResponse.builder()
        .id(poll.getId())
        .title(poll.getTitle())
        .description(poll.getDescription())
        .options(poll.getOptions())
        .status(poll.getStatus())
        .targetLocation(poll.getTargetLocation())
        .createdById(poll.getCreatedBy().getId())
        .createdByName(poll.getCreatedBy().getName())
        .closeDate(poll.getCloseDate())
        .totalVotes(voteRepository.countByPoll(poll))
        .createdAt(poll.getCreatedAt())
        .updatedAt(poll.getUpdatedAt())
        .build();
}
private void updatePollStatus(Poll poll) {

    if (poll.getStatus() == PollStatus.ACTIVE &&
            LocalDateTime.now().isAfter(poll.getCloseDate())) {

        poll.setStatus(PollStatus.CLOSED);
        pollRepository.save(poll);
    }
}

@Override
public PollResponse updatePoll(Long pollId, PollRequest request) {

    Authentication authentication = SecurityContextHolder
            .getContext()
            .getAuthentication();

    String email = authentication.getName();

    User currentUser = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

    Poll poll = pollRepository.findById(pollId)
            .orElseThrow(() -> new RuntimeException("Poll not found"));

    if (!poll.getCreatedBy().getId().equals(currentUser.getId())) {
        throw new RuntimeException("You can only update your own poll.");
    }

    if (poll.getStatus() == PollStatus.CLOSED) {
        throw new RuntimeException("Closed poll cannot be updated.");
    }

    if (request.getOptions().size() < 2) {
        throw new RuntimeException("Minimum 2 options required.");
    }
    if (request.getCloseDate().isBefore(LocalDateTime.now())) {
    throw new RuntimeException("Close date must be in the future.");
}

    poll.setTitle(request.getTitle());
    poll.setDescription(request.getDescription());
    poll.setOptions(request.getOptions());
    poll.setTargetLocation(request.getTargetLocation());
    poll.setCloseDate(request.getCloseDate());
    Poll updatedPoll = pollRepository.save(poll);

    return mapToResponse(updatedPoll);
}

@Override
public void deletePoll(Long pollId) {

    Authentication authentication = SecurityContextHolder
            .getContext()
            .getAuthentication();

    String email = authentication.getName();

    User currentUser = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

    Poll poll = pollRepository.findById(pollId)
            .orElseThrow(() -> new RuntimeException("Poll not found"));

    if (!poll.getCreatedBy().getId().equals(currentUser.getId())) {
        throw new RuntimeException("You can only delete your own poll.");
    }

    pollRepository.delete(poll);
}

@Override
public PollResponse getPollById(Long pollId) {

    Poll poll = pollRepository.findById(pollId)
            .orElseThrow(() -> new RuntimeException("Poll not found"));

    updatePollStatus(poll);
return mapToResponse(poll);
}

@Override
public List<PollResponse> getAllPolls() {

    return pollRepository.findAll()
        .stream()
        .peek(this::updatePollStatus)
        .map(this::mapToResponse)
        .toList();
}

@Override
public List<PollResponse> getMyPolls() {

    Authentication authentication = SecurityContextHolder
            .getContext()
            .getAuthentication();

    String email = authentication.getName();

    User currentUser = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

   return pollRepository.findByCreatedBy(currentUser)
        .stream()
        .peek(this::updatePollStatus)
        .map(this::mapToResponse)
        .toList();
}

@Override
public List<PollResponse> getPollsByStatus(PollStatus status) {

    return pollRepository.findAll()
        .stream()
        .peek(this::updatePollStatus)
        .filter(p -> p.getStatus() == status)
        .map(this::mapToResponse)
        .toList();
}

@Override
public PollResultResponse getPollResults(Long pollId) {

    Poll poll = pollRepository.findById(pollId)
            .orElseThrow(() -> new RuntimeException("Poll not found"));

    long totalVotes = voteRepository.countByPoll(poll);

    List<OptionResult> results = poll.getOptions()
            .stream()
            .map(option -> {

                long votes = voteRepository.countByPollAndSelectedOption(
                        poll,
                        option
                );

                double percentage = totalVotes == 0
                        ? 0
                        : (votes * 100.0) / totalVotes;

                return OptionResult.builder()
                        .option(option)
                        .votes(votes)
                        .percentage(Math.round(percentage * 100.0) / 100.0)
                        .build();
            })
            .toList();

    return PollResultResponse.builder()
            .pollId(poll.getId())
            .title(poll.getTitle())
            .status(poll.getStatus())
            .totalVotes(totalVotes)
            .results(results)
            .build();
}
}