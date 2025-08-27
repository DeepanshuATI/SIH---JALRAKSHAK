import { NextRequest, NextResponse } from 'next/server';
import { otpStore } from '@/utils/otpStore';

export async function GET() {
  try {
    // This endpoint is for development debugging only
    // In production, this should be removed or protected
    
    return NextResponse.json({
      message: 'OTP Store Debug Info',
      storeSize: otpStore.getSize(),
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Debug endpoint error' },
      { status: 500 }
    );
  }
}
