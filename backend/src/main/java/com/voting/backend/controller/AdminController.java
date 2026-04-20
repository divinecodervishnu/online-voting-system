package com.voting.backend.controller;

import com.voting.backend.models.Candidate;
import com.voting.backend.models.Election;
import com.voting.backend.repository.CandidateRepository;
import com.voting.backend.repository.ElectionRepository;
import com.voting.backend.repository.VoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    ElectionRepository electionRepository;

    @Autowired
    CandidateRepository candidateRepository;

    @Autowired
    VoteRepository voteRepository;

    @PostMapping("/elections")
    public ResponseEntity<?> createElection(@RequestBody Election election) {
        Election saved = electionRepository.save(election);
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/elections/{electionId}/candidates")
    public ResponseEntity<?> addCandidate(@PathVariable Long electionId, @RequestBody Candidate candidate) {
        Election election = electionRepository.findById(electionId).orElse(null);
        if (election == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Election not found"));
        }
        candidate.setElection(election);
        Candidate saved = candidateRepository.save(candidate);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/elections")
    public ResponseEntity<?> getElections() {
        return ResponseEntity.ok(electionRepository.findAll());
    }

    @GetMapping("/elections/{electionId}/candidates")
    public ResponseEntity<?> getCandidates(@PathVariable Long electionId) {
        return ResponseEntity.ok(candidateRepository.findByElectionId(electionId));
    }
}
