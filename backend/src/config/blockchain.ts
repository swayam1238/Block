import { createError } from '../middleware/errorHandler';

export interface BlockchainConfig {
  network: 'ethereum' | 'polygon' | 'localhost';
  rpcUrl: string;
  chainId: number;
  adminPrivateKey?: string; // Backend admin key for system operations only
  gasLimit: number;
  gasPrice: string;
  confirmations: number;
  contracts: {
    questionPaperSystem: string;
    userManagement: string;
    questionManagement: string;
    paperManagement: string;
  };
}

export const getBlockchainConfig = (): BlockchainConfig => {
  const network = (process.env.BLOCKCHAIN_NETWORK as 'ethereum' | 'polygon' | 'localhost') || 'localhost';

  const configs: Record<string, BlockchainConfig> = {
    ethereum: {
      network: 'ethereum',
      rpcUrl: process.env.ETHEREUM_RPC_URL || 'https://mainnet.infura.io/v3/YOUR_PROJECT_ID',
      chainId: 1,
      adminPrivateKey: process.env.ADMIN_PRIVATE_KEY, // Backend admin key only
      gasLimit: parseInt(process.env.ETHEREUM_GAS_LIMIT || '3000000'),
      gasPrice: process.env.ETHEREUM_GAS_PRICE || '20000000000', // 20 gwei
      confirmations: parseInt(process.env.ETHEREUM_CONFIRMATIONS || '12'),
      contracts: {
        questionPaperSystem: process.env.ETHEREUM_QUESTION_PAPER_SYSTEM || '',
        userManagement: process.env.ETHEREUM_USER_MANAGEMENT || '',
        questionManagement: process.env.ETHEREUM_QUESTION_MANAGEMENT || '',
        paperManagement: process.env.ETHEREUM_PAPER_MANAGEMENT || ''
      }
    },
    polygon: {
      network: 'polygon',
      rpcUrl: process.env.POLYGON_RPC_URL || 'https://polygon-rpc.com',
      chainId: 137,
      adminPrivateKey: process.env.ADMIN_PRIVATE_KEY, // Backend admin key only
      gasLimit: parseInt(process.env.POLYGON_GAS_LIMIT || '3000000'),
      gasPrice: process.env.POLYGON_GAS_PRICE || '30000000000', // 30 gwei
      confirmations: parseInt(process.env.POLYGON_CONFIRMATIONS || '6'),
      contracts: {
        questionPaperSystem: process.env.POLYGON_QUESTION_PAPER_SYSTEM || '',
        userManagement: process.env.POLYGON_USER_MANAGEMENT || '',
        questionManagement: process.env.POLYGON_QUESTION_MANAGEMENT || '',
        paperManagement: process.env.POLYGON_PAPER_MANAGEMENT || ''
      }
    },
    localhost: {
      network: 'localhost',
      rpcUrl: process.env.LOCALHOST_RPC_URL || 'http://127.0.0.1:7545',
      chainId: 1337,
      adminPrivateKey: process.env.ADMIN_PRIVATE_KEY || '', // Backend admin key only
      gasLimit: parseInt(process.env.LOCALHOST_GAS_LIMIT || '3000000'),
      gasPrice: process.env.LOCALHOST_GAS_PRICE || '20000000000',
      confirmations: parseInt(process.env.LOCALHOST_CONFIRMATIONS || '1'),
      contracts: {
        questionPaperSystem: process.env.LOCALHOST_QUESTION_PAPER_SYSTEM || '',
        userManagement: process.env.LOCALHOST_USER_MANAGEMENT || '',
        questionManagement: process.env.LOCALHOST_QUESTION_MANAGEMENT || '',
        paperManagement: process.env.LOCALHOST_PAPER_MANAGEMENT || ''
      }
    }
  };

  const config = configs[network];
  if (!config) {
    throw createError(`Unsupported blockchain network: ${network}`, 500);
  }

  return config;
};

export const validateBlockchainConfig = (config: BlockchainConfig): void => {
  if (!config.rpcUrl) {
    throw createError('Blockchain RPC URL is required', 500);
  }

  if (!config.adminPrivateKey) {
    throw createError('Backend admin private key is required', 500);
  }

  if (!config.contracts.questionPaperSystem) {
    throw createError('Question Paper System contract address is required', 500);
  }
};


