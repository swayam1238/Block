import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  User, 
  Mail, 
  Building, 
  Wallet, 
  Edit, 
  Save, 
  X,
  Shield,
  Calendar,
  CheckCircle
} from 'lucide-react';

const UserProfile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    college: user?.college || ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      await updateUser(formData);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      college: user?.college || ''
    });
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  const getRoleDisplay = (role: string) => {
    switch (role) {
      case 'admin':
        return { label: 'Administrator', color: 'bg-red-600', icon: Shield };
      case 'contributor':
        return { label: 'Question Contributor', color: 'bg-blue-600', icon: User };
      case 'college_rep':
        return { label: 'College Representative', color: 'bg-green-600', icon: Building };
      default:
        return { label: 'User', color: 'bg-gray-600', icon: User };
    }
  };

  const roleInfo = getRoleDisplay(user?.role || '');

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-3">
          <User className="w-8 h-8 text-blue-500" />
          <div>
            <h1 className="text-3xl font-bold text-white">User Profile</h1>
            <p className="text-gray-400">Manage your account information and settings</p>
          </div>
        </div>

        {/* Profile Overview Card */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Profile Overview</CardTitle>
            <CardDescription className="text-gray-400">
              Your account information and role details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Avatar and Basic Info */}
            <div className="flex items-center space-x-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src="" alt={user.name} />
                <AvatarFallback className="bg-blue-600 text-white text-2xl">
                  <User className="w-12 h-12" />
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-3">
                <div className="flex items-center space-x-3">
                  <h2 className="text-2xl font-bold text-white">{user.name}</h2>
                  <span className={`px-3 py-1 rounded-full text-sm text-white ${roleInfo.color}`}>
                    {roleInfo.label}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2 text-gray-400">
                  <Mail className="w-4 h-4" />
                  <span>{user.email}</span>
                </div>
                
                {user.college && (
                  <div className="flex items-center space-x-2 text-gray-400">
                    <Building className="w-4 h-4" />
                    <span>{user.college}</span>
                  </div>
                )}
              </div>

              <Button
                onClick={() => setIsEditing(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </div>

            {/* Account Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-700">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Account Details</h3>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Wallet className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-400">Wallet Address</p>
                      <p className="text-white font-mono text-sm">
                        {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-400">Member Since</p>
                      <p className="text-white">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-400">Status</p>
                      <p className="text-white">
                        {user.isActive ? 'Active' : 'Inactive'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Role Information</h3>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${roleInfo.color}`}></div>
                    <span className="text-white">{roleInfo.label}</span>
                  </div>
                  
                  <div className="text-sm text-gray-400">
                    {roleInfo.label === 'Administrator' && 
                      'Full system access including user management, question approval, and system settings.'
                    }
                    {roleInfo.label === 'Question Contributor' && 
                      'Submit questions for review, participate in discussions, and track submission status.'
                    }
                    {roleInfo.label === 'College Representative' && 
                      'Access assigned question papers, download materials, and report errors.'
                    }
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Profile Form */}
        {isEditing && (
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Edit Profile</CardTitle>
              <CardDescription className="text-gray-400">
                Update your personal information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-white">Full Name</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="bg-gray-700 border-gray-600 text-white"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-white">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="bg-gray-700 border-gray-600 text-white"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="college" className="text-white">Institution/College</Label>
                <Input
                  id="college"
                  name="college"
                  value={formData.college}
                  onChange={handleInputChange}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Enter your institution name"
                />
              </div>

              {/* Error and Success Messages */}
              {error && (
                <Alert className="bg-red-900/20 border-red-700 text-red-400">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="bg-green-900/20 border-green-700 text-green-400">
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {isSaving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
                
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Blockchain Information */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Blockchain Information</CardTitle>
            <CardDescription className="text-gray-400">
              Your on-chain data and transaction history
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-700 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-400 mb-2">Wallet Address</h4>
                  <p className="text-white font-mono text-sm break-all">
                    {user.walletAddress}
                  </p>
                </div>
                
                <div className="p-4 bg-gray-700 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-400 mb-2">Account Type</h4>
                  <p className="text-white">Smart Contract Account</p>
                </div>
              </div>
              
              <div className="text-sm text-gray-400">
                <p>Your profile information is stored on the blockchain for security and transparency.</p>
                <p>All changes are recorded as transactions and cannot be altered retroactively.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserProfile;


