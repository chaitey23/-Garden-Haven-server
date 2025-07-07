# 🌿 Garden Haven - Gardening Community & Resource Hub (Server)

🔗 **Server Hosted URL:** [https://gardening-hub-server-ten.vercel.app/](https://gardening-hub-server-ten.vercel.app/)

## 📜 Project Description
This is the Express.js-based backend server for the **Garden Haven** platform. It manages CRUD operations for garden tips, serves featured gardeners and trending tips, and updates like counts in MongoDB.

## 🚀 Features
- 🌿 CRUD operations for garden tips (Add, Read, Update, Delete)
- 🌱 Filter public tips & difficulty level
- 💖 Like tip and increase like count in DB
- 👨‍🌾 Serve active gardeners from DB
- 🔒 CORS and environment security enabled

## 📁 API Endpoints
```http
GET /tips - Get all public tips
GET /tips/:id - Get tip by ID
POST /tips - Create new tip
PUT /tips/:id - Update tip
PATCH /tips/:id/like - Increase like count
DELETE /tips/:id - Delete tip

GET /gardeners - Get all gardeners
GET /featured-gardeners - Get 6 active gardeners
```

## ⚙️ Technologies Used
- Express.js
- MongoDB with Native Driver
- CORS, dotenv
- Vercel Deployment

## 🗄️ MongoDB Collections
- `gardeners`
- `tips`

## 📁 Environment Variables (Use `.env`)
```env
PORT=3000
MONGODB_URI=your_mongodb_uri
```

> ⚠️ Do not push `.env` to GitHub. Add it to `.gitignore`.

## 🧪 Testing
Use Postman or Thunder Client to test the endpoints locally before deploying.

## 📦 Deployment
- Hosted on: **Vercel**
- Server starts with: `node index.js`