// Simple in-memory OTP storage (for demo purposes)
// In production, this should be in a database
export interface OTPData {
  otp: string;
  expires: number;
  userData: {
    name: string;
    email: string;
    phone: string;
    region: string;
  };
}

class OTPStore {
  private store = new Map<string, OTPData>();

  // Store OTP for an email
  setOTP(email: string, otp: string, userData: OTPData['userData']): void {
    const expires = Date.now() + 5 * 60 * 1000; // 5 minutes expiry
    this.store.set(email, { otp, expires, userData });
  }

  // Get OTP data for an email
  getOTP(email: string): OTPData | undefined {
    return this.store.get(email);
  }

  // Verify OTP for an email
  verifyOTP(email: string, otp: string): { valid: boolean; userData?: OTPData['userData']; message?: string } {
    const data = this.store.get(email);
    
    if (!data) {
      return { valid: false, message: 'OTP not found. Please request a new one.' };
    }

    // Check if OTP has expired
    if (Date.now() > data.expires) {
      this.store.delete(email); // Clean up expired OTP
      return { valid: false, message: 'OTP has expired. Please request a new one.' };
    }

    // Verify OTP
    if (data.otp !== otp) {
      return { valid: false, message: 'Invalid OTP. Please try again.' };
    }

    // OTP is valid
    return { valid: true, userData: data.userData };
  }

  // Remove OTP after successful verification
  removeOTP(email: string): void {
    this.store.delete(email);
  }

  // Clean up expired OTPs
  cleanup(): void {
    const now = Date.now();
    for (const [email, data] of this.store.entries()) {
      if (now > data.expires) {
        this.store.delete(email);
      }
    }
  }

  // Get store size (for debugging)
  getSize(): number {
    return this.store.size;
  }
}

// Export a singleton instance
export const otpStore = new OTPStore();

// Clean up expired OTPs every 5 minutes
setInterval(() => {
  otpStore.cleanup();
}, 5 * 60 * 1000);
