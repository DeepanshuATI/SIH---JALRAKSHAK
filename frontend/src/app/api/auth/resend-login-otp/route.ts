import { NextRequest, NextResponse } from 'next/server';
import { otpStore } from '@/utils/otpStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    // Enhanced validation
    if (!email) {
      return NextResponse.json(
        { msg: 'Email is required' },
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

    try {
      // Check if there's existing user data for this email
      const existingData = otpStore.getOTP(email);
      
      if (!existingData) {
        return NextResponse.json(
          { msg: 'No registration found for this email. Please register first.' },
          { status: 400 }
        );
      }

      // Check if OTP was recently sent (prevent spam)
      const timeSinceLastOTP = Date.now() - (existingData.expires - 5 * 60 * 1000);
      if (timeSinceLastOTP < 30 * 1000) { // 30 seconds cooldown
        return NextResponse.json(
          { msg: 'Please wait 30 seconds before requesting another OTP.' },
          { status: 429 }
        );
      }

      // Generate a new OTP
      const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
      
      try {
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

      } catch (otpError) {
        console.error('Error storing new OTP:', otpError);
        return NextResponse.json(
          { msg: 'Failed to generate new OTP. Please try again.' },
          { status: 500 }
        );
      }

    } catch (otpError) {
      console.error('Error processing resend request:', otpError);
      return NextResponse.json(
        { msg: 'Failed to process resend request. Please try again.' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Resend OTP error:', error);
    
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
