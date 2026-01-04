import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { UserRole } from '../../types';
import { authService } from '../../services/authService';

const Login: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: UserRole.CONTRIBUTOR
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSigning, setIsSigning] = useState(false);

  const { login, connectWallet, walletAddress } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress) {
      setError('Please connect your wallet first');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      console.log('Starting login process...');

      // Step 1: Authenticate with blockchain (this will trigger MetaMask signature popup)
      setIsSigning(true);
      console.log('Requesting signature from MetaMask...');

      await login(walletAddress, formData.role);

      console.log('Login successful, redirecting...');

      // Step 2: Redirect based on role
      const rolePath = formData.role === UserRole.COLLEGE_REP ? 'college-rep' : formData.role;
      navigate(`/${rolePath}`);
    } catch (error) {
      console.error('Login error:', error);
      setError(error instanceof Error ? error.message : 'Login failed');
    } finally {
      setIsLoading(false);
      setIsSigning(false);
    }
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-900 via-secondary-800 to-secondary-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-secondary-800 border-secondary-700">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-white">🔐 Login</CardTitle>
          <CardDescription className="text-secondary-300">
            Access your account to continue
          </CardDescription>
        </CardHeader>

        <div className="space-y-6">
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
                className="bg-secondary-700 border-secondary-600 text-white"
                placeholder="Enter your email"
              />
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
                className="bg-secondary-700 border-secondary-600 text-white"
                placeholder="Enter your password"
              />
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
              {isLoading ? (
                isSigning ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Signing with MetaMask...
                  </>
                ) : (
                  'Logging in...'
                )
              ) : (
                'Login'
              )}
            </Button>


          </form>

          {/* Register Link */}
          <div className="text-center text-secondary-300">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 underline">
              Register here
            </Link>
          </div>

          {/* Back to Landing */}
          <div className="text-center">
            <Link to="/" className="text-secondary-400 hover:text-secondary-300 text-sm">
              ← Back to Home
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Login;
