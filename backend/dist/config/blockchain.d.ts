export interface BlockchainConfig {
    network: 'ethereum' | 'polygon' | 'localhost';
    rpcUrl: string;
    chainId: number;
    adminPrivateKey?: string;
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
export declare const getBlockchainConfig: () => BlockchainConfig;
export declare const validateBlockchainConfig: (config: BlockchainConfig) => void;
//# sourceMappingURL=blockchain.d.ts.map