import React, { useEffect, useState } from 'react';

const Home = ({ user, onLogout }) => {
  const [userDetails, setUserDetails] = useState(user);

  useEffect(() => {
    // If user details aren't passed, try to fetch them
    if (!userDetails) {
      fetchUserDetails();
    }
  }, []);

  const fetchUserDetails = async () => {
    try {
      const response = await fetch('http://localhost:5050/user/me', {
        method: 'GET',
        credentials: 'include',
      });
      
      if (response.ok) {
        const userData = await response.json();
        setUserDetails(userData);
      }
    } catch (error) {
      console.error('Error fetching user details:', error);
    }
  };

  return (
    <div className="home-container">
      <div className="container">
        <div className="welcome-section">
          <h1>Welcome to Your Dashboard, {userDetails?.username || userDetails?.name || 'User'}!</h1>
          <p>You have successfully logged in to your account. Here you can manage your profile and settings.</p>
        </div>
        
        <div className="user-info">
          <h2>Your Profile Information</h2>
          <div className="user-details">
            <div className="user-detail">
              <h3>Username</h3>
              <p>{userDetails?.username || userDetails?.name || 'N/A'}</p>
            </div>
            <div className="user-detail">
              <h3>Email</h3>
              <p>{userDetails?.email || 'N/A'}</p>
            </div>
            <div className="user-detail">
              <h3>Authentication Method</h3>
              <p>{userDetails?.authProvider || 'Local'}</p>
            </div>
            <div className="user-detail">
              <h3>Account Status</h3>
              <p>Active</p>
            </div>
          </div>
        </div>
        
        <div style={{ textAlign: 'center' }}>
          <button className="btn btn-logout" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;