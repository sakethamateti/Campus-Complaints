import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Complaint } from '../models/Complaint.js';

export const seedDatabase = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already has users. Skipping seeding...');
      return;
    }

    console.log('Seeding database with default accounts...');

    // Hashed passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const userPassword = await bcrypt.hash('password123', 10);

    // Create Admin
    await User.create({
      name: 'Campus Administrator',
      email: 'admin.portal@gmail.com',
      password: adminPassword,
      phone: '+91 99999 00000',
      role: 'Admin',
    });

    // Create Students
    await User.create([
      {
        name: 'Rahul Kumar',
        email: 'rahulkumar@gmail.com',
        password: userPassword,
        rollNumber: '2026CS101',
        phone: '9876543210',
        department: 'Computer Science',
        hostel: 'Hostel A',
        room: '204',
        role: 'Student',
      },
      {
        name: 'Priya Sharma',
        email: 'priya@gmail.com',
        password: userPassword,
        rollNumber: '2026EC102',
        phone: '9876543211',
        department: 'Electronics & Comm',
        hostel: 'Hostel B',
        room: '105',
        role: 'Student',
      },
      {
        name: 'Ananya Reddy',
        email: 'ananya@gmail.com',
        password: userPassword,
        rollNumber: '2026EE103',
        phone: '9876543212',
        department: 'Electrical Engineering',
        hostel: 'Hostel B',
        room: '312',
        role: 'Student',
      },
    ]);

    // Create Maintenance Staff
    await User.create([
      {
        name: 'Ramesh Kumar',
        email: 'rameshkumar@gmail.com',
        password: userPassword,
        employeeId: 'EMP001',
        phone: '9999911111',
        department: 'Electrical & Cleanliness',
        role: 'Maintenance Staff',
      },
      {
        name: 'Suresh Yadav',
        email: 'suresh@gmail.com',
        password: userPassword,
        employeeId: 'EMP002',
        phone: '9999922222',
        department: 'Plumbing & Furniture',
        role: 'Maintenance Staff',
      }
    ]);

    // Seed some initial complaints to make the app interactive on startup
    await Complaint.create([
      {
        id: 'COMP-001',
        title: 'Projector Not Working',
        category: 'Electrical',
        location: 'Academic Block A',
        roomNumber: '102',
        description: 'The projector in Room 102, Academic Block A, is not powering on since yesterday. Please check the power supply or cables.',
        status: 'Pending',
        priority: 'High',
        createdBy: 'rahulkumar@gmail.com',
        createdByName: 'Rahul Kumar',
        createdAt: new Date('2026-07-10T10:00:00Z'),
        timeline: [
          { status: 'Pending', timestamp: new Date('2026-07-10T10:00:00Z'), note: 'Complaint raised by Rahul Kumar.' }
        ]
      },
      {
        id: 'COMP-002',
        title: 'Wi-Fi Not Working',
        category: 'Wi-Fi',
        location: 'Computer Science Lab',
        roomNumber: '305',
        description: 'Internet speed is extremely slow and frequent disconnections are happening in the CS Lab, disrupting practical work.',
        status: 'In Progress',
        priority: 'Medium',
        createdBy: 'priya@gmail.com',
        createdByName: 'Priya Sharma',
        createdAt: new Date('2026-07-11T11:00:00Z'),
        assignedTo: 'rameshkumar@gmail.com',
        assignedToName: 'Ramesh Kumar',
        timeline: [
          { status: 'Pending', timestamp: new Date('2026-07-11T11:00:00Z'), note: 'Complaint raised by Priya Sharma.' },
          { status: 'Assigned', timestamp: new Date('2026-07-11T14:30:00Z'), note: 'Assigned to Ramesh Kumar by Admin.' },
          { status: 'In Progress', timestamp: new Date('2026-07-11T16:00:00Z'), note: 'Work initiated. Checking local router and access point.' }
        ]
      },
      {
        id: 'COMP-003',
        title: 'Broken Bench',
        category: 'Furniture',
        location: 'Academic Block B',
        roomNumber: '204',
        description: 'Two wooden benches are broken in the back row and have exposed nails. It poses a safety risk for students.',
        status: 'Resolved',
        priority: 'Low',
        createdBy: 'ananya@gmail.com',
        createdByName: 'Ananya Reddy',
        createdAt: new Date('2026-07-12T09:30:00Z'),
        assignedTo: 'suresh@gmail.com',
        assignedToName: 'Suresh Yadav',
        resolutionNotes: 'Repaired the broken leg of the bench and reinforced the joints with screws. Sanded down exposed edges.',
        resolvedAt: new Date('2026-07-12T16:00:00Z'),
        timeline: [
          { status: 'Pending', timestamp: new Date('2026-07-12T09:30:00Z'), note: 'Complaint raised by Ananya Reddy.' },
          { status: 'Assigned', timestamp: new Date('2026-07-12T11:00:00Z'), note: 'Assigned to Suresh Yadav by Admin.' },
          { status: 'In Progress', timestamp: new Date('2026-07-12T13:00:00Z'), note: 'Inspecting broken bench and getting materials.' },
          { status: 'Resolved', timestamp: new Date('2026-07-12T16:00:00Z'), note: 'Resolved. Benches fixed and tested for stability. Note: Repaired the broken leg of the bench and reinforced the joints with screws. Sanded down exposed edges.' }
        ]
      },
      {
        id: 'COMP-004',
        title: 'Water Leakage',
        category: 'Plumbing',
        location: 'Hostel A',
        roomNumber: 'Ground Floor Washroom',
        description: 'Water is continuously leaking from the flush tank in the common washroom. Wasting water rapidly.',
        status: 'Pending',
        priority: 'High',
        createdBy: 'rahulkumar@gmail.com',
        createdByName: 'Rahul Kumar',
        createdAt: new Date('2026-07-13T14:15:00Z'),
        timeline: [
          { status: 'Pending', timestamp: new Date('2026-07-13T14:15:00Z'), note: 'Complaint raised by Rahul Kumar.' }
        ]
      }
    ]);

    console.log('Database seeding completed successfully!');
  } catch (error) {
    // console.error(`Database seeding failed: ${error.message}`);
    console.error("========== DATABASE SEED ERROR ==========");
    console.error(error);
    console.error(error.stack);
    console.error("=========================================");
  }
};
