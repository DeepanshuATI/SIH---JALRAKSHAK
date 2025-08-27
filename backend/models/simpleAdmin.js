// Simple admin model with hardcoded credentials
// No database required

const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
  role: 'admin'
};

export const validateAdminCredentials = (username, password) => {
  return username === ADMIN_CREDENTIALS.username && 
         password === ADMIN_CREDENTIALS.password;
};

export const getAdminInfo = () => {
  return {
    username: ADMIN_CREDENTIALS.username,
    role: ADMIN_CREDENTIALS.role
  };
};

export default ADMIN_CREDENTIALS;
