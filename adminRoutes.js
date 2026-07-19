import express from 'express';
import { 
  getAdminDashboard, 
  getAllComplaints, 
  assignComplaint, 
  getAllStudents, 
  getAllMaintenanceStaff, 
  deleteUser, 
  generateReports,
  addStudent,
  addStaff
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('Admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/complaints', getAllComplaints);
router.put('/assign/:id', assignComplaint);
router.get('/students', getAllStudents);
router.post('/students', addStudent);
router.get('/maintenance', getAllMaintenanceStaff);
router.post('/maintenance', addStaff);
router.delete('/users/:id', deleteUser);
router.get('/reports', generateReports);

export default router;
