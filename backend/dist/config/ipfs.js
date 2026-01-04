"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIPFSGatewayUrl = exports.getIPFSNodeUrl = exports.getIPFSConfig = void 0;
const getIPFSConfig = () => {
    return {
        host: process.env.IPFS_HOST || 'localhost',
        port: parseInt(process.env.IPFS_PORT || '5001'),
        protocol: process.env.IPFS_PROTOCOL || 'http',
        timeout: parseInt(process.env.IPFS_TIMEOUT || '30000'),
        apiPath: process.env.IPFS_API_PATH || '/api/v0',
        gateway: process.env.IPFS_GATEWAY || 'https://ipfs.io/ipfs',
        pinning: {
            enabled: process.env.IPFS_PINNING_ENABLED === 'true',
            maxSize: parseInt(process.env.IPFS_MAX_SIZE || '104857600'),
            retention: parseInt(process.env.IPFS_RETENTION_DAYS || '30')
        }
    };
};
exports.getIPFSConfig = getIPFSConfig;
const getIPFSNodeUrl = (config) => {
    return `${config.protocol}://${config.host}:${config.port}${config.apiPath}`;
};
exports.getIPFSNodeUrl = getIPFSNodeUrl;
const getIPFSGatewayUrl = (hash) => {
    const config = (0, exports.getIPFSConfig)();
    return `${config.gateway}/${hash}`;
};
exports.getIPFSGatewayUrl = getIPFSGatewayUrl;
//# sourceMappingURL=ipfs.js.map