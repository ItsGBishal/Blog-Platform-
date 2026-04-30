# Full-Stack Blog Platform

A complete blog platform built with Node.js, Express.js, MongoDB, Mongoose, JWT authentication, React, Vite, and Tailwind CSS.

## Project Structure

```text
backend/   Express API, MongoDB models, auth, posts, comments
frontend/  React Vite app with Tailwind CSS
```

## Setup

1. Install dependencies from the project root:

```bash
npm install
```

2. Create the backend environment file:

```bash
cp .env.example backend/.env
```

3. Update `backend/.env` with your MongoDB connection string and JWT secret:

```env
MONGO_URI=mongodb://127.0.0.1:27017/blog_platform
JWT_SECRET=replace_with_a_long_random_secret
```

4. Start both backend and frontend development servers:

```bash
npm run dev
```

The backend runs on `http://localhost:5000`.
The frontend runs on `http://localhost:5173`.

## Useful Scripts

```bash
npm run dev
npm run dev:backend
npm run dev:frontend
npm start --workspace backend
```

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/posts`
- `GET /api/posts/:id`
- `POST /api/posts`
- `PUT /api/posts/:id`
- `DELETE /api/posts/:id`
- `GET /api/posts/:postId/comments`
- `POST /api/posts/:postId/comments`
- `DELETE /api/posts/:postId/comments/:commentId`
