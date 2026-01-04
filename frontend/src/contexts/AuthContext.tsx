import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AuthState, User, UserRole } from '../types';
import { authService } from '../services/authService';
import { blockchainAuthService } from '../services/blockchainAuthService';

interface AuthContextType extends AuthState {
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  login: (walletAddress: string, role: UserRole) => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  updateRole: (role: UserRole) => void;
  register: (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  walletAddress: null,
  role: null,
  loading: false,
  isConnecting: false,
  error: null,
};

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_CONNECTING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_WALLET_ADDRESS'; payload: string | null }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_ROLE'; payload: UserRole | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'UPDATE_USER'; payload: Partial<User> }
  | { type: 'LOGOUT' };

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_CONNECTING':
      return { ...state, isConnecting: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_WALLET_ADDRESS':
      return { ...state, walletAddress: action.payload };
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_ROLE':
      return { ...state, role: action.payload };
    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload };
    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
      };
    case 'LOGOUT':
      return {
        ...initialState,
        loading: false,
      };
    default:
      return state;
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const connectWallet = async () => {
    try {
      dispatch({ type: 'SET_CONNECTING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      // Use the authService to connect wallet and check network
      const walletAddress = await authService.connectWallet();
      dispatch({ type: 'SET_WALLET_ADDRESS', payload: walletAddress });

      // Check if we're on the correct network
      const isCorrectNetwork = await authService.checkNetwork();
      if (!isCorrectNetwork) {
        try {
          await authService.switchToCorrectNetwork();
        } catch (networkError) {
          throw new Error('Please switch to localhost network (Chain ID: 1337) in MetaMask');
        }
      }

      // Don't automatically authenticate - just connect wallet
      // User needs to explicitly login or register

    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to connect wallet' });
    } finally {
      dispatch({ type: 'SET_CONNECTING', payload: false });
    }
  };

  const disconnectWallet = () => {
    dispatch({ type: 'LOGOUT' });
  };

  const login = async (walletAddress: string, role: UserRole) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      // Authenticate user from blockchain
      const user = await authService.authenticateUser(walletAddress);
      
      // Check if the authenticated role matches the selected role
      if (user.role !== role) {
        throw new Error(`You are registered as a ${user.role.toLowerCase()}, not a ${role.toLowerCase()}. Please select the correct role.`);
      }

      // Authenticate with backend using blockchain signature
      if (!blockchainAuthService.isAuthenticated()) {
        console.log('Authenticating with backend API...');
        
        // Generate a nonce for backend authentication
        const nonce = `Backend auth for ${walletAddress} at ${Date.now()}`;
        
        // Get signature from user for backend authentication
        const signer = authService.getSigner();
        if (!signer) {
          throw new Error('No signer available for backend authentication');
        }
        const signature = await signer.signMessage(nonce);
        
        if (!signature) {
          throw new Error('Failed to get signature for backend authentication');
        }
        
        // Authenticate with backend
        const authResult = await blockchainAuthService.authenticateWithWallet(
          walletAddress, 
          signature, 
          nonce
        );
        
        if (!authResult.success) {
          throw new Error(`Backend authentication failed: ${authResult.error}`);
        }
        
        console.log('Backend authentication successful');
      }

      dispatch({ type: 'SET_USER', payload: user });
      dispatch({ type: 'SET_ROLE', payload: user.role });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      dispatch({ type: 'SET_WALLET_ADDRESS', payload: user.walletAddress });

    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Login failed' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = () => {
    blockchainAuthService.logout();
    dispatch({ type: 'LOGOUT' });
  };

  const updateUser = (updates: Partial<User>) => {
    dispatch({ type: 'UPDATE_USER', payload: updates });
  };

  const updateRole = (newRole: UserRole) => {
    dispatch({ type: 'SET_ROLE', payload: newRole });
    if (state.user) {
      dispatch({ type: 'UPDATE_USER', payload: { ...state.user, role: newRole } });
    }
  };

  const register = async (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      // Call blockchain contract to register user
      const txHash = await authService.registerUser(
        userData.walletAddress,
        userData.name,
        userData.email,
        userData.college || '',
        userData.role
      );

      // Create user object with blockchain data
      const newUser: User = {
        ...userData,
        id: userData.walletAddress, // Use wallet address as ID
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Authenticate with backend after successful registration
      console.log('Authenticating with backend API after registration...');
      
      // Generate a nonce for backend authentication
      const nonce = `Backend auth for ${userData.walletAddress} at ${Date.now()}`;
      
      // Get signature from user for backend authentication
      const signer = authService.getSigner();
      if (!signer) {
        throw new Error('No signer available for backend authentication');
      }
      const signature = await signer.signMessage(nonce);
      
      if (!signature) {
        throw new Error('Failed to get signature for backend authentication');
      }
      
      // Authenticate with backend
      const authResult = await blockchainAuthService.authenticateWithWallet(
        userData.walletAddress, 
        signature, 
        nonce
      );
      
      if (!authResult.success) {
        throw new Error(`Backend authentication failed: ${authResult.error}`);
      }
      
      console.log('Backend authentication successful after registration');

      dispatch({ type: 'SET_USER', payload: newUser });
      dispatch({ type: 'SET_ROLE', payload: newUser.role });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      dispatch({ type: 'SET_WALLET_ADDRESS', payload: newUser.walletAddress });

      console.log('User registered successfully! Transaction hash:', txHash);

    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to register user' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Check for existing wallet connection on mount
  useEffect(() => {
    const checkExistingConnection = async () => {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            dispatch({ type: 'SET_WALLET_ADDRESS', payload: accounts[0] });
            // Fetch user data from blockchain (placeholder implementation)
            // In production, this would call a smart contract function
          }
        } catch (error) {
          console.error('Error checking existing connection:', error);
        }
      }
    };

    checkExistingConnection();
  }, []);

  const value: AuthContextType = {
    ...state,
    connectWallet,
    disconnectWallet,
    login,
    logout,
    updateUser,
    updateRole,
    register,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Extend Window interface for ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}
