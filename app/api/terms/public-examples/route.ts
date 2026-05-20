
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

/**
 * GET /api/terms/public-examples
 * Returns a few example terms for the landing page - no auth required
 */
export async function GET(req: NextRequest) {
  try {
    // Get 4 random terms from different categories for display
    const terms = await prisma.seoTerm.findMany({
      take: 4,
      include: {
        glossary: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        id: 'asc'
      }
    });

    // Return simplified terms without sensitive data
    const publicTerms = terms.map((term: any) => ({
      term: term.term,
      definition: term.definition,
      glossary: term.glossary
    }));

    return NextResponse.json(publicTerms);
  } catch (error) {
    console.error('Error fetching public example terms:', error);
    return NextResponse.json(
      { error: 'Failed to fetch example terms' },
      { status: 500 }
    );
  }
}
