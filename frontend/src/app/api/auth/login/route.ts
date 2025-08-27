import { NextRequest, NextResponse } from 'next/server';
import { otpStore } from '@/utils/otpStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Simple validation - for demo purposes, accept any email with password "password123"
    // In a real app, you'd validate against stored user credentials
    if (!email || !password) {
      return NextResponse.json(
        { msg: 'Email and password are required' },
        { status: 400 }
      );
    }

    // For demo purposes, accept any login with password "password123"
    if (password === 'password123') {
      // Get user data from JSON server
      try {
        const userResponse = await fetch('http://localhost:5000/users');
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

      } catch (fetchError) {
        // If JSON server is not running, create a demo user
        const demoUser = {
          id: 1,
          name: email.split('@')[0] || 'Demo User',
          email: email,
          region: 'Nainital',
          avatar: '👤',
          rank: 1
        };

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
      }
    } else {
      return NextResponse.json(
        { msg: 'Invalid credentials. Use password: password123' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { msg: 'Internal server error' },
      { status: 500 }
    );
  }
}
