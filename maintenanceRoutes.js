import express from 'express';
import { 
  getAssignedComplaints, 
  updateComplaintStatus, 
  getMaintenanceDashboard,
  updateMaintenanceProfile
} from '../controllers/maintenanceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('Maintenance Staff'));

router.get('/dashboard', getMaintenanceDashboard);
router.get('/complaints', getAssignedComplaints);
router.put('/status/:id', updateComplaintStatus);
router.put('/profile', updateMaintenanceProfile);

export default router;
