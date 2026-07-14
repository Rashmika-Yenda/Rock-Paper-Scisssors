import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

import sessionRoutes from './routes/sessions.js';
import rewardRoutes from './routes/rewards.js';
import adminRoutes from './routes/admin.js';
import AdminUser from './models/AdminUser.js';

// Load env variables
dotenv.config();

// Connect to Database
connectDB().then(() => {
    // Seed default admin if none exists
    AdminUser.countDocuments().then((count) => {
        if (count === 0) {
            AdminUser.create({
                username: 'admin',
                password: 'admin123'
            }).then(() => {
                console.log('Default admin user successfully seeded: user "admin", pass "admin123".');
            });
        }
    }).catch(err => console.error('Error seeding admin:', err));
});

const app = express();

// Middlewares
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/sessions', sessionRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/admin', adminRoutes);

// Main health-check route
app.use('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Nutri Challenge Game Server Running' });
});

// Port mapping
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
