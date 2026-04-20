import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { PlusCircle, Users, BarChart3 } from 'lucide-react';

const AdminDashboard = () => {
    const [elections, setElections] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [candidateName, setCandidateName] = useState('');
    const [candidateParty, setCandidateParty] = useState('');
    const [selectedElection, setSelectedElection] = useState('');
    
    // Results
    const [results, setResults] = useState([]);
    const [viewingResults, setViewingResults] = useState(null);

    useEffect(() => {
        fetchElections();
    }, []);

    const fetchElections = async () => {
        try {
            const res = await api.get('/admin/elections');
            setElections(res.data);
        } catch (err) {
            console.error("Failed to fetch elections", err);
        }
    };

    const handleCreateElection = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/elections', { title, description });
            setTitle('');
            setDescription('');
            fetchElections();
        } catch (err) {
            alert('Failed to create election');
        }
    };

    const handleAddCandidate = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/admin/elections/${selectedElection}/candidates`, { name: candidateName, party: candidateParty });
            setCandidateName('');
            setCandidateParty('');
            alert('Candidate added successfully!');
        } catch (err) {
            alert('Failed to add candidate');
        }
    };

    const handleViewResults = async (electionId, electionTitle) => {
        try {
            const res = await api.get(`/voter/elections/${electionId}/results`);
            // Sorting by votes descending
            const sortedResults = res.data.sort((a, b) => b.votes - a.votes);
            setResults(sortedResults);
            setViewingResults(electionTitle);
        } catch (err) {
            console.error("Failed to fetch results", err);
        }
    };

    return (
        <div className="container dashboard">
            <h1 className="page-title">Admin Dashboard</h1>
            
            <div className="admin-grid">
                <div className="card glassmorphism admin-card">
                    <h2><PlusCircle size={20}/> Create Election</h2>
                    <form onSubmit={handleCreateElection}>
                        <div className="form-group">
                            <label>Election Title</label>
                            <input type="text" value={title} onChange={e => setTitle(e.target.value)} required placeholder="e.g. 2026 Presidential Election"/>
                        </div>
                        <div className="form-group">
                            <label>Description (Optional)</label>
                            <textarea value={description} onChange={e => setDescription(e.target.value)} rows="3" placeholder="Additional details"></textarea>
                        </div>
                        <button type="submit" className="btn-primary">Create</button>
                    </form>
                </div>

                <div className="card glassmorphism admin-card">
                    <h2><Users size={20}/> Add Candidate</h2>
                    <form onSubmit={handleAddCandidate}>
                        <div className="form-group">
                            <label>Select Election</label>
                            <select value={selectedElection} onChange={e => setSelectedElection(e.target.value)} required className="select-input">
                                <option value="" disabled>Choose an election</option>
                                {elections.map(el => (
                                    <option key={el.id} value={el.id}>{el.title}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Candidate Name</label>
                            <input type="text" value={candidateName} onChange={e => setCandidateName(e.target.value)} required placeholder="Enter name"/>
                        </div>
                        <div className="form-group">
                            <label>Party / Affiliation</label>
                            <input type="text" value={candidateParty} onChange={e => setCandidateParty(e.target.value)} required placeholder="Enter party name"/>
                        </div>
                        <button type="submit" className="btn-secondary">Add Candidate</button>
                    </form>
                </div>
            </div>

            <div className="card glassmorphism list-card mt-4">
                <h2>Active Elections & Results</h2>
                {elections.length === 0 ? <p className="text-muted">No elections found.</p> : (
                    <ul className="election-list">
                        {elections.map(election => (
                            <li key={election.id} className="election-item">
                                <div>
                                    <h3>{election.title}</h3>
                                    <p>{election.description}</p>
                                </div>
                                <button className="btn-outline" onClick={() => handleViewResults(election.id, election.title)}>
                                    <BarChart3 size={16}/> View Results
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {viewingResults && (
                <div className="modal-overlay">
                    <div className="modal glassmorphism">
                        <h2>Results: {viewingResults}</h2>
                        {results.length === 0 && <p className="text-muted">No candidates/votes yet.</p>}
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

export default AdminDashboard;
