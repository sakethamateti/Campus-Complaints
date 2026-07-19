import { Complaint } from '../models/Complaint.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { User } from '../models/User.js';
import bcrypt from 'bcryptjs';

export const getAssignedComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ assignedTo: req.user.email }).sort({ updatedAt: -1 });
    return res.status(200).json({
      success: true,
      data: complaints,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error retrieving assigned complaints.',
    });
  }
};

export const updateComplaintStatus = async (req, res) => {
  try {
    const { status, resolutionNotes } = req.body;
    const complaint = await Complaint.findOne({ id: req.params.id });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    // Check if assigned to this maintenance member
    if (complaint.assignedTo !== req.user.email) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized. This complaint is not assigned to you.',
      });
    }

    if (!['In Progress', 'Resolved'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Maintenance staff can only update status to In Progress or Resolved.',
      });
    }

    // Resolution notes are mandatory when resolving
    if (status === 'Resolved' && (!resolutionNotes || resolutionNotes.trim() === '')) {
      return res.status(400).json({
        success: false,
        message: 'Resolution notes are mandatory when marking complaint as Resolved.',
      });
    }

    complaint.status = status;
    if (status === 'Resolved') {
      complaint.resolutionNotes = resolutionNotes;
      complaint.resolvedAt = new Date();
    }

    complaint.timeline.push({
      status,
      note: status === 'Resolved' 
        ? `Marked as Resolved. Notes: ${resolutionNotes}`
        : `Status updated to In Progress.`,
      timestamp: new Date()
    });

    complaint.updatedAt = new Date();
    await complaint.save();

    // Log activity
    await ActivityLog.create({
      userEmail: req.user.email,
      userName: req.user.name,
      userRole: req.user.role,
      action: status === 'Resolved'
        ? `${req.user.name} resolved Complaint ${complaint.id}`
        : `${req.user.name} updated status of ${complaint.id} to In Progress`,
      complaintId: complaint.id,
    });

    return res.status(200).json({
      success: true,
      message: `Complaint status updated to ${status} successfully.`,
      data: complaint,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating complaint status.',
    });
  }
};

export const getMaintenanceDashboard = async (req, res) => {
  try {
    const assigned = await Complaint.countDocuments({ assignedTo: req.user.email });
    const completed = await Complaint.countDocuments({ assignedTo: req.user.email, status: 'Resolved' });
    const pending = await Complaint.countDocuments({ assignedTo: req.user.email, status: 'Assigned' }); // Assigned but not In Progress/Resolved

    return res.status(200).json({
      success: true,
      data: {
        assigned,
        completed,
        pending,
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error retrieving maintenance dashboard.',
    });
  }
};

export const updateMaintenanceProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const { name, phone, password, department } = req.body;

    if (name) user.name = name;
    if (phone) {
      const cleanedPhone = phone.replace(/[^0-9]/g, '');
      if (cleanedPhone.length !== 10) {
        return res.status(400).json({
          success: false,
          message: 'Phone number must be exactly 10 digits.',
        });
      }
      user.phone = phone;
    }
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }
    if (department) user.department = department;

    await user.save();

    const updatedUser = await User.findById(user._id).select('-password');

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating profile.',
    });
  }
};
