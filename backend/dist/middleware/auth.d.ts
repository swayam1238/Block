import { Request, Response, NextFunction } from 'express';
export interface AuthenticatedRequest extends Request {
    user?: {
        address: string;
        role: string;
        name: string;
        email: string;
    };
}
export declare const authenticateUser: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const requireRole: (allowedRoles: string[]) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare const verifyWalletSignature: (message: string, signature: string, address: string) => Promise<boolean>;
//# sourceMappingURL=auth.d.ts.map