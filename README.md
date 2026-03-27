# 🎓 RHS PRMS Backend API v2

Complete backend API for Ramnagar High School Professional Routine Management System with MongoDB sync support.

## 🚀 Features

- ✅ **MongoDB Integration** - Cloud database with real-time sync
- ✅ **JWT Authentication** - Secure user authentication
- ✅ **Exam Management** - Complete CRUD operations
- ✅ **Timetable API** - Schedule management
- ✅ **Hall Management** - Exam hall allocation
- ✅ **Multi-user Support** - Admin, Teacher, Viewer roles
- ✅ **Free Deployment** - Render.com + MongoDB Atlas free tiers

## 📊 Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB Atlas
- **Authentication:** JWT (jsonwebtoken)
- **Security:** bcryptjs for password hashing
- **CORS:** Enabled for cross-origin requests

## 🔗 Live API

**Base URL:** `https://rhs-prms-api-v2.onrender.com`

**Health Check:** `https://rhs-prms-api-v2.onrender.com/api/health`

## 📋 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token

### Exams
- `GET /api/exams` - Get all exams
- `POST /api/exams` - Create exam
- `PUT /api/exams/:id` - Update exam
- `DELETE /api/exams/:id` - Delete exam

### Timetables
- `GET /api/timetables/:examId` - Get timetable entries
- `POST /api/timetables` - Create timetable entry
- `PUT /api/timetables/:id` - Update entry
- `DELETE /api/timetables/:id` - Delete entry

### Halls
- `GET /api/halls` - Get all halls
- `POST /api/halls` - Create hall
- `PUT /api/halls/:id` - Update hall
- `DELETE /api/halls/:id` - Delete hall

### Classes, Subjects, Teachers, Students
- Similar CRUD endpoints for each resource

## 🔐 Environment Variables

Required environment variables for deployment:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
JWT_SECRET=your_secret_key_here
NODE_ENV=production
PORT=10000
```

## 🚀 Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Set environment variables in .env file
cp .env.template .env
# Edit .env with your credentials

# Start server
npm start

# Development with auto-reload
npm run dev
```

### Deployment on Render

1. Push code to GitHub
2. Connect repository to Render
3. Set environment variables
4. Deploy!

See `DEPLOY_NOW_GUIDE.md` for detailed instructions.

## 💰 Cost

- **MongoDB Atlas M0:** ₹0 (Free - 512MB)
- **Render Free Tier:** ₹0 (750 hours/month)
- **Total:** ₹0 Forever!

## 📝 License

MIT License - Feel free to use for educational purposes

## 👨‍💻 Developer

Developed by AHM RHS for Ramnagar High School

---

**Status:** ✅ Production Ready | **Database:** ✅ Connected | **Cost:** ₹0/month
