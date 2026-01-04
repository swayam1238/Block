export interface IPFSConfig {
    host: string;
    port: number;
    protocol: 'http' | 'https';
    timeout: number;
    apiPath: string;
    gateway: string;
    pinning: {
        enabled: boolean;
        maxSize: number;
        retention: number;
    };
}
export declare const getIPFSConfig: () => IPFSConfig;
export declare const getIPFSNodeUrl: (config: IPFSConfig) => string;
export declare const getIPFSGatewayUrl: (hash: string) => string;
//# sourceMappingURL=ipfs.d.ts.map