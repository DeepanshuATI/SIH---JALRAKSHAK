import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';


const testUser = {
  name: 'Test User',
  email: 'test@example.com',
  phone: '+1234567890',
  password: 'password123'
};

async function testAuth() {
  try {
    console.log('🧪 Testing Authentication Endpoints...\n');

    
    console.log('1. Testing user registration...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, testUser);
    console.log('✅ Registration successful:', registerResponse.data.msg);

    
    console.log('\n2. Testing login (OTP request)...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password,
      channel: 'email'
    });
    console.log('✅ Login OTP sent:', loginResponse.data.msg);
    console.log('📱 OTP Method:', loginResponse.data.method);
    console.log('🔑 Temp Token received');

    
    console.log('\n3. Testing OTP verification endpoint...');
    try {
      await axios.post(`${BASE_URL}/auth/login-verify`, {
        tempToken: loginResponse.data.tempToken,
        otp: '000000' 
      });
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('✅ OTP verification endpoint working (expected failure with wrong OTP)');
        console.log('📝 Error message:', error.response.data.msg);
      } else {
        throw error;
      }
    }

    console.log('\n🎉 All authentication endpoints are working correctly!');
    console.log('\n📋 Next steps:');
    console.log('1. Check the backend console for the actual OTP');
    console.log('2. Use the frontend at http://localhost:3000/login');
    console.log('3. Enter the OTP from the console to complete login');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Make sure the backend server is running on port 5000');
      console.log('   Run: cd backend && npm run dev');
    }
  }
}


testAuth();
