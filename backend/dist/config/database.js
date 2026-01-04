"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateDatabaseConfig = exports.getDatabaseConfig = void 0;
const errorHandler_1 = require("../middleware/errorHandler");
const getDatabaseConfig = () => {
    const config = {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'password',
        database: process.env.DB_NAME || 'question_paper_system',
        dialect: process.env.DB_DIALECT || 'postgres',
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
exports.getDatabaseConfig = getDatabaseConfig;
const validateDatabaseConfig = (config) => {
    if (!config.host) {
        throw (0, errorHandler_1.createError)('Database host is required', 500);
    }
    if (!config.username) {
        throw (0, errorHandler_1.createError)('Database username is required', 500);
    }
    if (!config.database) {
        throw (0, errorHandler_1.createError)('Database name is required', 500);
    }
};
exports.validateDatabaseConfig = validateDatabaseConfig;
//# sourceMappingURL=database.js.map