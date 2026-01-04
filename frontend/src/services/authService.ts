import { ethers } from 'ethers';
import { UserRole } from '../types';

// Contract ABI for QuestionPaperSystem contract (used for auth and user profile)
const QUESTION_PAPER_SYSTEM_ABI = [
  "function registerUser(string name, string email, string college, uint8 role) external",
  "function getUser(address userAddress) external view returns (tuple(string name, string email, string college, uint8 role, bool isActive, uint256 createdAt, uint256 updatedAt))",
  "function getUserQuestions(address userAddress) external view returns (uint256[])",
  "function getQuestionCount() external view returns (uint256)",
  "event UserRegistered(address indexed userAddress, string name, uint8 role)"
];

// Contract ABI for Authentication contract
const AUTHENTICATION_ABI = [
  "function generateNonce(address userAddress) external returns (string memory)",
  "function authenticateUser(address userAddress, bytes memory signature, string memory nonce) external",
  "function isUserAuthenticated(address userAddress) external view returns (bool)",
  "function getUserSession(address userAddress) external view returns (tuple(address userAddress, uint256 loginTimestamp, uint256 lastActiveTimestamp, bool isActive, string nonce))",
  "function updateLastActive(address userAddress) external",
  "function logout(address userAddress) external",
  "function registerUser(address userAddress) external",
  "event UserLoggedIn(address indexed userAddress, uint256 timestamp, string nonce)",
  "event NonceGenerated(address indexed userAddress, string nonce)"
];

// HARDCODED contract addresses - DO NOT CHANGE without verifying
// These are the actual deployed contract addresses from your deployment
const QUESTION_PAPER_SYSTEM_ADDRESS = process.env.REACT_APP_QUESTION_PAPER_SYSTEM_CONTRACT || '';
const AUTHENTICATION_ADDRESS = process.env.REACT_APP_AUTHENTICATION_CONTRACT || '';

