import { NextFunction,  Response } from 'express';
import jwt, {JsonWebTokenError, JwtPayload, TokenExpiredError} from 'jsonwebtoken';
import {
	VerifyTokenWithUserProps
} from '../use-cases/interfaces/auth.interface';

export interface CustomJWTPayload extends JwtPayload {
	id: number,
	email: string,
	role_id: number,
}

export class AuthMiddleware {
	public static verifyToken(req: VerifyTokenWithUserProps,
							  res: Response,
							  next: NextFunction,): any {
		try {
			let token = req.headers.authorization;

			if (!token) return res.status(401).send({ message: 'Access Denied' });

			token = token.split(' ')[1];

			if (!token || token === 'null' || token === 'undefined') {
				return res.status(401).send({message: 'Unauthorized Token'});
			}

			// jwt.verify also rejects expired tokens (exp claim) by throwing TokenExpiredError.
			req.user = jwt.verify(token, process.env.JWT_SECRET_KEY || '');

			next();
		} catch (error: any) {
			// TokenExpiredError extends JsonWebTokenError, so check it first.
			if (error instanceof TokenExpiredError) {
				return res.status(401).send({ message: 'Expired Token' });
			}

			if (error instanceof JsonWebTokenError) {
				return res.status(401).send({ message: 'Unauthorized Token' });
			}

			return res.status(500).send({ message: 'Internal Server Error' });
		}
	}

	public static isManager(req: VerifyTokenWithUserProps,
							res: Response,
							next: NextFunction):any {
		try {
			const ROLE_ID = req.user.role_id;

			if (ROLE_ID === 1) {
				next();
			} else {
				return res.status(401).send({message: 'Sorry you dont have access to this'});
			}
		} catch (error) {
			return res.status(500).send({message: 'Internal server error'});
		}
	}

	public static isEmployeeOrManager(req: VerifyTokenWithUserProps,
									  res: Response,
									  next: NextFunction): any {
		try {
			const ROLE_ID = req.user.role_id;


			if (ROLE_ID === 1 || ROLE_ID === 2) {

				next();
			} else {
				return res.status(401).send({ message: 'Sorry you dont have access to this' });
			}
		} catch (error) {
			console.error(error)
			return res.status(500).send({ message: 'Internal server error' });
		}
	}
}
