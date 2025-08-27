// Enhanced OTP storage with persistence and fallback mechanisms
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
  private readonly STORAGE_KEY = 'jalrakshak_otp_store';
  private readonly CLEANUP_INTERVAL = 2 * 60 * 1000; // 2 minutes

  constructor() {
    this.loadFromStorage();
    this.startCleanup();
  }

  // Load OTPs from localStorage on initialization
  private loadFromStorage(): void {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          // Only load non-expired OTPs
          const now = Date.now();
          for (const [email, data] of Object.entries(parsed)) {
            if (data.expires > now) {
              this.store.set(email, data as OTPData);
            }
          }
        }
      }
    } catch (error) {
      console.warn('Failed to load OTPs from storage:', error);
    }
  }

  // Save OTPs to localStorage
  private saveToStorage(): void {
    try {
      if (typeof window !== 'undefined') {
        const data = Object.fromEntries(this.store);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
      }
    } catch (error) {
      console.warn('Failed to save OTPs to storage:', error);
    }
  }

  // Store OTP for an email with enhanced validation
  setOTP(email: string, otp: string, userData: OTPData['userData']): void {
    try {
      if (!email || !otp || !userData) {
        throw new Error('Invalid OTP data');
      }

      const expires = Date.now() + 5 * 60 * 1000; // 5 minutes expiry
      this.store.set(email, { otp, expires, userData });
      this.saveToStorage();
      
      console.log(`OTP stored for ${email}: ${otp} (expires in 5 minutes)`);
    } catch (error) {
      console.error('Error storing OTP:', error);
      throw new Error('Failed to store OTP');
    }
  }

  // Get OTP data for an email with validation
  getOTP(email: string): OTPData | undefined {
    try {
      if (!email) return undefined;
      
      const data = this.store.get(email);
      if (data && Date.now() > data.expires) {
        // Clean up expired OTP
        this.store.delete(email);
        this.saveToStorage();
        return undefined;
      }
      return data;
    } catch (error) {
      console.error('Error getting OTP:', error);
      return undefined;
    }
  }

  // Verify OTP with enhanced error handling
  verifyOTP(email: string, otp: string): { valid: boolean; userData?: OTPData['userData']; message?: string } {
    try {
      if (!email || !otp) {
        return { valid: false, message: 'Email and OTP are required.' };
      }

      const data = this.store.get(email);
      
      if (!data) {
        return { valid: false, message: 'OTP not found. Please request a new one.' };
      }

      // Check if OTP has expired
      if (Date.now() > data.expires) {
        this.store.delete(email);
        this.saveToStorage();
        return { valid: false, message: 'OTP has expired. Please request a new one.' };
      }

      // Verify OTP
      if (data.otp !== otp) {
        return { valid: false, message: 'Invalid OTP. Please try again.' };
      }

      // OTP is valid
      return { valid: true, userData: data.userData };
    } catch (error) {
      console.error('Error verifying OTP:', error);
      return { valid: false, message: 'OTP verification failed. Please try again.' };
    }
  }

  // Remove OTP after successful verification
  removeOTP(email: string): void {
    try {
      if (email) {
        this.store.delete(email);
        this.saveToStorage();
      }
    } catch (error) {
      console.error('Error removing OTP:', error);
    }
  }

  // Clean up expired OTPs
  cleanup(): void {
    try {
      const now = Date.now();
      let cleaned = 0;
      
      for (const [email, data] of this.store.entries()) {
        if (now > data.expires) {
          this.store.delete(email);
          cleaned++;
        }
      }
      
      if (cleaned > 0) {
        this.saveToStorage();
        console.log(`Cleaned up ${cleaned} expired OTPs`);
      }
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }

  // Get store size for debugging
  getSize(): number {
    return this.store.size;
  }

  // Get store status for debugging
  getStatus(): { size: number; emails: string[]; expired: number } {
    const now = Date.now();
    const emails = Array.from(this.store.keys());
    const expired = emails.filter(email => {
      const data = this.store.get(email);
      return data && now > data.expires;
    }).length;

    return { size: this.store.size, emails, expired };
  }

  // Start automatic cleanup
  private startCleanup(): void {
    if (typeof window !== 'undefined') {
      setInterval(() => {
        this.cleanup();
      }, this.CLEANUP_INTERVAL);
    }
  }

  // Emergency cleanup - remove all OTPs
  emergencyCleanup(): void {
    try {
      this.store.clear();
      this.saveToStorage();
      console.log('Emergency cleanup completed');
    } catch (error) {
      console.error('Error during emergency cleanup:', error);
    }
  }
}

// Export a singleton instance
export const otpStore = new OTPStore();

// Export cleanup function for manual use
export const cleanupOTPs = () => otpStore.cleanup();
export const getOTPStatus = () => otpStore.getStatus();
export const emergencyOTPCleanup = () => otpStore.emergencyCleanup();
