import { NextRequest, NextResponse } from 'next/server';
import { otpStore } from '@/utils/otpStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, region } = body;

    // Enhanced validation
    if (!name || !email || !phone || !region) {
      return NextResponse.json(
        { msg: 'All fields are required' },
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

    // Phone format validation (basic)
    if (phone.length < 10) {
      return NextResponse.json(
        { msg: 'Please enter a valid phone number' },
        { status: 400 }
      );
    }

    // Check if OTP already exists for this email
    const existingOTP = otpStore.getOTP(email);
    if (existingOTP) {
      return NextResponse.json(
        { msg: 'OTP already sent. Please check your email or wait before requesting again.' },
        { status: 400 }
      );
    }

    // Generate a simple 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    try {
      // Store OTP with user data
      otpStore.setOTP(email, otp, { name, email, phone, region });

      // In a real app, you'd send this OTP via SMS/email
      // For demo purposes, we'll just return it
      console.log(`Registration OTP for ${email}: ${otp}`);

      return NextResponse.json({
        msg: 'OTP sent successfully',
        email,
        // In production, don't return the OTP
        demoOtp: otp // Only for demo purposes
      }, { status: 200 });

    } catch (otpError) {
      console.error('Error storing OTP:', otpError);
      return NextResponse.json(
        { msg: 'Failed to generate OTP. Please try again.' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Registration error:', error);
    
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
