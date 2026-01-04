import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { UserRole } from '../../types';
import { authService } from '../../services/authService';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    college: '',
    role: UserRole.CONTRIBUTOR
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [showTransactionDetails, setShowTransactionDetails] = useState(false);
  const [transactionDetails, setTransactionDetails] = useState<any>(null);
  
  const { connectWallet, walletAddress, register } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear validation error when user types
    if (validationErrors[e.target.name]) {
      setValidationErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleRoleChange = (value: string) => {
    setFormData({
      ...formData,
      role: value as UserRole
    });
  };

  const handleWalletConnect = async () => {
    try {
      setError(null);
      await connectWallet();
    } catch (error) {
      setError('Failed to connect wallet');
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.college.trim()) {
      errors.college = 'College/Institution is required';
    }

    if (!walletAddress) {
      errors.wallet = 'Please connect your wallet first';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      if (!walletAddress) {
        throw new Error('Wallet not connected');
      }

      // Step 1: Get transaction details for user confirmation
      console.log('Getting transaction details...');
      
      const details = await authService.getTransactionDetails(
        formData.name,
        formData.email,
        formData.college,
        formData.role
      );

      console.log('Transaction details:', details);
      
      // Show transaction details to user
      setTransactionDetails(details);
      setShowTransactionDetails(true);
      setIsLoading(false);
      
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to get transaction details');
      setIsLoading(false);
    }
  };

  const handleConfirmTransaction = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Step 2: Execute the actual registration
      await register({
        walletAddress: walletAddress!,
        role: formData.role,
        name: formData.name,
        email: formData.email,
        college: formData.college,
        isActive: true
      });
      
      // Show success message and redirect to login
      alert('Registration successful! Please login with your credentials.');
      navigate('/login');
      
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Registration failed');
    } finally {
      setIsLoading(false);
      setShowTransactionDetails(false);
    }
  };

  const getRoleDescription = (role: UserRole) => {
    switch (role) {
      case UserRole.CONTRIBUTOR:
        return 'Submit questions, participate in discussions, and earn rewards';
      case UserRole.ADMIN:
        return 'Manage users, approve content, and oversee system operations';
      case UserRole.COLLEGE_REP:
        return 'Access question papers, manage institutional content, and report issues';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-900 via-secondary-800 to-secondary-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-secondary-800 border-secondary-700">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-white">📝 Register</CardTitle>
          <CardDescription className="text-secondary-300">
            Create your account to get started
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Wallet Connection */}
          <div className="space-y-2">
            <Label htmlFor="wallet" className="text-white">Wallet Address</Label>
            <div className="flex space-x-2">
              <Input
                id="wallet"
                value={walletAddress || 'Not connected'}
                readOnly
                className="bg-secondary-700 text-secondary-300"
              />
              <Button
                type="button"
                onClick={handleWalletConnect}
                variant="outline"
                className="border-primary-400 text-primary-400 hover:bg-primary-400 hover:text-white"
              >
                {walletAddress ? 'Connected' : 'Connect'}
              </Button>
            </div>
            {validationErrors.wallet && (
              <p className="text-red-400 text-sm">{validationErrors.wallet}</p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div className="space-y-2">
              <Label htmlFor="role" className="text-white">Role</Label>
              <Select value={formData.role} onValueChange={handleRoleChange}>
                <SelectTrigger className="bg-secondary-700 border-secondary-600">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent className="bg-secondary-700 border-secondary-600">
                  <SelectItem value={UserRole.CONTRIBUTOR}>👨‍💻 Contributor</SelectItem>
                  <SelectItem value={UserRole.ADMIN}>👑 Admin</SelectItem>
                  <SelectItem value={UserRole.COLLEGE_REP}>🏫 College Representative</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-secondary-400 text-sm">{getRoleDescription(formData.role)}</p>
            </div>

            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-white">Full Name</Label>
              <Input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                required
                className={`bg-secondary-700 border-secondary-600 text-white ${
                  validationErrors.name ? 'border-red-500' : ''
                }`}
                placeholder="Enter your full name"
              />
              {validationErrors.name && (
                <p className="text-red-400 text-sm">{validationErrors.name}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className={`bg-secondary-700 border-secondary-600 text-white ${
                  validationErrors.email ? 'border-red-500' : ''
                }`}
                placeholder="Enter your email address"
              />
              {validationErrors.email && (
                <p className="text-red-400 text-sm">{validationErrors.email}</p>
              )}
            </div>

            {/* College/Institution */}
            <div className="space-y-2">
              <Label htmlFor="college" className="text-white">College/Institution</Label>
              <Input
                id="college"
                name="college"
                type="text"
                value={formData.college}
                onChange={handleInputChange}
                required
                className={`bg-secondary-700 border-secondary-600 text-white ${
                  validationErrors.college ? 'border-red-500' : ''
                }`}
                placeholder="Enter your college or institution name"
              />
              {validationErrors.college && (
                <p className="text-red-400 text-sm">{validationErrors.college}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                className={`bg-secondary-700 border-secondary-600 text-white ${
                  validationErrors.password ? 'border-red-500' : ''
                }`}
                placeholder="Create a password (min 6 characters)"
              />
              {validationErrors.password && (
                <p className="text-red-400 text-sm">{validationErrors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-white">Confirm Password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                className={`bg-secondary-700 border-secondary-600 text-white ${
                  validationErrors.confirmPassword ? 'border-red-500' : ''
                }`}
                placeholder="Confirm your password"
              />
              {validationErrors.confirmPassword && (
                <p className="text-red-400 text-sm">{validationErrors.confirmPassword}</p>
              )}
            </div>

            {/* Error Display */}
            {error && (
              <div className="text-red-400 text-sm text-center bg-red-900/20 p-2 rounded">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={!walletAddress || isLoading}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          {/* Login Link */}
          <div className="text-center text-secondary-300">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 underline">
              Login here
            </Link>
          </div>

          {/* Back to Landing */}
          <div className="text-center">
            <Link to="/" className="text-secondary-400 hover:text-secondary-300 text-sm">
              ← Back to Home
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Details Confirmation Modal */}
      {showTransactionDetails && transactionDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md bg-secondary-800 border-secondary-700">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-white">Confirm Transaction</CardTitle>
              <CardDescription className="text-secondary-300">
                Review transaction details before confirming
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-secondary-300">Gas Estimate:</span>
                  <span className="text-white font-mono">{transactionDetails.gasEstimate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary-300">Gas Price:</span>
                  <span className="text-white font-mono">{transactionDetails.gasPrice} gwei</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary-300">Estimated Cost:</span>
                  <span className="text-white font-mono">{transactionDetails.estimatedCost} ETH</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary-300">Role:</span>
                  <span className="text-white capitalize">{formData.role.toLowerCase().replace('_', ' ')}</span>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <Button
                  onClick={() => setShowTransactionDetails(false)}
                  variant="outline"
                  className="flex-1 border-secondary-600 text-secondary-300 hover:bg-secondary-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmTransaction}
                  disabled={isLoading}
                  className="flex-1 bg-primary-600 hover:bg-primary-700 text-white"
                >
                  {isLoading ? 'Confirming...' : 'Confirm & Register'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Register;
