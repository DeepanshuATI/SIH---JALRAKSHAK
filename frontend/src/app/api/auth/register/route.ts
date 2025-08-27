import { NextRequest, NextResponse } from 'next/server';
import { otpStore } from '@/utils/otpStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, region } = body;

    if (!name || !email || !phone || !region) {
      return NextResponse.json(
        { msg: 'All fields are required' },
        { status: 400 }
      );
    }

    // Generate a simple 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP with user data
    otpStore.setOTP(email, otp, { name, email, phone, region });

    // In a real app, you'd send this OTP via SMS/email
    // For demo purposes, we'll just return it
    console.log(`OTP for ${email}: ${otp}`);

    return NextResponse.json({
      msg: 'OTP sent successfully',
      email,
      // In production, don't return the OTP
      demoOtp: otp // Only for demo purposes
    }, { status: 200 });

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { msg: 'Internal server error' },
      { status: 500 }
    );
  }
}
