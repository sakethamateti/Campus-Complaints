import express from 'express';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import complaintRoutes from './complaintRoutes.js';
import maintenanceRoutes from './maintenanceRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/complaints', complaintRoutes);
router.use('/maintenance', maintenanceRoutes);
router.use('/admin', adminRoutes);

export default router;
