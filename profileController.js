import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error retrieving profile.',
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const { name, phone, password, department, rollNumber, employeeId, hostel, room } = req.body;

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
    if (rollNumber && user.role === 'Student') user.rollNumber = rollNumber;
    if (employeeId && user.role === 'Maintenance Staff') user.employeeId = employeeId;
    if (hostel) user.hostel = hostel;
    if (room) user.room = room;

    await user.save();

    // Get updated user without password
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
