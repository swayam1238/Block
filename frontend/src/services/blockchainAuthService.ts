// Blockchain Authentication Service
// Handles wallet-based authentication with the backend

export interface BlockchainAuthResult {
  success: boolean;
  token?: string;
  user?: {
    address: string;
    role: string;
    name: string;
    email: string;
  };
  error?: string;
}

class BlockchainAuthService {
  private backendUrl: string;
  private authToken: string | null = null;

  constructor() {
    this.backendUrl = process.env.REACT_APP_BACKEND_API_URL || 'http://localhost:5000/api';
  }

  // Get authentication token from localStorage
  getToken(): string | null {
    if (!this.authToken) {
      this.authToken = localStorage.getItem('blockchain_auth_token');
    }
    return this.authToken;
  }

  // Set authentication token in localStorage
  setToken(token: string): void {
    this.authToken = token;
    localStorage.setItem('blockchain_auth_token', token);
  }

  // Clear authentication token
  clearToken(): void {
    this.authToken = null;
    localStorage.removeItem('blockchain_auth_token');
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Authenticate with wallet signature
  async authenticateWithWallet(walletAddress: string, signature: string, nonce: string): Promise<BlockchainAuthResult> {
    try {
      const response = await fetch(`${this.backendUrl}/blockchain-auth/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: walletAddress,
          signature: signature,
          nonce: nonce
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Authentication failed: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success && result.data.token) {
        this.setToken(result.data.token);
        return {
          success: true,
          token: result.data.token,
          user: result.data.user
        };
      } else {
        throw new Error('Authentication failed: Invalid response');
      }
    } catch (error) {
      console.error('Blockchain authentication failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Authentication failed'
      };
    }
  }

  // Get authorization header for API requests
  getAuthHeader(): { Authorization: string } | {} {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Logout
  logout(): void {
    this.clearToken();
  }
}

export const blockchainAuthService = new BlockchainAuthService();







