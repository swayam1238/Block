import React from 'react';
import UserProfile from './UserProfile';

const ContributorProfile: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <h1 className="text-3xl font-bold text-white">My Profile</h1>
      </div>
      
      <UserProfile />
    </div>
  );
};

export default ContributorProfile;


