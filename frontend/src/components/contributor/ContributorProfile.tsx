import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { 
  User, 
  Mail, 
  Building, 
  MapPin, 
  Phone, 
  Edit, 
  Save, 
  X,
  Shield,
  Calendar,
  Wallet,
  Award,
  FileText,
  CheckCircle
} from 'lucide-react';

interface ContributorProfileData {
  id: string;
  name: string;
  email: string;
  institution: string;
  location: string;
  phone: string;
  walletAddress: string;
  role: string;
  joinDate: string;
  isActive: boolean;
  totalQuestions: number;
  approvedQuestions: number;
  rejectionRate: number;
  lastActive: string;
  expertise: string[];
  achievements: string[];
}

const ContributorProfile: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState<ContributorProfileData>({
    id: '1',
    name: 'Dr. Michael Chen',
    email: 'michael.chen@university.edu',
    institution: 'State University',
    location: 'San Francisco, CA',
    phone: '+1 (555) 987-6543',
    walletAddress: '0x8ba1f109551bD432803012645Hac136c772c37e0',
    role: 'Contributor',
    joinDate: '2023-06-15',
    isActive: true,
    totalQuestions: 45,
    approvedQuestions: 38,
    rejectionRate: 15.6,
    lastActive: '2024-01-15',
    expertise: ['Mathematics', 'Physics', 'Computer Science'],
    achievements: ['Top Contributor 2023', 'Quality Excellence Award', '100+ Questions Milestone']
  });

  const [editForm, setEditForm] = useState({
    name: profileData.name,
    email: profileData.email,
    institution: profileData.institution,
    location: profileData.location,
    phone: profileData.phone
  });

  const handleEdit = () => {
    setIsEditing(true);
    setEditForm({
      name: profileData.name,
      email: profileData.email,
      institution: profileData.institution,
      location: profileData.location,
      phone: profileData.phone
    });
  };

  const handleSave = () => {
    setProfileData({
      ...profileData,
      ...editForm
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm({
      name: profileData.name,
      email: profileData.email,
      institution: profileData.institution,
      location: profileData.location,
      phone: profileData.phone
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatWalletAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="p-6 bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Profile</h1>
        <p className="text-gray-400">Manage your contributor profile and settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-2">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-white">Profile Information</CardTitle>
                  <CardDescription className="text-gray-400">Your personal and professional details</CardDescription>
                </div>
                {!isEditing ? (
                  <Button onClick={handleEdit} variant="outline">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                ) : (
                  <div className="flex space-x-2">
                    <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </Button>
                    <Button onClick={handleCancel} variant="outline">
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar and Basic Info */}
              <div className="flex items-center space-x-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src="/api/avatar" alt={profileData.name} />
                  <AvatarFallback className="bg-blue-600 text-white text-xl">
                    {profileData.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-2xl font-bold text-white">{profileData.name}</h2>
                  <p className="text-gray-400">{profileData.role}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge variant={profileData.isActive ? "default" : "secondary"}>
                      {profileData.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge variant="outline">Contributor</Badge>
                  </div>
                </div>
              </div>

              {/* Profile Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-gray-400 text-sm">Full Name</Label>
                  {isEditing ? (
                    <Input
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="mt-1 bg-gray-700 border-gray-600 text-white"
                    />
                  ) : (
                    <p className="text-white mt-1">{profileData.name}</p>
                  )}
                </div>

                <div>
                  <Label className="text-gray-400 text-sm">Email Address</Label>
                  {isEditing ? (
                    <Input
                      value={editForm.email}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      className="mt-1 bg-gray-700 border-gray-600 text-white"
                      type="email"
                    />
                  ) : (
                    <p className="text-white mt-1">{profileData.email}</p>
                  )}
                </div>

                <div>
                  <Label className="text-gray-400 text-sm">Institution</Label>
                  {isEditing ? (
                    <Input
                      value={editForm.institution}
                      onChange={(e) => setEditForm({ ...editForm, institution: e.target.value })}
                      className="mt-1 bg-gray-700 border-gray-600 text-white"
                    />
                  ) : (
                    <p className="text-white mt-1">{profileData.institution}</p>
                  )}
                </div>

                <div>
                  <Label className="text-gray-400 text-sm">Location</Label>
                  {isEditing ? (
                    <Input
                      value={editForm.location}
                      onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                      className="mt-1 bg-gray-700 border-gray-600 text-white"
                    />
                  ) : (
                    <p className="text-white mt-1">{profileData.location}</p>
                  )}
                </div>

                <div>
                  <Label className="text-gray-400 text-sm">Phone Number</Label>
                  {isEditing ? (
                    <Input
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="mt-1 bg-gray-700 border-gray-600 text-white"
                      type="tel"
                    />
                  ) : (
                    <p className="text-white mt-1">{profileData.phone}</p>
                  )}
                </div>

                <div>
                  <Label className="text-gray-400 text-sm">Wallet Address</Label>
                  <p className="text-white mt-1 font-mono text-sm">
                    {formatWalletAddress(profileData.walletAddress)}
                  </p>
                </div>
              </div>

              {/* Expertise */}
              <div>
                <Label className="text-gray-400 text-sm">Areas of Expertise</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {profileData.expertise.map((area, index) => (
                    <Badge key={index} variant="secondary">
                      {area}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-gray-700">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400">{profileData.totalQuestions}</div>
                  <div className="text-sm text-gray-400">Total Questions</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">{profileData.approvedQuestions}</div>
                  <div className="text-sm text-gray-400">Approved</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-400">{profileData.rejectionRate}%</div>
                  <div className="text-sm text-gray-400">Rejection Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400">
                    {formatDate(profileData.joinDate)}
                  </div>
                  <div className="text-sm text-gray-400">Member Since</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Account Status */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Account Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Status</span>
                <Badge variant={profileData.isActive ? "default" : "secondary"}>
                  {profileData.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Last Active</span>
                <span className="text-white text-sm">{formatDate(profileData.lastActive)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Role</span>
                <span className="text-white text-sm">{profileData.role}</span>
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Award className="h-5 w-5 mr-2" />
                Achievements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {profileData.achievements.map((achievement, index) => (
                <div key={index} className="flex items-center space-x-2 p-2 rounded-lg bg-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <span className="text-sm text-white">{achievement}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <FileText className="h-4 w-4 mr-2" />
                Submit Question
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <User className="h-4 w-4 mr-2" />
                Change Password
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Mail className="h-4 w-4 mr-2" />
                Update Email
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Wallet className="h-4 w-4 mr-2" />
                Connect Wallet
              </Button>
            </CardContent>
          </Card>

          {/* Contact Support */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Need Help?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400 text-sm mb-3">
                If you need assistance with your account or have questions about contributing, our support team is here to help.
              </p>
              <Button variant="outline" className="w-full">
                Contact Support
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ContributorProfile;


