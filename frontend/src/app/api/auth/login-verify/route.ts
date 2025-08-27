import { NextRequest, NextResponse } from 'next/server';
import { otpStore } from '@/utils/otpStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, otp } = body;

    if (!email || !otp) {
      return NextResponse.json(
        { msg: 'Email and OTP are required' },
        { status: 400 }
      );
    }

    // Verify OTP using the shared store
    const result = otpStore.verifyOTP(email, otp);
    
    if (!result.valid) {
      return NextResponse.json(
        { msg: result.message || 'OTP verification failed' },
        { status: 400 }
      );
    }

    // OTP is valid - create user session
    const userData = result.userData!;
    
    // Generate a simple token
    const token = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Clean up the OTP
    otpStore.removeOTP(email);

    // In a real app, you'd save the user to a database here
    // For demo purposes, we'll just return the user data
    
    return NextResponse.json({
      msg: 'OTP verified successfully',
      token,
      user: {
        id: Date.now(), // Simple ID generation
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        region: userData.region,
        avatar: '👤',
        rank: 1
      }
    }, { status: 200 });

  } catch (error) {
    console.error('OTP verification error:', error);
    return NextResponse.json(
      { msg: 'Internal server error' },
      { status: 500 }
    );
  }
}
