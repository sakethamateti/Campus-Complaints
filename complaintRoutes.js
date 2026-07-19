import express from 'express';
import { 
  raiseComplaint, 
  getMyComplaints, 
  getComplaintById, 
  editComplaint, 
  deleteComplaint,
  getStudentDashboardStats,
  uploadComplaintImage
} from '../controllers/complaintController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload, handleUploadErrors } from '../middleware/upload.js';

const router = express.Router();

router.post('/', protect, authorize('Student'), raiseComplaint);
router.get('/my', protect, authorize('Student'), getMyComplaints);
router.get('/stats', protect, authorize('Student'), getStudentDashboardStats);

// Dedicated Cloudinary file-upload endpoint (multipart/form-data, field name "image").
// Returns { url, publicId } which can then be passed as the `image` field
// on POST/PUT below. This is an additive endpoint alongside the existing
// base64-in-JSON flow already used by StudentComplaintForm.jsx.
router.post(
  '/upload-image',
  protect,
  authorize('Student'),
  upload.single('image'),
  handleUploadErrors,
  uploadComplaintImage
);

router.get('/:id', protect, getComplaintById);
router.put('/:id', protect, authorize('Student'), editComplaint);
router.delete('/:id', protect, authorize('Student'), deleteComplaint);

export default router;
