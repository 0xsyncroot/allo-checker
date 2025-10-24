import { NextRequest, NextResponse } from 'next/server';
import { connectWallet, getPoints } from '@/lib/upshot-api';
import { WalletResult } from '@/lib/types';

async function checkWalletPoints(address: string): Promise<WalletResult> {
  try {
    const connectResponse = await connectWallet(address);
    const userId = connectResponse.data.id;
    const pointsResponse = await getPoints(userId);
    
    return {
      address,
      success: true,
      data: pointsResponse.data,
    };
  } catch (error) {
    return {
      address,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function processBatch(addresses: string[]): Promise<WalletResult[]> {
  const results: WalletResult[] = [];
  const batchSize = 5;
  
  for (let i = 0; i < addresses.length; i += batchSize) {
    const batch = addresses.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(address => checkWalletPoints(address))
    );
    results.push(...batchResults);
  }
  
  return results;
}

export async function POST(request: NextRequest) {
  try {
    const { addresses } = await request.json();
    
    if (!Array.isArray(addresses) || addresses.length === 0) {
      return NextResponse.json(
        { error: 'Invalid addresses format' },
        { status: 400 }
      );
    }

    const results = await processBatch(addresses);
    
    return NextResponse.json({ results });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

