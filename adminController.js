import { Complaint } from '../models/Complaint.js';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import bcrypt from 'bcryptjs';

export const getAdminDashboard = async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const pending = await Complaint.countDocuments({ status: 'Pending' });
    const inProgress = await Complaint.countDocuments({ status: 'In Progress' });
    const resolved = await Complaint.countDocuments({ status: 'Resolved' });
    const closed = await Complaint.countDocuments({ status: 'Closed' });

    const totalStudents = await User.countDocuments({ role: 'Student' });
    const totalStaff = await User.countDocuments({ role: 'Maintenance Staff' });

    return res.status(200).json({
      success: true,
      data: {
        totalComplaints,
        pending,
        inProgress,
        resolved,
        closed,
        studentsCount: totalStudents,
        staffCount: totalStaff,
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error retrieving admin dashboard.',
    });
  }
};

export const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      data: complaints,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error retrieving all complaints.',
    });
  }
};

export const assignComplaint = async (req, res) => {
  try {
    const { staffEmail, priority } = req.body;
    const complaint = await Complaint.findOne({ id: req.params.id });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    const staffMember = await User.findOne({ email: staffEmail, role: 'Maintenance Staff' });
    if (!staffMember) {
      return res.status(400).json({
        success: false,
        message: 'Specified staff member not found or is not registered as Maintenance Staff.',
      });
    }

    const isFirstAssignment = complaint.status === 'Pending';
    const newStatus = isFirstAssignment ? 'Assigned' : complaint.status;

    complaint.status = newStatus;
    complaint.assignedTo = staffMember.email;
    complaint.assignedToName = staffMember.name;
    if (priority) {
      complaint.priority = priority;
    }

    const note = isFirstAssignment 
      ? `Assigned to ${staffMember.name} with ${complaint.priority} priority by Admin.`
      : `Reassigned / Priority updated. Now assigned to ${staffMember.name} with ${complaint.priority} priority.`;

    complaint.timeline.push({
      status: newStatus,
      note,
      timestamp: new Date()
    });

    complaint.updatedAt = new Date();
    await complaint.save();

    // Log activity
    await ActivityLog.create({
      userEmail: req.user.email,
      userName: req.user.name,
      userRole: req.user.role,
      action: `Admin assigned ${complaint.id} to ${staffMember.name}`,
      complaintId: complaint.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Complaint assigned successfully.',
      data: complaint,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error assigning complaint.',
    });
  }
};

export const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'Student' }).select('-password').sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      data: students,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error retrieving students.',
    });
  }
};

export const getAllMaintenanceStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: 'Maintenance Staff' }).select('-password').sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      data: staff,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error retrieving maintenance staff.',
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    let user = null;

    if (id && id.includes('@')) {
      user = await User.findOne({ email: id.toLowerCase() });
    } else {
      user = await User.findById(id);
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (user.role === 'Admin') {
      return res.status(400).json({
        success: false,
        message: 'Admin accounts cannot be deleted.',
      });
    }

    await User.deleteOne({ _id: user._id });

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error deleting user.',
    });
  }
};

export const generateReports = async (req, res) => {
  try {
    // Collect stats for reporting
    const categoryBreakdown = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    const statusBreakdown = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const logs = await ActivityLog.find().sort({ timestamp: -1 }).limit(100);

    return res.status(200).json({
      success: true,
      data: {
        categoryBreakdown,
        statusBreakdown,
        activityLogs: logs,
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error generating reports.',
    });
  }
};

export const addStudent = async (req, res) => {
  try {
    const { name, email, rollNumber, phone, department, hostel, room } = req.body;

    if (!name || !email || !rollNumber || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, roll number, and phone are required.',
      });
    }

    const emailExists = await User.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: 'Email address already registered.',
      });
    }

    const hashedPassword = await bcrypt.hash('password123', 10);

    const student = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role: 'Student',
      department,
      rollNumber,
      hostel,
      room,
    });

    return res.status(201).json({
      success: true,
      message: 'Student added successfully.',
      data: student,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error adding student.',
    });
  }
};

export const addStaff = async (req, res) => {
  try {
    const { name, email, phone, department } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and phone are required.',
      });
    }

    const emailExists = await User.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: 'Email address already registered.',
      });
    }

    const hashedPassword = await bcrypt.hash('password123', 10);

    const staff = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role: 'Maintenance Staff',
      department,
    });

    return res.status(201).json({
      success: true,
      message: 'Staff added successfully.',
      data: staff,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error adding staff.',
    });
  }
};
