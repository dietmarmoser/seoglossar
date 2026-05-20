
import { NextRequest } from 'next/server';
import * as jwt from 'jsonwebtoken';
import { db } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface AuthUser {
  userId: number;
  email: string;
}

export interface FullAuthUser {
  id: number;
  email: string;
  name: string | null;
  role: 'USER' | 'ADMIN';
}

export function getUserFromRequest(request: NextRequest): AuthUser | null {
  try {
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
      return null;
    }

    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    return decoded;
  } catch (error) {
    return null;
  }
}

export async function verifyAuth(request: NextRequest): Promise<FullAuthUser | null> {
  try {
    const authUser = getUserFromRequest(request);
    
    if (!authUser) {
      return null;
    }

    // Fetch full user from database
    const user = await db.user.findUnique({
      where: { id: authUser.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    return user;
  } catch (error) {
    console.error('Error verifying auth:', error);
    return null;
  }
}
