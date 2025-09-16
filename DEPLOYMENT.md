# MyRigBuilder Deployment Guide

## Quick Start (Development)

1. **Clone and Install**
   \`\`\`bash
   git clone <your-repo-url>
   cd myrigbuilder
   npm install
   \`\`\`

2. **Environment Setup**
   Create `.env.local`:
   \`\`\`env
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   \`\`\`

3. **Run the Application**
   \`\`\`bash
   npm run dev
   \`\`\`
   Visit http://localhost:3000

## Production Deployment

### Option 1: Vercel (Recommended)

1. **Deploy to Vercel**
   \`\`\`bash
   npm i -g vercel
   vercel
   \`\`\`

2. **Add Environment Variables in Vercel Dashboard**
   - `JWT_SECRET`: A secure random string

3. **Your app will be live at your Vercel URL**

### Option 2: Other Platforms

The app works on any platform that supports Next.js:
- Netlify
- Railway
- Render
- AWS Amplify

## Demo Accounts

- **Admin**: admin@myrigbuilder.com / password
- **User**: user@example.com / password

## Features

✅ PC Component Configurator  
✅ User Authentication (JWT)  
✅ Build Saving & Management  
✅ Admin Dashboard  
✅ Real-time Pricing  
✅ Responsive Design  

## API Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration  
- `GET /api/components` - Get components (with type filter)
- `POST /api/components` - Add component (admin only)
- `GET /api/builds` - Get user builds
- `POST /api/builds` - Save build

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Authentication**: JWT with localStorage
- **Database**: In-memory (easily replaceable with MongoDB/PostgreSQL)
