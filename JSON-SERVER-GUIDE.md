# 🚀 **JSON SERVER SETUP FOR HACKATHON**

## ✨ **Why JSON Server for Hackathon?**

- ✅ **Zero Setup Time** - Start in seconds
- ✅ **No Database Installation** - Just a JSON file
- ✅ **RESTful API** - Full CRUD operations
- ✅ **Real-time Updates** - Auto-refresh on file changes
- ✅ **Perfect for Prototyping** - Quick iterations
- ✅ **No Complex Backend** - Focus on frontend features

## 🔧 **Setup Instructions**

### **1. Install JSON Server (Already Done)**
```bash
npm install -g json-server
```

### **2. Start JSON Server**
```bash
# Option 1: Using the batch file
start-json-server.bat

# Option 2: Direct command
json-server --watch db.json --port 5000

# Option 3: From backend directory
cd backend
npm start
```

## 🌐 **Available API Endpoints**

### **Users**
- `GET /api/users` - Get all users
- `GET /api/users/1` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/1` - Update user
- `DELETE /api/users/1` - Delete user

### **Regions**
- `GET /api/regions` - Get all regions
- `GET /api/regions/nainital` - Get specific region
- `GET /api/regions/nainital/leaderboard` - Get region leaderboard

### **Water Usage**
- `GET /api/waterUsage` - Get all water usage entries
- `GET /api/waterUsage?userId=1` - Get user's water usage
- `POST /api/waterUsage` - Add water usage entry
- `PUT /api/waterUsage/1` - Update water usage
- `DELETE /api/waterUsage/1` - Delete water usage

### **Complaints**
- `GET /api/complaints` - Get all complaints
- `GET /api/complaints?userId=1` - Get user's complaints
- `POST /api/complaints` - Create complaint
- `PUT /api/complaints/1` - Update complaint

### **Admin**
- `GET /api/admin` - Get admin info
- `POST /api/admin/login` - Admin login (custom endpoint)

## 📊 **Database Structure (db.json)**

```json
{
  "users": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "region": "nainital",
      "waterUsage": [...],
      "totalSaved": 450,
      "totalUsage": 200
    }
  ],
  "regions": [
    {
      "id": "nainital",
      "name": "Nainital",
      "users": 156,
      "waterUsage": 2847,
      "leaderboard": [...]
    }
  ],
  "waterUsage": [...],
  "complaints": [...],
  "admin": {
    "username": "admin",
    "password": "admin123",
    "role": "admin"
  }
}
```

## 🚀 **Quick Start Commands**

### **Start Server**
```bash
# From root directory
json-server --watch db.json --port 5000

# Or use the batch file
start-json-server.bat
```

### **Test API**
```bash
# Test health endpoint
curl http://localhost:5000/api/users

# Test regions
curl http://localhost:5000/api/regions

# Test admin
curl http://localhost:5000/api/admin
```

## 🎯 **Frontend Integration**

### **Use JSON Server API**
```typescript
import { jsonServerAPI } from '@/services/jsonServerApi';

// Get all users
const users = await jsonServerAPI.getUsers();

// Get region data
const region = await jsonServerAPI.getRegion('nainital');

// Add water usage
await jsonServerAPI.addWaterUsage({
  userId: 1,
  amountLiters: 100,
  notes: "Morning shower",
  date: "2024-01-15"
});
```

### **Admin Login**
```typescript
// Admin login with JSON server
const response = await jsonServerAPI.adminLogin({
  username: 'admin',
  password: 'admin123'
});
```

## 🔄 **Real-time Features**

- **Auto-refresh**: Database updates automatically when `db.json` changes
- **File watching**: JSON Server watches for file changes
- **Hot reload**: No need to restart server for data changes
- **Live updates**: Frontend can poll for real-time data

## 🛠️ **Customization Options**

### **Add Custom Routes**
```json
{
  "routes": {
    "/api/*": "/$1",
    "/api/stats": "/stats",
    "/api/leaderboard/:region": "/regions/:region/leaderboard"
  }
}
```

### **Add Middleware**
```javascript
// middleware/auth.js
module.exports = (req, res, next) => {
  // Custom authentication logic
  next();
};
```

### **Environment Variables**
```bash
# .env
JSON_SERVER_PORT=5000
JSON_SERVER_HOST=localhost
JSON_SERVER_WATCH=true
```

## 🎉 **Benefits for Hackathon**

1. **Speed**: Start coding immediately
2. **Simplicity**: No complex backend setup
3. **Flexibility**: Easy to modify data structure
4. **Real-time**: See changes instantly
5. **Focus**: Concentrate on frontend features
6. **Demo Ready**: Perfect for presentations
7. **Team Friendly**: Easy for all team members to use

## 🚨 **Limitations (Hackathon Context)**

- **No Real Authentication**: Simple token-based
- **No Database**: Data stored in JSON file
- **No Complex Queries**: Basic filtering only
- **No Production Ready**: Development/prototyping only
- **No Scalability**: Single file storage

## 📱 **Demo Features**

- **User Management**: CRUD operations on users
- **Region Analytics**: Real-time region statistics
- **Water Usage Tracking**: Add/update water consumption
- **Complaint System**: File and manage complaints
- **Admin Dashboard**: Region-wise analytics
- **Leaderboard**: Regional competition data

---

**🎯 Perfect for hackathons - Get your API running in seconds!**
