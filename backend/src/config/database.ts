import { createError } from '../middleware/errorHandler';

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

export const getDatabaseConfig = (): DatabaseConfig => {
  const config: DatabaseConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'question_paper_system',
    dialect: (process.env.DB_DIALECT as 'postgres' | 'mysql' | 'sqlite') || 'postgres',
    logging: process.env.NODE_ENV === 'development',
    pool: {
      max: parseInt(process.env.DB_POOL_MAX || '10'),
      min: parseInt(process.env.DB_POOL_MIN || '0'),
      acquire: parseInt(process.env.DB_POOL_ACQUIRE || '30000'),
      idle: parseInt(process.env.DB_POOL_IDLE || '10000')
    }
  };

  return config;
};

export const validateDatabaseConfig = (config: DatabaseConfig): void => {
  if (!config.host) {
    throw createError('Database host is required', 500);
  }
  
  if (!config.username) {
    throw createError('Database username is required', 500);
  }
  
  if (!config.database) {
    throw createError('Database name is required', 500);
  }
};


