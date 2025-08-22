import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import Home from './components/Home';
import './index.css';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already authenticated
    checkAuthStatus();
    
    // Check if we're returning from Google OAuth
    const urlParams = new URLSearchParams(window.location.search);
    if (window.location.pathname === '/home' || urlParams.get('oauth_redirect')) {
      handleOAuthRedirect();
    }
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('http://localhost:5050/user/me', {
        method: 'GET',
        credentials: 'include', // Important for sending session cookies
      });
      
      if (response.ok) {
        const userData = await response.json();
        handleLogin(userData);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthRedirect = () => {
    // Poll the backend to check if user is authenticated after OAuth redirect
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch('http://localhost:5050/user/me', {
          method: 'GET',
          credentials: 'include',
        });
        
        if (response.ok) {
          const userData = await response.json();
          handleLogin(userData);
          clearInterval(pollInterval);
          
          // Clean up URL
          window.history.replaceState({}, document.title, '/home');
        }
      } catch (error) {
        console.error('Error during OAuth polling:', error);
      }
    }, 1000);

    // Stop polling after 10 seconds
    setTimeout(() => clearInterval(pollInterval), 10000);
  };

  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    setCurrentPage('home');
  };

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:5050/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsAuthenticated(false);
      setUser(null);
      setCurrentPage('login');
    }
  };

  const navigateTo = (page) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="header">
        <div className="container">
          <nav className="nav">
            <div className="logo">OAuth2 App</div>
            <ul className="nav-links">
              {isAuthenticated ? (
                <li>
                  <button className="btn btn-logout" onClick={handleLogout}>
                    Logout
                  </button>
                </li>
              ) : (
                <>
                  <li>
                    <a 
                      href="#login" 
                      onClick={() => navigateTo('login')}
                      className={currentPage === 'login' ? 'active' : ''}
                    >
                      Login
                    </a>
                  </li>
                  <li>
                    <a 
                      href="#register" 
                      onClick={() => navigateTo('register')}
                      className={currentPage === 'register' ? 'active' : ''}
                    >
                      Register
                    </a>
                  </li>
                </>
              )}
            </ul>
          </nav>
        </div>
      </header>

      <main>
        {currentPage === 'login' && !isAuthenticated && (
          <Login onLogin={handleLogin} navigateTo={navigateTo} />
        )}
        {currentPage === 'register' && !isAuthenticated && (
          <Register onRegister={handleLogin} navigateTo={navigateTo} />
        )}
        {isAuthenticated && currentPage === 'home' && (
          <Home user={user} onLogout={handleLogout} />
        )}
      </main>
    </div>
  );
}

export default App;