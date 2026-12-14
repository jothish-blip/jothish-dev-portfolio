import { NextResponse } from 'next/server';
import { getPortfolioControls } from '@/lib/portfolio-config';

export const dynamic = 'force-dynamic';

export async function GET() {
  const controls = await getPortfolioControls();
  return NextResponse.json(controls);
}
