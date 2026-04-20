import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import VoterDashboard from './pages/VoterDashboard';

const ProtectedRoute = ({ children, role }) => {
    const { user, loading } = React.useContext(AuthContext);

    if (loading) return <div className="container">Loading...</div>;

    if (!user) {
        return <Navigate to="/login" replace />;
    }
    
    // Convert 'admin' to 'ROLE_ADMIN' logically internally, our token uses ROLE_ADMIN
    const requiredRole = role === 'admin' ? 'ROLE_ADMIN' : 'ROLE_VOTER';

    if (user.role && user.role !== requiredRole && requiredRole !== 'any') {
        return <Navigate to="/login" replace />;
    }

    return children;
};

const Home = () => {
    const { user } = React.useContext(AuthContext);
    
    if (user) {
        return <Navigate to={user.role === 'ROLE_ADMIN' ? '/admin' : '/voter'} replace />;
    }

    return (
        <div className="container">
            <div className="hero">
                <h1>Welcome to <span>SecureVote</span></h1>
                <p>A transparent, blockchain-inspired online voting system ensuring every vote counts.</p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <a href="/register" className="btn-primary">Get Started</a>
                    <a href="/login" className="btn-secondary">Login</a>
                </div>
            </div>
        </div>
    );
};

const App = () => {
    return (
        <AuthProvider>
            <Router>
                <Navbar />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route 
                        path="/admin" 
                        element={
                            <ProtectedRoute role="admin">
                                <AdminDashboard />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/voter" 
                        element={
                            <ProtectedRoute role="voter">
                                <VoterDashboard />
                            </ProtectedRoute>
                        } 
                    />
                </Routes>
            </Router>
        </AuthProvider>
    );
};

export default App;
