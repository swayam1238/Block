export interface IPFSConfig {
  host: string;
  port: number;
  protocol: 'http' | 'https';
  timeout: number;
  apiPath: string;
  gateway: string;
  pinning: {
    enabled: boolean;
    maxSize: number; // in bytes
    retention: number; // in days
  };
}

export const getIPFSConfig = (): IPFSConfig => {
  return {
    host: process.env.IPFS_HOST || 'localhost',
    port: parseInt(process.env.IPFS_PORT || '5001'),
    protocol: (process.env.IPFS_PROTOCOL as 'http' | 'https') || 'http',
    timeout: parseInt(process.env.IPFS_TIMEOUT || '30000'),
    apiPath: process.env.IPFS_API_PATH || '/api/v0',
    gateway: process.env.IPFS_GATEWAY || 'https://ipfs.io/ipfs',
    pinning: {
      enabled: process.env.IPFS_PINNING_ENABLED === 'true',
      maxSize: parseInt(process.env.IPFS_MAX_SIZE || '104857600'), // 100MB
      retention: parseInt(process.env.IPFS_RETENTION_DAYS || '30')
    }
  };
};

export const getIPFSNodeUrl = (config: IPFSConfig): string => {
  return `${config.protocol}://${config.host}:${config.port}${config.apiPath}`;
};

export const getIPFSGatewayUrl = (hash: string): string => {
  const config = getIPFSConfig();
  return `${config.gateway}/${hash}`;
};


