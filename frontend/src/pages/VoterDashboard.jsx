import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Vote, CheckCircle2, BarChart3 } from 'lucide-react';

const VoterDashboard = () => {
    const [elections, setElections] = useState([]);
    const [selectedElection, setSelectedElection] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);
    const [viewingResults, setViewingResults] = useState(null);
    const [results, setResults] = useState([]);

    useEffect(() => {
        fetchElections();
    }, []);

    const fetchElections = async () => {
        try {
            const res = await api.get('/voter/elections');
            setElections(res.data);
        } catch (err) {
            console.error("Failed to fetch elections", err);
        }
    };

    const handleSelectElection = async (election) => {
        setSelectedElection(election);
        setViewingResults(null);
        setMessage(null);
        setError(null);
        try {
            const res = await api.get(`/voter/elections/${election.id}/candidates`);
            setCandidates(res.data);
        } catch (err) {
            setError("Failed to load candidates");
        }
    };

    const handleVote = async (candidateId) => {
        setMessage(null);
        setError(null);
        try {
            const res = await api.post(`/voter/elections/${selectedElection.id}/vote`, { candidateId });
            setMessage(res.data.message);
            // After successful vote, user state should reflect they voted locally or just prompt to check results
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit vote');
        }
    };

    const handleViewResults = async (electionId, electionTitle) => {
        try {
            const res = await api.get(`/voter/elections/${electionId}/results`);
            const sortedResults = res.data.sort((a, b) => b.votes - a.votes);
            setResults(sortedResults);
            setViewingResults(electionTitle);
        } catch (err) {
            console.error("Failed to fetch results", err);
        }
    };

    return (
        <div className="container dashboard">
            <h1 className="page-title">Voter Dashboard</h1>
            
            <div className="voter-grid">
                <div className="card glassmorphism list-card">
                    <h2>Active Elections</h2>
                    {elections.length === 0 ? <p className="text-muted">No active elections.</p> : (
                        <ul className="election-list">
                            {elections.map(election => (
                                <li key={election.id} className="election-item">
                                    <div>
                                        <h3>{election.title}</h3>
                                        <p>{election.description}</p>
                                    </div>
                                    <div className="action-buttons">
                                        <button className="btn-primary-small" onClick={() => handleSelectElection(election)}>
                                            <Vote size={16}/> Load ballot
                                        </button>
                                        <button className="btn-outline" onClick={() => handleViewResults(election.id, election.title)}>
                                            <BarChart3 size={16} /> Results
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="card glassmorphism list-card">
                    <h2>Ballot Paper</h2>
                    {!selectedElection ? (
                        <div className="empty-state">
                            <Vote size={48} className="text-muted" />
                            <p>Select an election to view candidates</p>
                        </div>
                    ) : (
                        <>
                            <h3>{selectedElection.title}</h3>
                            {message && <div className="alert-success"><CheckCircle2 size={16}/> {message}</div>}
                            {error && <div className="alert-error">{error}</div>}
                            <div className="candidate-list">
                                {candidates.length === 0 && <p className="text-muted">No candidates in this election.</p>}
                                {candidates.map(candidate => (
                                    <div key={candidate.id} className="candidate-card">
                                        <div className="candidate-info">
                                            <h4>{candidate.name}</h4>
                                            <span className="badge">{candidate.party}</span>
                                        </div>
                                        <button 
                                            className="btn-vote" 
                                            onClick={() => handleVote(candidate.id)}
                                            disabled={!!message}
                                        >
                                            Vote
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {viewingResults && (
                <div className="modal-overlay">
                    <div className="modal glassmorphism">
                        <h2>Results: {viewingResults}</h2>
                        <ul className="results-list">
                            {results.map((r, index) => (
                                <li key={r.candidateId} className={`result-item ${index === 0 && r.votes > 0 ? 'winner' : ''}`}>
                                    <div className="result-info">
                                        <span className="result-name">{r.name}</span>
                                        <span className="result-party badge">{r.party}</span>
                                    </div>
                                    <div className="result-votes">
                                        <strong>{r.votes}</strong> votes
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <button className="btn-secondary close-modal" onClick={() => setViewingResults(null)}>Close</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VoterDashboard;
