import { NextRequest, NextResponse } from 'next/server';
import { otpStore, getOTPStatus, cleanupOTPs } from '@/utils/otpStore';

export async function GET() {
  try {
    // This endpoint is for development debugging only
    // In production, this should be removed or protected
    
    const status = getOTPStatus();
    
    return NextResponse.json({
      message: 'OTP System Debug Info',
      timestamp: new Date().toISOString(),
      storeStatus: status,
      localStorage: typeof window !== 'undefined' ? 'Available' : 'Not Available',
      environment: process.env.NODE_ENV || 'development'
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Debug endpoint error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case 'cleanup':
        cleanupOTPs();
        return NextResponse.json({ message: 'OTP cleanup completed' });
      
      case 'status':
        const status = getOTPStatus();
        return NextResponse.json({ status });
      
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json(
      { error: 'Debug action failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
