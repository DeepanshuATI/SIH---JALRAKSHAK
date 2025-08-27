import { NextRequest, NextResponse } from 'next/server';
import { otpStore } from '@/utils/otpStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, otp } = body;

    // Enhanced validation
    if (!email || !otp) {
      return NextResponse.json(
        { msg: 'Email and OTP are required' },
        { status: 400 }
      );
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { msg: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    // OTP format validation
    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { msg: 'Please enter a valid 6-digit OTP' },
        { status: 400 }
      );
    }

    try {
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
      
      // Generate a secure token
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

    } catch (otpError) {
      console.error('OTP verification error:', otpError);
      return NextResponse.json(
        { msg: 'OTP verification failed. Please try again.' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('OTP verification route error:', error);
    
    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { msg: 'Invalid request format' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { msg: 'Internal server error. Please try again.' },
      { status: 500 }
    );
  }
}
