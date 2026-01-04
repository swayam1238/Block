export interface DatabaseConfig {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
    dialect: 'postgres' | 'mysql' | 'sqlite';
    logging: boolean;
    pool: {
        max: number;
        min: number;
        acquire: number;
        idle: number;
    };
}
export declare const getDatabaseConfig: () => DatabaseConfig;
export declare const validateDatabaseConfig: (config: DatabaseConfig) => void;
//# sourceMappingURL=database.d.ts.map