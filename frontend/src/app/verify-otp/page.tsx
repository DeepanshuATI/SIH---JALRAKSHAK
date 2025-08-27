'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';

interface VerifyOTPProps {
  searchParams: {
    email?: string;
    phone?: string;
    from?: string;
  };
}

export default function VerifyOTP({ searchParams }: VerifyOTPProps) {
  const router = useRouter();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);
  const [demoOtp, setDemoOtp] = useState('');

  const email = searchParams.email;
  const phone = searchParams.phone;
  const from = searchParams.from;

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return; // Only allow single digit
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpString = otp.join('');
    
    if (otpString.length !== 6) {
      setError('Please enter a 6-digit OTP');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const endpoint = '/api/auth/login-verify';
      const requestBody = {
        email: email,
        otp: otpString
      };
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok) {
        // Store user data and token
        localStorage.setItem('token', data.token);
        localStorage.setItem('userData', JSON.stringify(data.user));
        
        // Redirect based on where user came from
        if (from === 'signup') {
          router.push('/dashboard?message=Account created successfully! Welcome to JalRakshak.');
        } else {
          router.push('/dashboard?message=Login successful! Welcome back.');
        }
      } else {
        setError(data.msg || 'OTP verification failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!canResend) return;
    
    setIsLoading(true);
    setError('');

    try {
      const endpoint = '/api/auth/resend-login-otp';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setDemoOtp(data.demoOtp);
        setTimeLeft(300);
        setCanResend(false);
        setError('');
      } else {
        setError(data.msg || 'Failed to resend OTP');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!email) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 to-blue-100">
        <div className="text-center">
          <div className="text-2xl text-red-600 mb-4">Invalid Request</div>
          <div className="text-gray-600 mb-4">Email parameter is required</div>
          <button
            onClick={() => router.push('/signup')}
            className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700"
          >
            Go to Signup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-blue-900/70 via-blue-800/60 to-cyan-700/80" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md mx-auto bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border border-cyan-200/40 p-6"
      >
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto bg-gradient-to-b from-cyan-400 to-blue-600 rounded-full flex items-center justify-center shadow-xl mb-3">
            <span className="text-white text-2xl">🔐</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Verify OTP</h1>
          <p className="text-sm text-gray-600">
            {from === 'signup' ? 'Complete your registration' : 'Verify your login'}
          </p>
          <p className="text-xs text-gray-500 mt-1">{email}</p>
        </div>

        {/* Demo OTP Display (for development only) */}
        {demoOtp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-cyan-50 border border-cyan-200 text-cyan-700 px-4 py-3 rounded-lg text-sm mb-4 text-center"
          >
            <strong>Demo OTP:</strong> {demoOtp}
            <br />
            <small>This is only shown for development purposes</small>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
              Enter the 6-digit OTP sent to your email
            </label>
            <div className="flex justify-center space-x-2">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-12 text-center text-lg font-semibold border-2 border-cyan-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  placeholder="0"
                />
              ))}
            </div>
          </div>

          <div className="text-center">
            <button
              type="submit"
              disabled={isLoading || otp.join('').length !== 6}
              className="w-full py-3 px-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-lg hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <div className="text-sm text-gray-600 mb-2">
            {timeLeft > 0 ? (
              <span>Resend OTP in {formatTime(timeLeft)}</span>
            ) : (
              <span>OTP expired</span>
            )}
          </div>
          
          <button
            onClick={handleResendOTP}
            disabled={!canResend || isLoading}
            className="text-cyan-600 hover:text-cyan-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Resend OTP
          </button>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => router.push(from === 'signup' ? '/signup' : '/login')}
            className="text-gray-600 hover:text-gray-700 text-sm"
          >
            ← Back to {from === 'signup' ? 'Signup' : 'Login'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
