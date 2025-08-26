import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';


const testUser = {
  name: 'Debug User',
  email: 'debug@test.com',
  phone: '+1234567890',
  password: 'password123'
};

async function debugLogin() {
  try {
    console.log('🔍 Debugging Login Process...\n');

    
    console.log('1. Checking server connection...');
    try {
      const healthCheck = await axios.get(`${BASE_URL.replace('/api', '')}/health`);
      console.log('✅ Server is running');
    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        console.log('❌ Server is not running on port 5000');
        console.log('💡 Start the server with: npm run dev');
        return;
      }
    }

    
    console.log('\n2. Registering test user...');
    try {
      const registerResponse = await axios.post(`${BASE_URL}/auth/register`, testUser);
      console.log('✅ Registration successful:', registerResponse.data.msg);
    } catch (error) {
      console.log('❌ Registration failed:', error.response?.data?.msg || error.message);
      if (error.response?.status === 400 && error.response?.data?.msg?.includes('already exists')) {
        console.log('ℹ️ User already exists, continuing...');
      } else {
        return;
      }
    }

    
    console.log('\n3. Attempting login...');
    try {
      const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
        email: testUser.email,
        password: testUser.password,
        channel: 'email'
      });
      console.log('✅ Login OTP sent:', loginResponse.data.msg);
      console.log('📱 OTP Method:', loginResponse.data.method);
      console.log('🔑 Temp Token received');
      
      
      console.log('\n4. Check the backend console for the OTP');
      console.log('💡 The OTP should be logged there');
      
    } catch (error) {
      console.log('❌ Login failed:', error.response?.data?.msg || error.message);
      console.log('📊 Status:', error.response?.status);
      console.log('📝 Response:', error.response?.data);
      
      if (error.response?.status === 500) {
        console.log('\n🔍 This looks like a server error. Check:');
        console.log('   - Is JWT_SECRET set in .env?');
        console.log('   - Are all dependencies installed?');
        console.log('   - Check backend console for errors');
      }
    }

  } catch (error) {
    console.error('❌ Debug failed:', error.message);
  }
}


debugLogin();



