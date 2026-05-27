# VideoTube

A Node.js and Express.js backend project built with MongoDB. This project provides APIs for user management, videos, playlists, comments, likes, tweets, subscriptions, and dashboard features.

## Tech Stack

* Node.js
* Express.js
* MongoDB & Mongoose
* JWT Authentication
* Cloudinary
* Multer
* Cookie Parser
* CORS

## Features

* User Authentication & Authorization
* Video Management APIs
* Playlist & Tweet APIs
* Like & Comment System
* Subscription Management
* Dashboard APIs
* File Upload Support

## Project Structure

```bash
src/
 ├── controllers/
 ├── models/
 ├── routes/
 ├── db/
 ├── middlewares/
 ├── utils/
 ├── app.js
 └── index.js
```


## Environment Variables

Create a `.env` file in the root directory and add:

```env
PORT=8000
MONGODB_URI=your_mongodb_uri
CORS_ORIGIN=*
ACCESS_TOKEN_SECRET=your_secret
REFRESH_TOKEN_SECRET=your_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## Run the Project

```bash
npm run dev
```

Server will start at:

```bash
http://localhost:8000
```

## API Base Route

```bash
/api/v1/users
```

## Author

Developed by Haider Jhalod
