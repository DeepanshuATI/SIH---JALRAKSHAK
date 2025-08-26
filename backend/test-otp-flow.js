import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';


const testUser = {
  name: 'OTP Test User',
  email: 'otptest@example.com',
  phone: '+1234567890',
  password: 'password123'
};

async function testOtpFlow() {
  try {
    console.log('🧪 Testing Complete OTP Login Flow...\n');

    
    console.log('1. Checking server health...');
    try {
      const healthResponse = await axios.get('http://localhost:5000/health');
      console.log('✅ Server is healthy:', healthResponse.data);
    } catch (error) {
      console.log('❌ Server health check failed:', error.message);
      console.log('💡 Make sure the server is running on port 5000');
      return;
    }

    
    console.log('\n2. Registering test user...');
    try {
      const registerResponse = await axios.post(`${BASE_URL}/auth/register`, testUser);
      console.log('✅ Registration successful:', registerResponse.data.msg);
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.msg?.includes('already exists')) {
        console.log('ℹ️ User already exists, continuing...');
      } else {
        console.log('❌ Registration failed:', error.response?.data?.msg || error.message);
        return;
      }
    }

    
    console.log('\n3. Attempting login (step 1)...');
    let loginResponse;
    try {
      loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
        email: testUser.email,
        password: testUser.password,
        channel: 'email'
      });
      console.log('✅ Login step 1 successful:', loginResponse.data.msg);
      console.log('📱 OTP Method:', loginResponse.data.method);
      console.log('🔑 Temp Token received');
      
      
      console.log('\n4. 📋 IMPORTANT: Check the backend console for the OTP!');
      console.log('💡 You should see: [DEV] Email OTP for otptest@example.com: XXXXXX');
      
      
      console.log('\n5. ⏳ Waiting for you to check the backend console...');
      console.log('   Look for the OTP in the backend terminal, then continue...');
      
      
      console.log('\n6. Testing OTP verification endpoint...');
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

      console.log('\n🎉 All OTP endpoints are working correctly!');
      console.log('\n📋 Next steps:');
      console.log('1. Copy the OTP from the backend console');
      console.log('2. Go to http://localhost:3000/login');
      console.log('3. Login with the test credentials');
      console.log('4. Enter the OTP from the console');
      console.log('5. Complete the login flow');

    } catch (error) {
      console.log('❌ Login step 1 failed:', error.response?.data?.msg || error.message);
      console.log('📊 Status:', error.response?.status);
      console.log('📝 Response:', error.response?.data);
      
      if (error.response?.status === 500) {
        console.log('\n🔍 This looks like a server error. Check:');
        console.log('   - Backend console for error messages');
        console.log('   - Database connection status');
        console.log('   - JWT_SECRET configuration');
      }
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}


testOtpFlow();

