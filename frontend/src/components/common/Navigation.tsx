import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { 
  Home, 
  FileText, 
  Users, 
  MessageSquare, 
  Settings, 
  LogOut,
  BarChart3,
  AlertTriangle
} from 'lucide-react';

interface NavigationProps {
  onNavigate: (path: string) => void;
}

const Navigation: React.FC<NavigationProps> = ({ onNavigate }) => {
  const { role, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const getMenuItems = () => {
    switch (role) {
      case 'admin':
        return [
          { label: 'Dashboard', icon: Home, path: '/admin' },
          { label: 'Users', icon: Users, path: '/admin/users' },
          { label: 'Questions', icon: FileText, path: '/admin/questions' },
          { label: 'Papers', icon: FileText, path: '/admin/papers' },
          { label: 'Discussions', icon: MessageSquare, path: '/admin/discussions' },
          { label: 'Error Reports', icon: AlertTriangle, path: '/admin/errors' },
          { label: 'Analytics', icon: BarChart3, path: '/admin/analytics' },
          { label: 'Settings', icon: Settings, path: '/admin/settings' },
        ];
      case 'contributor':
        return [
          { label: 'Dashboard', icon: Home, path: '/contributor' },
          { label: 'My Questions', icon: FileText, path: '/contributor/questions' },
          { label: 'Submit Question', icon: FileText, path: '/contributor/submit' },
          { label: 'Discussions', icon: MessageSquare, path: '/contributor/discussions' },
          { label: 'Profile', icon: Users, path: '/contributor/profile' },
        ];
      case 'college_rep':
        return [
          { label: 'Dashboard', icon: Home, path: '/college-rep' },
          { label: 'Question Papers', icon: FileText, path: '/college-rep/papers' },
          { label: 'Downloads', icon: FileText, path: '/college-rep/downloads' },
          { label: 'Discussions', icon: MessageSquare, path: '/college-rep/discussions' },
          { label: 'Error Reports', icon: AlertTriangle, path: '/college-rep/reports' },
          { label: 'Profile', icon: Users, path: '/college-rep/profile' },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <nav className="bg-gray-800 min-h-screen w-64 p-4">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-white">Question Paper System</h1>
        <p className="text-gray-400 text-sm">Role: {role}</p>
      </div>
      
      <div className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.path}
              variant="ghost"
              className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700"
              onClick={() => onNavigate(item.path)}
            >
              <Icon className="w-4 h-4 mr-3" />
              {item.label}
            </Button>
          );
        })}
      </div>
      
      <div className="mt-auto pt-8">
        <Button
          variant="ghost"
          className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-3" />
          Logout
        </Button>
      </div>
    </nav>
  );
};

export default Navigation;


