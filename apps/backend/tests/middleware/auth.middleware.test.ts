import { Request, Response, NextFunction } from 'express';
import { authMiddleware } from '../../src/middleware/auth.middleware';

// Mock supabase admin
jest.mock('../../src/lib/supabase', () => ({
  supabaseAdmin: {
    auth: {
      getUser: jest.fn(),
    },
  },
}));

import { supabaseAdmin } from '../../src/lib/supabase';

const mockGetUser = supabaseAdmin.auth.getUser as jest.Mock;

function makeReq(authHeader?: string): Partial<Request> {
  return {
    headers: authHeader ? { authorization: authHeader } : {},
  };
}

function makeRes(): { status: jest.Mock; json: jest.Mock } {
  const res = { status: jest.fn(), json: jest.fn() };
  res.status.mockReturnValue(res);
  return res;
}

describe('authMiddleware', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns 401 when no Authorization header', async () => {
    const req = makeReq();
    const res = makeRes();
    const next = jest.fn();

    await authMiddleware(req as Request, res as unknown as Response, next as NextFunction);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: { message: 'Missing authorization header', code: 'UNAUTHORIZED', status: 401 } });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when token is invalid', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: { message: 'Invalid token' } });
    const req = makeReq('Bearer bad-token');
    const res = makeRes();
    const next = jest.fn();

    await authMiddleware(req as Request, res as unknown as Response, next as NextFunction);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('attaches user and calls next when token is valid', async () => {
    const fakeUser = { id: 'user-123', email: 'test@example.com' };
    mockGetUser.mockResolvedValue({ data: { user: fakeUser }, error: null });
    const req = makeReq('Bearer valid-token') as Request & { user?: { id: string; email: string } };
    const res = makeRes();
    const next = jest.fn();

    await authMiddleware(req as Request, res as unknown as Response, next as NextFunction);

    expect((req as any).user).toEqual(fakeUser);
    expect(next).toHaveBeenCalled();
  });

  it('attaches user with undefined email when token has no email', async () => {
    const fakeUser = { id: 'user-456', email: undefined };
    mockGetUser.mockResolvedValue({ data: { user: fakeUser }, error: null });
    const req = makeReq('Bearer valid-token');
    const res = makeRes();
    const next = jest.fn();

    await authMiddleware(req as Request, res as unknown as Response, next as NextFunction);

    expect((req as any).user).toEqual({ id: 'user-456', email: undefined });
    expect(next).toHaveBeenCalled();
  });
});
