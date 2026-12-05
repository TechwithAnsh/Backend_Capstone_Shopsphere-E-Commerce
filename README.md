# ShopSphere — Full-Stack E-Commerce Platform (MERN Capstone)

**Developed by:** Ansh Kumar  
**Domain:** Project 03 — E-Commerce Platform (Full-Stack Web Application)

## Tech Stack
- **Frontend:** React.js (Vite), React Router DOM, Tailwind CSS, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, JWT, bcryptjs
- **Database:** MongoDB Atlas + Mongoose

## Environment Variables
Create `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://techanshkumar28_db_user:RNF3JxC8P4j52SFH@cluster0.c4sizoi.mongodb.net/shopsphere?retryWrites=true&w=majority
JWT_SECRET=shopsphere_secret_key_2026
CLIENT_URL=http://localhost:5173
```

Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

## Demo Credentials (after running `npm run seed` in `server/`)
- **Admin:** `admin@shopsphere.com` / `Admin@123`
- **Customer:** `ansh@customer.com` / `Customer@123`
