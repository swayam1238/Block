import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LandingPage from './components/LandingPage';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ContributorDashboard from './components/dashboards/ContributorDashboard';
import AdminDashboard from './components/dashboards/AdminDashboard';
import CollegeRepDashboard from './components/dashboards/CollegeRepDashboard';
import AddQuestion from './components/contributor/AddQuestion';
import ProtectedRoute from './components/auth/ProtectedRoute';
import LoadingSpinner from './components/common/LoadingSpinner';

const AppRoutes: React.FC = () => {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={!isAuthenticated ? <LandingPage /> : <Navigate to={role === 'college_rep' ? '/college-rep' : `/${role}`} replace />} />
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to={role === 'college_rep' ? '/college-rep' : `/${role}`} replace />} />
      <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to={role === 'college_rep' ? '/college-rep' : `/${role}`} replace />} />
      
      {/* Protected Routes */}
      <Route
        path="/contributor"
        element={
          <ProtectedRoute allowedRoles={['contributor']}>
            <ContributorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contributor/add"
        element={
          <ProtectedRoute allowedRoles={['contributor']}>
            <AddQuestion />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/college-rep/*"
        element={
          <ProtectedRoute allowedRoles={['college_rep']}>
            <CollegeRepDashboard />
          </ProtectedRoute>
        }
      />
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-secondary-900 text-secondary-100">
          <AppRoutes />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
