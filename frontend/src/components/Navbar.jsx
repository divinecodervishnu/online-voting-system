import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Vote, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-logo">
                    <Vote className="icon-title" />
                    SecureVote
                </Link>
                <div className="navbar-links">
                    {user ? (
                        <>
                            <div className="navbar-user">
                                <User size={18} />
                                <span>{user.username} ({user.role === 'ROLE_ADMIN' ? 'Admin' : 'Voter'})</span>
                            </div>
                            {user.role === 'ROLE_ADMIN' ? (
                                <Link to="/admin" className="nav-link">Dashboard</Link>
                            ) : (
                                <Link to="/voter" className="nav-link">Elections</Link>
                            )}
                            <button onClick={handleLogout} className="btn-logout">
                                <LogOut size={18} /> Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="btn-primary-small">Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
