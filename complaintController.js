import { Complaint } from '../models/Complaint.js';
import { ActivityLog } from '../models/ActivityLog.js';
import {
  uploadBase64ImageToCloudinary,
  uploadBufferToCloudinary,
  deleteImageFromCloudinary,
  isBase64Image,
  isRemoteUrl,
  ImageValidationError,
} from '../utils/imageUpload.js';

/**
 * Resolves the incoming `image` field from a complaint create/edit request
 * into a Cloudinary URL + public_id pair.
 *  - Already a Cloudinary/http(s) URL -> leave untouched (no re-upload).
 *  - A base64 data URI (current StudentComplaintForm.jsx flow) -> upload it.
 *  - Empty/undefined -> no image supplied.
 */
const resolveComplaintImage = async (image) => {
  if (!image) {
    return { url: '', publicId: '' };
  }
  if (isRemoteUrl(image)) {
    return { url: image, publicId: '' };
  }
  if (isBase64Image(image)) {
    const { url, publicId } = await uploadBase64ImageToCloudinary(image);
    return { url, publicId };
  }
  throw new ImageValidationError('Unrecognized image format. Expected a base64 image or an image URL.');
};

export const raiseComplaint = async (req, res) => {
  try {
    const { title, description, category, location, roomNumber, priority, image } = req.body;

    if (!title || !description || !category || !location) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, category, and location are required.',
      });
    }

    let resolvedImage;
    try {
      resolvedImage = await resolveComplaintImage(image);
    } catch (imgErr) {
      const status = imgErr instanceof ImageValidationError ? 400 : 502;
      return res.status(status).json({
        success: false,
        message: imgErr.message || 'Failed to upload complaint image to Cloudinary.',
      });
    }

    const newComplaint = new Complaint({
      title,
      description,
      category,
      location,
      roomNumber,
      priority: priority || 'Medium',
      image: resolvedImage.url,
      imagePublicId: resolvedImage.publicId,
      createdBy: req.user.email,
      createdByName: req.user.name,
      timeline: [
        {
          status: 'Pending',
          note: `Complaint raised by ${req.user.name}.`,
          timestamp: new Date()
        }
      ]
    });

    await newComplaint.save();

    // Log activity
    await ActivityLog.create({
      userEmail: req.user.email,
      userName: req.user.name,
      userRole: req.user.role,
      action: `${req.user.name} created Complaint ${newComplaint.id}`,
      complaintId: newComplaint.id,
    });

    return res.status(201).json({
      success: true,
      message: 'Complaint created successfully.',
      data: newComplaint,
    });
  }catch (error) {
  console.error("========== FULL ERROR ==========");
  console.error(error);
  console.error(error.stack);

  return res.status(500).json({
    success: false,
    message: error.message || 'Server error creating complaint.',
  });
  }
};

export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ createdBy: req.user.email }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      data: complaints,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error retrieving your complaints.',
    });
  }
};

export const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ id: req.params.id });
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    // Verify ownership or role
    if (req.user.role === 'Student' && complaint.createdBy !== req.user.email) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this complaint.',
      });
    }

    return res.status(200).json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error retrieving complaint.',
    });
  }
};

export const editComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ id: req.params.id });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    // Only creator student can edit
    if (complaint.createdBy !== req.user.email) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this complaint.',
      });
    }

    // Only Pending complaints can be edited
    if (complaint.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Only Pending complaints can be modified.',
      });
    }

    const { title, description, category, location, roomNumber, priority, image } = req.body;

    if (title) complaint.title = title;
    if (description) complaint.description = description;
    if (category) complaint.category = category;
    if (location) complaint.location = location;
    if (roomNumber !== undefined) complaint.roomNumber = roomNumber;
    if (priority) complaint.priority = priority;

    if (image !== undefined && image !== complaint.image) {
      let resolvedImage;
      try {
        resolvedImage = await resolveComplaintImage(image);
      } catch (imgErr) {
        const status = imgErr instanceof ImageValidationError ? 400 : 502;
        return res.status(status).json({
          success: false,
          message: imgErr.message || 'Failed to upload complaint image to Cloudinary.',
        });
      }

      // Clean up the old Cloudinary asset now that it's being replaced.
      const oldPublicId = complaint.imagePublicId;
      complaint.image = resolvedImage.url;
      complaint.imagePublicId = resolvedImage.publicId;
      if (oldPublicId) {
        await deleteImageFromCloudinary(oldPublicId);
      }
    }

    complaint.timeline.push({
      status: 'Pending',
      note: 'Complaint details updated by student.',
      timestamp: new Date()
    });

    complaint.updatedAt = new Date();
    await complaint.save();

    // Log activity
    await ActivityLog.create({
      userEmail: req.user.email,
      userName: req.user.name,
      userRole: req.user.role,
      action: `${req.user.name} updated Complaint ${complaint.id}`,
      complaintId: complaint.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Complaint updated successfully.',
      data: complaint,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error editing complaint.',
    });
  }
};

export const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ id: req.params.id });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    // Only creator student can delete
    if (complaint.createdBy !== req.user.email) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this complaint.',
      });
    }

    // Only Pending complaints can be deleted
    if (complaint.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Only Pending complaints can be deleted.',
      });
    }

    await Complaint.deleteOne({ id: req.params.id });

    // Remove the associated image from Cloudinary so storage doesn't
    // accumulate orphaned assets for deleted complaints.
    if (complaint.imagePublicId) {
      await deleteImageFromCloudinary(complaint.imagePublicId);
    }

    // Log activity
    await ActivityLog.create({
      userEmail: req.user.email,
      userName: req.user.name,
      userRole: req.user.role,
      action: `${req.user.name} deleted Complaint ${complaint.id}`,
      complaintId: complaint.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Complaint deleted successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error deleting complaint.',
    });
  }
};

/**
 * Dedicated file-upload endpoint: POST /api/complaints/upload-image
 * Accepts a multipart/form-data request with a single "image" file field
 * (see backend/middleware/upload.js), uploads it straight to Cloudinary,
 * and returns the resulting URL + publicId. A client can call this first
 * and then submit the returned URL as the `image` field on
 * POST/PUT /api/complaints, instead of sending a base64 string.
 */
export const uploadComplaintImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }

    const { url, publicId } = await uploadBufferToCloudinary(req.file.buffer);

    return res.status(201).json({
      success: true,
      message: 'Image uploaded successfully.',
      data: { url, publicId },
    });
  } catch (error) {
    const status = error instanceof ImageValidationError ? 400 : 502;
    return res.status(status).json({
      success: false,
      message: error.message || 'Server error uploading image to Cloudinary.',
    });
  }
};

export const getStudentDashboardStats = async (req, res) => {
  try {
    const total = await Complaint.countDocuments({ createdBy: req.user.email });
    const pending = await Complaint.countDocuments({ createdBy: req.user.email, status: 'Pending' });
    const inProgress = await Complaint.countDocuments({ createdBy: req.user.email, status: 'In Progress' });
    const resolved = await Complaint.countDocuments({ createdBy: req.user.email, status: 'Resolved' });

    return res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        inProgress,
        resolved,
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error retrieving dashboard stats.',
    });
  }
};
