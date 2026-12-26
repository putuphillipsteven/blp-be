import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';
import {describe, it, expect} from '@jest/globals';
import {AuthMiddleware} from '../middleware/auth.middleware';
import router from '../router';

// Minimal app: only the middleware under test, no database involved.
const app = express();

app.get('/protected', AuthMiddleware.verifyToken, (req: any, res) => {
	res.status(200).send({user: req.user});
});

app.use('/api', router);

const secret = () => process.env.JWT_SECRET_KEY || '';

const payload = {id: 1, email: 'defaultmanager@gmail.com', role_id: 1};

describe('AuthMiddleware.verifyToken', () => {
	it('returns 401 when the Authorization header is missing', async () => {
		const res = await request(app).get('/protected');

		expect(res.status).toBe(401);
		expect(res.body.message).toBe('Access Denied');
	});

	it.each(['Bearer null', 'Bearer undefined', 'Bearer', 'Bearer not-a-jwt'])(
		'returns 401 Unauthorized Token for "%s"',
		async (header) => {
			const res = await request(app).get('/protected').set('Authorization', header);

			expect(res.status).toBe(401);
			expect(res.body.message).toBe('Unauthorized Token');
		},
	);

	it('returns 401 Unauthorized Token when the signature does not match', async () => {
		const token = jwt.sign(payload, 'some-other-secret', {expiresIn: '1h'});

		const res = await request(app).get('/protected').set('Authorization', `Bearer ${token}`);

		expect(res.status).toBe(401);
		expect(res.body.message).toBe('Unauthorized Token');
	});

	it('returns 401 Expired Token when the token is expired', async () => {
		const expiredAt = Math.floor(Date.now() / 1000) - 60;
		const token = jwt.sign({...payload, exp: expiredAt}, secret());

		const res = await request(app).get('/protected').set('Authorization', `Bearer ${token}`);

		expect(res.status).toBe(401);
		expect(res.body.message).toBe('Expired Token');
	});

	it('calls next and sets req.user for a valid token', async () => {
		const token = jwt.sign(payload, secret(), {expiresIn: '1h'});

		const res = await request(app).get('/protected').set('Authorization', `Bearer ${token}`);

		expect(res.status).toBe(200);
		expect(res.body.user).toMatchObject(payload);
	});
});

describe('DELETE /api/v1/products/:id', () => {
	it('is routed and protected (401 without token, not 404)', async () => {
		const res = await request(app).delete('/api/v1/products/1');

		expect(res.status).toBe(401);
	});
});