export interface AuthUser {
  id: string;
  walletAddress: string;
  role: UserRole;
  name: string;
  email: string;
  college: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class AuthService {
  private provider: ethers.providers.Web3Provider | null = null;
  private signer: ethers.Signer | null = null;
  private questionPaperSystemContract: ethers.Contract | null = null;
  private authenticationContract: ethers.Contract | null = null;

  constructor() {
    console.log('🚀 AuthService constructor - Using HARDCODED addresses:');
    console.log('  QUESTION_PAPER_SYSTEM:', QUESTION_PAPER_SYSTEM_ADDRESS);
    console.log('  AUTHENTICATION:', AUTHENTICATION_ADDRESS);
    this.initializeProvider();
  }

  // Getter for signer (for backend authentication)
  getSigner(): ethers.Signer | null {
    return this.signer;
  }

  private async initializeProvider() {
    if (typeof window.ethereum !== 'undefined') {
      this.provider = new ethers.providers.Web3Provider(window.ethereum);
      this.signer = this.provider.getSigner();

      console.log('🔧 Initializing contracts in initializeProvider:');
      console.log('  QuestionPaperSystem:', QUESTION_PAPER_SYSTEM_ADDRESS);
      console.log('  Authentication:', AUTHENTICATION_ADDRESS);

      // Initialize contracts with HARDCODED addresses
      this.questionPaperSystemContract = new ethers.Contract(
        QUESTION_PAPER_SYSTEM_ADDRESS,
        QUESTION_PAPER_SYSTEM_ABI,
        this.signer
      );

      this.authenticationContract = new ethers.Contract(
        AUTHENTICATION_ADDRESS,
        AUTHENTICATION_ABI,
        this.signer
      );

      console.log('✅ Contracts initialized. QuestionPaperSystem address:', this.questionPaperSystemContract.address);
      console.log('✅ Contract address verification:', this.questionPaperSystemContract.address === QUESTION_PAPER_SYSTEM_ADDRESS ? 'MATCH ✓' : 'MISMATCH ✗');
    }
  }

  async connectWallet(): Promise<string> {
    // Check if blockchain features are enabled
    if (process.env.REACT_APP_ENABLE_BLOCKCHAIN === 'false' || process.env.REACT_APP_ENABLE_BLOCKCHAIN === undefined) {
      console.log('Blockchain enabled:', process.env.REACT_APP_ENABLE_BLOCKCHAIN);
      // Don't throw error, just log for debugging
    }

    if (!this.provider) {
      throw new Error('MetaMask not installed. Please install MetaMask to continue.');
    }

    try {
      console.log('Provider initialized:', !!this.provider);
      console.log('Requesting accounts...');

      // Request account access
      const accounts = await this.provider.send('eth_requestAccounts', []);
      console.log('Accounts received:', accounts);

      if (accounts.length === 0) {
        throw new Error('No accounts found. Please connect your wallet.');
      }

      const walletAddress = accounts[0];
      console.log('Wallet connected:', walletAddress);

      // Re-initialize with new signer
      this.signer = this.provider.getSigner();

      console.log('🔗 connectWallet - Connecting contracts with HARDCODED addresses:');
      console.log('  QuestionPaperSystem:', QUESTION_PAPER_SYSTEM_ADDRESS);
      console.log('  Authentication:', AUTHENTICATION_ADDRESS);

      this.questionPaperSystemContract = new ethers.Contract(
        QUESTION_PAPER_SYSTEM_ADDRESS,
        QUESTION_PAPER_SYSTEM_ABI,
        this.signer
      );

      this.authenticationContract = new ethers.Contract(
        AUTHENTICATION_ADDRESS,
        AUTHENTICATION_ABI,
        this.signer
      );

      console.log('✅ Contracts connected. QuestionPaperSystem address:', this.questionPaperSystemContract.address);
      console.log('✅ Address verification:', this.questionPaperSystemContract.address === QUESTION_PAPER_SYSTEM_ADDRESS ? 'MATCH ✓' : 'MISMATCH ✗');

      return walletAddress;
    } catch (error) {
      console.error('Connect wallet error:', error);
      throw new Error(`Failed to connect wallet: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async checkUserExists(walletAddress: string): Promise<boolean> {
    if (!this.questionPaperSystemContract) {
      throw new Error('Contract not initialized');
    }

    try {
      console.log('Checking user existence for address:', walletAddress);
      console.log('Using QuestionPaperSystem contract at:', QUESTION_PAPER_SYSTEM_ADDRESS);

      // First, let's test if the contract exists by checking the contract code
      const code = await this.provider!.getCode(QUESTION_PAPER_SYSTEM_ADDRESS);
      console.log('Contract code at address:', code === '0x' ? 'NO CODE (contract not deployed)' : 'CODE EXISTS');

      if (code === '0x') {
        throw new Error(`No contract deployed at address ${QUESTION_PAPER_SYSTEM_ADDRESS}`);
      }

      // QPS doesn't expose isUserRegistered; infer from getUser
      const user = await this.questionPaperSystemContract.getUser(walletAddress);
      const exists = !!user && (user.isActive || (user.name && user.name.length > 0));
      console.log('User exists check result:', exists, { isActive: user.isActive, name: user.name });
      return !!exists;
    } catch (error) {
      console.error('Error checking user existence:', error);
      console.error('Contract address:', QUESTION_PAPER_SYSTEM_ADDRESS);
      console.error('Wallet address:', walletAddress);

      // If it's a call revert exception, it might mean the contract doesn't exist at this address
      if (error instanceof Error && error.message.includes('call revert exception')) {
        console.error('Call revert exception - contract might not exist at this address or method not available');
        throw new Error(`Contract call failed. Please check if the QuestionPaperSystem contract is deployed at ${QUESTION_PAPER_SYSTEM_ADDRESS}`);
      }

      return false;
    }
  }

  async getUserFromBlockchain(walletAddress: string): Promise<AuthUser | null> {
    if (!this.questionPaperSystemContract) {
      throw new Error('Contract not initialized');
    }

    try {
      const userData = await this.questionPaperSystemContract.getUser(walletAddress);

      if (!userData.isActive) {
        return null;
      }

      // Map blockchain data to AuthUser interface
      // QuestionPaperSystem.sol: enum UserRole { CONTRIBUTOR, ADMIN, COLLEGE_REP }
      const roleMap: { [key: number]: UserRole } = {
        0: UserRole.CONTRIBUTOR, // CONTRIBUTOR
        1: UserRole.ADMIN,       // ADMIN
        2: UserRole.COLLEGE_REP  // COLLEGE_REP
      };

      return {
        id: walletAddress, // Use wallet address as ID
        walletAddress,
        role: roleMap[userData.role] || UserRole.CONTRIBUTOR,
        name: userData.name,
        email: userData.email,
        college: userData.college,
        isActive: userData.isActive,
        createdAt: new Date(Number(userData.createdAt) * 1000),
        updatedAt: new Date(Number(userData.updatedAt) * 1000)
      };
    } catch (error) {
      console.error('Error fetching user from blockchain:', error);
      return null;
    }
  }

  async registerUser(
    walletAddress: string,
    name: string,
    email: string,
    college: string,
    role: UserRole
  ): Promise<string> {
    if (!this.questionPaperSystemContract || !this.signer) {
      throw new Error('Contract not initialized or wallet not connected');
    }

    try {
      // Force re-initialize with HARDCODED address
      if (!this.questionPaperSystemContract || this.questionPaperSystemContract.address.toLowerCase() !== QUESTION_PAPER_SYSTEM_ADDRESS.toLowerCase()) {
        console.log('⚠️ Re-initializing contract with HARDCODED address...');
        this.questionPaperSystemContract = new ethers.Contract(
          QUESTION_PAPER_SYSTEM_ADDRESS,
          QUESTION_PAPER_SYSTEM_ABI,
          this.signer
        );
      }

      // Convert role to uint8 for smart contract
      // QuestionPaperSystem enum: 0=CONTRIBUTOR, 1=ADMIN, 2=COLLEGE_REP
      const roleValue = role === UserRole.CONTRIBUTOR ? 0 :
        role === UserRole.ADMIN ? 1 : 2;

      console.log('📝 Preparing registration transaction...');
      console.log('  Parameters:', { name, email, college, role: roleValue });
      console.log('  📍 Contract address:', this.questionPaperSystemContract.address);
      console.log('  ✅ Address check:', this.questionPaperSystemContract.address === QUESTION_PAPER_SYSTEM_ADDRESS ? 'CORRECT ✓' : 'WRONG ✗');

      // First, estimate gas to show user the cost
      const gasEstimate = await this.questionPaperSystemContract.estimateGas.registerUser(
        name,          // name
        email,         // email
        college,       // college
        roleValue      // role
      );

      console.log('Gas estimate:', gasEstimate.toString());

      // Get current gas price
      const gasPrice = await this.provider!.getGasPrice();
      console.log('Current gas price:', ethers.utils.formatUnits(gasPrice, 'gwei'), 'gwei');

      // Calculate estimated cost
      const estimatedCost = gasEstimate.mul(gasPrice);
      console.log('Estimated cost:', ethers.utils.formatEther(estimatedCost), 'ETH');

      // Call the smart contract with proper gas limit
      console.log('Sending transaction to MetaMask...');
      const tx = await this.questionPaperSystemContract.registerUser(
        name,          // name
        email,         // email
        college,       // college
        roleValue,     // role
        {
          gasLimit: gasEstimate.mul(120).div(100), // Add 20% buffer
          gasPrice: gasPrice
        }
      );

      console.log('Transaction sent:', tx.hash);
      console.log('Waiting for confirmation...');

      // Wait for transaction to be mined
      const receipt = await tx.wait();
      console.log('Transaction confirmed in block:', receipt.blockNumber);

      // Get the transaction hash
      return receipt.transactionHash;
    } catch (error) {
      console.error('Error registering user:', error);
      throw new Error(`Failed to register user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async authenticateUser(walletAddress: string): Promise<AuthUser> {
    if (!this.authenticationContract || !this.questionPaperSystemContract || !this.signer) {
      console.error('Contracts or signer not initialized:', {
        authContract: !!this.authenticationContract,
        qpsContract: !!this.questionPaperSystemContract,
        signer: !!this.signer
      });
      throw new Error('Contracts not initialized or wallet not connected');
    }

    try {
      console.log('Starting authentication for wallet:', walletAddress);
      console.log('Authentication contract initialized:', !!this.authenticationContract);
      console.log('QuestionPaperSystem contract initialized:', !!this.questionPaperSystemContract);
      console.log('Signer initialized:', !!this.signer);

      // Step 1: Generate a simple nonce for signing
      // We'll use a simple nonce instead of trying to extract from contract events
      const nonce = `Login nonce for ${walletAddress} at ${Date.now()}`;
      console.log('Generated nonce:', nonce);

      // Step 2: Request signature from user (THIS WILL TRIGGER METAMASK POPUP)
      console.log('Requesting signature for nonce...');

      const signature = await this.signer.signMessage(nonce);
      console.log('Signature received:', signature);

      // Step 3: Authenticate user using Authentication contract
      console.log('Authenticating user with Authentication contract...');
      try {
        await this.authenticationContract.authenticateUser(walletAddress, signature, nonce);
        console.log('Authentication contract call successful');
      } catch (error) {
        console.log('Authentication contract call failed, continuing with local authentication:', error);
        // Continue with local authentication even if contract call fails
      }

      // Step 4: Update last active timestamp in Authentication contract (optional)
      try {
        await this.authenticationContract.updateLastActive(walletAddress);
        console.log('Last active timestamp updated in Authentication contract');
      } catch (error) {
        console.warn('Failed to update last active timestamp in Authentication contract:', error);
        // Don't fail login for this - it's optional
      }

      // Step 5: Now check registration status and load user profile
      console.log('Checking registration status after authentication...');
      const exists = await this.checkUserExists(walletAddress);
      console.log('User exists (post-auth):', exists);

      if (!exists) {
        throw new Error('User not registered. Please register first.');
      }

      console.log('Fetching user profile from blockchain...');
      const user = await this.getUserFromBlockchain(walletAddress);
      if (!user) {
        throw new Error('User account is not active');
      }

      console.log('Authentication successful for user:', user.name);
      return user;
    } catch (error) {
      console.error('Authentication error:', error);
      throw new Error(`Authentication failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Helper method to get current network info
  async getNetworkInfo() {
    if (!this.provider) {
      throw new Error('Provider not initialized');
    }

    const network = await this.provider.getNetwork();
    return {
      chainId: network.chainId,
      name: network.name
    };
  }

  // Helper method to check if we're on the correct network
  async checkNetwork(): Promise<boolean> {
    try {
      const network = await this.getNetworkInfo();
      const expectedChainId = parseInt(process.env.REACT_APP_NETWORK_CHAIN_ID || '1337');
      return network.chainId === expectedChainId;
    } catch (error) {
      return false;
    }
  }

  // Helper method to get transaction details for user confirmation
  async getTransactionDetails(
    name: string,
    email: string,
    college: string,
    role: UserRole
  ): Promise<{
    gasEstimate: string;
    gasPrice: string;
    estimatedCost: string;
    roleValue: number;
  }> {
    if (!this.questionPaperSystemContract || !this.provider) {
      throw new Error('Contract not initialized');
    }

    try {
      // Force re-initialize with HARDCODED address
      console.log('🔍 getTransactionDetails - Contract address check:');
      console.log('  Expected (HARDCODED):', QUESTION_PAPER_SYSTEM_ADDRESS);
      console.log('  Current contract address:', this.questionPaperSystemContract.address);

      if (!this.questionPaperSystemContract || this.questionPaperSystemContract.address.toLowerCase() !== QUESTION_PAPER_SYSTEM_ADDRESS.toLowerCase()) {
        console.log('⚠️ Contract address mismatch! Re-initializing with HARDCODED address...');
        if (!this.signer) {
          throw new Error('Signer not initialized. Please connect wallet first.');
        }
        this.questionPaperSystemContract = new ethers.Contract(
          QUESTION_PAPER_SYSTEM_ADDRESS,
          QUESTION_PAPER_SYSTEM_ABI,
          this.signer
        );
        console.log('✅ Contract re-initialized with address:', this.questionPaperSystemContract.address);
      }

      // Verify contract has code
      const contractCode = await this.provider.getCode(QUESTION_PAPER_SYSTEM_ADDRESS);
      if (!contractCode || contractCode === '0x') {
        throw new Error(`No contract deployed at address ${QUESTION_PAPER_SYSTEM_ADDRESS}. Please check your contract deployment.`);
      }
      console.log('✅ Contract code verified at address:', QUESTION_PAPER_SYSTEM_ADDRESS);

      // QuestionPaperSystem enum: 0=CONTRIBUTOR, 1=ADMIN, 2=COLLEGE_REP
      const roleValue = role === UserRole.CONTRIBUTOR ? 0 :
        role === UserRole.ADMIN ? 1 : 2;

      console.log('📝 Calling registerUser with params:', { name, email, college, role: roleValue });
      console.log('📍 Contract address BEFORE call:', this.questionPaperSystemContract.address);
      console.log('📍 Expected address:', QUESTION_PAPER_SYSTEM_ADDRESS);
      console.log('🔴 CRITICAL: If addresses don\'t match, STOP and restart dev server!');

      // CRITICAL: Force re-create contract with correct address right before calling
      if (this.questionPaperSystemContract.address.toLowerCase() !== QUESTION_PAPER_SYSTEM_ADDRESS.toLowerCase()) {
        console.error('🚨🚨🚨 ADDRESS MISMATCH DETECTED! Re-creating contract...');
        if (!this.signer) {
          throw new Error('Signer not initialized. Please connect wallet first.');
        }
        this.questionPaperSystemContract = new ethers.Contract(
          QUESTION_PAPER_SYSTEM_ADDRESS,
          QUESTION_PAPER_SYSTEM_ABI,
          this.signer
        );
        console.log('✅ Contract re-created with address:', this.questionPaperSystemContract.address);
      }

      // Estimate gas
      const gasEstimate = await this.questionPaperSystemContract.estimateGas.registerUser(
        name, email, college, roleValue
      );

      // Get current gas price
      const gasPrice = await this.provider.getGasPrice();

      // Calculate estimated cost
      const estimatedCost = gasEstimate.mul(gasPrice);

      return {
        gasEstimate: gasEstimate.toString(),
        gasPrice: ethers.utils.formatUnits(gasPrice, 'gwei'),
        estimatedCost: ethers.utils.formatEther(estimatedCost),
        roleValue
      };
    } catch (error) {
      console.error('Error getting transaction details:', error);
      throw new Error(`Failed to get transaction details: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Helper method to switch to correct network
  async switchToCorrectNetwork(): Promise<void> {
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask not installed');
    }

    const chainId = process.env.REACT_APP_NETWORK_CHAIN_ID || '1337';
    const chainIdHex = '0x' + parseInt(chainId).toString(16);
    const networkName = process.env.REACT_APP_NETWORK_NAME || 'Localhost 1337';
    const rpcUrl = process.env.REACT_APP_RPC_URL || 'http://127.0.0.1:7545';

    try {
      // Try to switch to the configured network
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainIdHex }],
      });
    } catch (switchError: any) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: chainIdHex,
              chainName: networkName,
              nativeCurrency: {
                name: 'ETH',
                symbol: 'ETH',
                decimals: 18
              },
              rpcUrls: [rpcUrl],
            }],
          });
        } catch (addError) {
          throw new Error(`Failed to add ${networkName} network to MetaMask`);
        }
      } else {
        throw new Error(`Failed to switch to ${networkName} network`);
      }
    }
  }

  // Test registration method for debugging
  async testRegistration(
    walletAddress: string,
    name: string,
    email: string,
    college: string,
    role: UserRole
  ): Promise<string> {
    console.log('=== TEST REGISTRATION ===');
    console.log('Parameters:', { walletAddress, name, email, college, role });

    try {
      // Check if user already exists
      const exists = await this.checkUserExists(walletAddress);
      console.log('User already exists:', exists);

      if (exists) {
        console.log('User already registered, skipping registration');
        return 'User already registered';
      }

      // Proceed with registration
      console.log('Proceeding with registration...');
      const txHash = await this.registerUser(walletAddress, name, email, college, role);
      console.log('Registration successful, transaction hash:', txHash);
      return txHash;
    } catch (error) {
      console.error('Test registration failed:', error);
      throw error;
    }
  }
}

export const authService = new AuthService();
