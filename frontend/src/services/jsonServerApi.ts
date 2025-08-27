import axios from 'axios';

// Create axios instance for JSON Server
const jsonServerApi = axios.create({
  baseURL: 'http://localhost:5000',
  timeout: 10000,
});

// API service for JSON Server
export const jsonServerService = {
  // Users
  getUsers: () => jsonServerApi.get('/users'),
  getUser: (id: number) => jsonServerApi.get(`/users/${id}`),
  
  // Water Usage
  getWaterUsage: () => jsonServerApi.get('/waterUsage'),
  getUserWaterUsage: (userId: number) => jsonServerApi.get(`/waterUsage?userId=${userId}`),
  getWaterUsageByRegion: (region: string) => jsonServerApi.get(`/waterUsage?region=${region}`),
  
  // Admin
  getAdmin: () => jsonServerApi.get('/admin'),
  
  // Helper method to calculate user stats
  getUserStats: async (userId: number) => {
    try {
      const response = await jsonServerApi.get(`/waterUsage?userId=${userId}`);
      const usages = response.data;
      
      if (!usages || usages.length === 0) {
        return { totalUsage: 0, avgDailyUsage: 0, entries: 0 };
      }
      
      const totalUsage = usages.reduce((sum: number, usage: any) => sum + usage.waterUsed, 0);
      const avgDailyUsage = totalUsage / usages.length;
      
      return {
        totalUsage,
        avgDailyUsage: Math.round(avgDailyUsage * 100) / 100,
        entries: usages.length
      };
    } catch (error) {
      console.error('Error fetching user stats:', error);
      return { totalUsage: 0, avgDailyUsage: 0, entries: 0 };
    }
  },
  
  // Helper method to get region stats
  getRegionStats: async (region: string) => {
    try {
      const [usersResponse, waterUsageResponse] = await Promise.all([
        jsonServerApi.get(`/users?region=${region}`),
        jsonServerApi.get(`/waterUsage?region=${region}`)
      ]);
      
      const users = usersResponse.data;
      const waterUsages = waterUsageResponse.data;
      
      if (!users || users.length === 0) {
        return { totalUsers: 0, totalWaterUsage: 0, avgWaterUsage: 0 };
      }
      
      const totalUsers = users.length;
      const totalWaterUsage = waterUsages.reduce((sum: number, usage: any) => sum + usage.waterUsed, 0);
      const avgWaterUsage = totalWaterUsage / totalUsers;
      
      return {
        totalUsers,
        totalWaterUsage,
        avgWaterUsage: Math.round(avgWaterUsage * 100) / 100
      };
    } catch (error) {
      console.error('Error fetching region stats:', error);
      return { totalUsers: 0, totalWaterUsage: 0, avgWaterUsage: 0 };
    }
  }
};

export default jsonServerApi;
