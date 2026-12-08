import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';

// Must mock before importing app
vi.mock('../lib/prisma.js', () => {
  const mockUser = {
    id: 'user-uuid-1',
    email: 'test@example.com',
    nom: 'Test User',
    passwordHash: '$2a$12$IWLNtlJkEzYy.e8VPEsOPOS1AVwL/8tT7OqHH7b.K3A5nFjx7aXHO', // 'Password1!'
    role: 'CLIENT' as const,
    createdAt: new Date(),
    updatedAt: new Date(),
    client: null,
  };

  const mockClient = {
    id: 'client-uuid-1',
    userId: 'user-uuid-1',
    nom: 'Test User',
    email: 'test@example.com',
    telephone: '+21612345678',
    entreprise: null,
    createdAt: new Date(),
  };

  return {
    prisma: {
      $queryRaw: vi.fn().mockResolvedValue([]),
      user: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue(mockUser),
      },
      client: {
        findUnique: vi.fn().mockResolvedValue(mockClient),
        create: vi.fn().mockResolvedValue(mockClient),
      },
      $transaction: vi.fn().mockImplementation(async (fn: Function) =>
        fn({
          user: {
            findUnique: vi.fn().mockResolvedValue(null),
            create: vi.fn().mockResolvedValue(mockUser),
          },
          client: {
            create: vi.fn().mockResolvedValue(mockClient),
          },
        })
      ),
    },
  };
});

process.env.JWT_SECRET = 'test-secret-key-for-vitest-testing-only';
process.env.JWT_EXPIRES_IN = '1h';
process.env.NODE_ENV = 'test';

import app from '../app.js';

describe('POST /api/auth/register', () => {
  it('rejects invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'not-an-email',
      password: 'Password1!',
      nom: 'Test',
      telephone: '+21612345678',
    });
    expect(res.status).toBe(400);
    expect(res.body.status).toBe('error');
    expect(res.body.errors[0].field).toBe('email');
  });

  it('rejects short password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'test@test.com',
      password: '123',
      nom: 'Test',
      telephone: '+21612345678',
    });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('password');
  });
});

describe('POST /api/auth/login', () => {
  it('rejects missing fields', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.status).toBe('error');
  });
});

describe('GET /api/auth/me', () => {
  it('rejects unauthenticated request', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.status).toBe('error');
  });

  it('rejects invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.token.here');
    expect(res.status).toBe(401);
  });
});
