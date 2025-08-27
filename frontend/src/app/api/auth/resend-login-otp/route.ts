import { NextRequest, NextResponse } from 'next/server';
import { otpStore } from '@/utils/otpStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { msg: 'Email is required' },
        { status: 400 }
      );
    }

    // Check if there's existing user data for this email
    const existingData = otpStore.getOTP(email);
    
    if (!existingData) {
      return NextResponse.json(
        { msg: 'No registration found for this email. Please register first.' },
        { status: 400 }
      );
    }

    // Generate a new OTP
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Update the stored OTP with new OTP but keep existing user data
    otpStore.setOTP(email, newOtp, existingData.userData);

    // In a real app, you'd send this OTP via SMS/email
    // For demo purposes, we'll just return it
    console.log(`New OTP for ${email}: ${newOtp}`);

    return NextResponse.json({
      msg: 'New OTP sent successfully',
      email,
      // In production, don't return the OTP
      demoOtp: newOtp // Only for demo purposes
    }, { status: 200 });

  } catch (error) {
    console.error('Resend OTP error:', error);
    return NextResponse.json(
      { msg: 'Internal server error' },
      { status: 500 }
    );
  }
}
