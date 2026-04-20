package com.voting.backend.controller;

import com.voting.backend.models.Candidate;
import com.voting.backend.models.Election;
import com.voting.backend.models.User;
import com.voting.backend.models.Vote;
import com.voting.backend.repository.CandidateRepository;
import com.voting.backend.repository.ElectionRepository;
import com.voting.backend.repository.UserRepository;
import com.voting.backend.repository.VoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import com.voting.backend.security.services.UserDetailsImpl;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/voter")
@PreAuthorize("hasRole('VOTER') or hasRole('ADMIN')")
public class VoterController {

    @Autowired
    ElectionRepository electionRepository;

    @Autowired
    CandidateRepository candidateRepository;

    @Autowired
    VoteRepository voteRepository;

    @Autowired
    UserRepository userRepository;

    @GetMapping("/elections")
    public ResponseEntity<?> getElections() {
        return ResponseEntity.ok(electionRepository.findAll());
    }

    @GetMapping("/elections/{electionId}/candidates")
    public ResponseEntity<?> getCandidates(@PathVariable Long electionId) {
        return ResponseEntity.ok(candidateRepository.findByElectionId(electionId));
    }

    @PostMapping("/elections/{electionId}/vote")
    public ResponseEntity<?> castVote(@PathVariable Long electionId, @RequestBody Map<String, Long> payload) {
        Long candidateId = payload.get("candidateId");

        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElse(null);
        Election election = electionRepository.findById(electionId).orElse(null);
        Candidate candidate = candidateRepository.findById(candidateId).orElse(null);

        if (user == null || election == null || candidate == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid request data"));
        }

        if (voteRepository.existsByUserIdAndElectionId(user.getId(), electionId)) {
            return ResponseEntity.badRequest().body(Map.of("message", "You have already voted in this election."));
        }

        Vote vote = new Vote();
        vote.setUser(user);
        vote.setElection(election);
        vote.setCandidate(candidate);

        voteRepository.save(vote);

        return ResponseEntity.ok(Map.of("message", "Vote cast successfully!"));
    }

    @GetMapping("/elections/{electionId}/results")
    public ResponseEntity<?> getResults(@PathVariable Long electionId) {
        List<Candidate> candidates = candidateRepository.findByElectionId(electionId);
        List<Map<String, Object>> results = new ArrayList<>();

        for (Candidate c : candidates) {
            long votesCount = voteRepository.countByCandidateId(c.getId());
            Map<String, Object> candidateMap = new HashMap<>();
            candidateMap.put("candidateId", c.getId());
            candidateMap.put("name", c.getName());
            candidateMap.put("party", c.getParty());
            candidateMap.put("votes", votesCount);
            results.add(candidateMap);
        }

        return ResponseEntity.ok(results);
    }
}
