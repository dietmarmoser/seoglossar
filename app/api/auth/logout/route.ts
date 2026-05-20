
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ message: 'Erfolgreich abgemeldet' });
  
  // Clear auth cookie
  response.cookies.delete('auth_token');
  
  return response;
}
