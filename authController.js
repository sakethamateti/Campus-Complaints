import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_jwt_key_12345', {
    expiresIn: '30d',
  });
};

export const register = async (req, res) => {
  try {
    const { 
      name, 
      email, 
      password, 
      phone, 
      role, 
      department, 
      rollNumber, 
      employeeId, 
      hostel, 
      room 
    } = req.body;

    // Validate role
    if (!role || !['Student', 'Maintenance Staff'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Registration is only allowed for Students and Maintenance Staff.',
      });
    }

    // Validation checks
    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'All core fields (name, email, password, phone) are required.',
      });
    }

    // Gmail address check
    if (!email.endsWith('@gmail.com')) {
      return res.status(400).json({
        success: false,
        message: 'Only Gmail addresses are allowed for registration.',
      });
    }

    // Phone number must be 10 digits
    const cleanedPhone = phone.replace(/[^0-9]/g, '');
    if (cleanedPhone.length !== 10) {
      return res.status(400).json({
        success: false,
        message: 'Phone number must be exactly 10 digits.',
      });
    }

    // Check unique email
    const emailExists = await User.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: 'Email address already registered.',
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role,
      department,
      rollNumber: role === 'Student' ? rollNumber : undefined,
      employeeId: role === 'Maintenance Staff' ? employeeId : undefined,
      hostel,
      room,
    });

    const token = generateToken(user._id.toString());

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          department: user.department,
          rollNumber: user.rollNumber,
          employeeId: user.employeeId,
          hostel: user.hostel,
          room: user.room,
        }
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during registration.',
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    console.log("LOGIN BODY:", req.body);

    console.log("========== LOGIN REQUEST ==========");
    console.log("Email:", email);
    console.log("Role:", role);

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email, password, and role.',
      });
    }

    // Find user
    const user = await User.findOne({
      email: email.toLowerCase(),
      role,
    });

    console.log("User Found:", user);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials or incorrect role selection.',
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    console.log("Password Match:", isMatch);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id.toString());

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          department: user.department,
          rollNumber: user.rollNumber,
          employeeId: user.employeeId,
          hostel: user.hostel,
          room: user.room,
        },
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during login.',
    });
  }
};