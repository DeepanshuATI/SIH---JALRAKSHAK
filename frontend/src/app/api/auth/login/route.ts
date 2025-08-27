import { NextRequest, NextResponse } from 'next/server';
import { otpStore } from '@/utils/otpStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Enhanced validation
    if (!email || !password) {
      return NextResponse.json(
        { msg: 'Email and password are required' },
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

    // For demo purposes, accept any login with password "password123"
    if (password === 'password123') {
      // Check if OTP already exists for this email
      const existingOTP = otpStore.getOTP(email);
      if (existingOTP) {
        return NextResponse.json(
          { msg: 'OTP already sent. Please check your email or wait before requesting again.' },
          { status: 400 }
        );
      }

      // Get user data from JSON server
      try {
        const userResponse = await fetch('http://localhost:5000/users', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          // Add timeout to prevent hanging
          signal: AbortSignal.timeout(5000)
        });
        
        if (!userResponse.ok) {
          throw new Error(`HTTP ${userResponse.status}: ${userResponse.statusText}`);
        }
        
        const users = await userResponse.json();
        
        // Find user by email or create a demo user
        let user = users.find((u: any) => u.email === email);
        
        if (!user) {
          // Create a demo user if not found
          user = {
            id: users.length + 1,
            name: email.split('@')[0] || 'Demo User',
            email: email,
            region: 'Nainital',
            avatar: '👤',
            rank: 1
          };
        }

        // Generate OTP for login verification
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        try {
          // Store OTP with user data for verification
          otpStore.setOTP(email, otp, {
            name: user.name,
            email: user.email,
            phone: user.phone || 'N/A',
            region: user.region
          });

          // In a real app, you'd send this OTP via SMS/email
          // For demo purposes, we'll just return it
          console.log(`Login OTP for ${email}: ${otp}`);

          return NextResponse.json({
            msg: 'OTP sent for login verification',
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

      } catch (fetchError) {
        console.warn('JSON server not accessible, using demo mode:', fetchError);
        
        // If JSON server is not running, create a demo user
        const demoUser = {
          id: 1,
          name: email.split('@')[0] || 'Demo User',
          email: email,
          region: 'Nainital',
          avatar: '👤',
          rank: 1
        };

        try {
          // Generate OTP for demo user
          const otp = Math.floor(100000 + Math.random() * 900000).toString();
          
          otpStore.setOTP(email, otp, {
            name: demoUser.name,
            email: demoUser.email,
            phone: 'N/A',
            region: demoUser.region
          });

          console.log(`Demo login OTP for ${email}: ${otp}`);

          return NextResponse.json({
            msg: 'OTP sent for login verification (demo mode)',
            email,
            demoOtp: otp
          }, { status: 200 });

        } catch (otpError) {
          console.error('Error storing demo OTP:', otpError);
          return NextResponse.json(
            { msg: 'Failed to generate OTP. Please try again.' },
            { status: 500 }
          );
        }
      }
    } else {
      return NextResponse.json(
        { msg: 'Invalid credentials. Use password: password123' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Login error:', error);
    
    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { msg: 'Invalid request format' },
        { status: 400 }
      );
    }
    
    // Handle timeout errors
    if (error instanceof Error && error.name === 'TimeoutError') {
      return NextResponse.json(
        { msg: 'Request timeout. Please try again.' },
        { status: 408 }
      );
    }
    
    return NextResponse.json(
      { msg: 'Internal server error. Please try again.' },
      { status: 500 }
    );
  }
}
