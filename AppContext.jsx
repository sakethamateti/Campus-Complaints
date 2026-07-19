import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export const AppContext = createContext();

// Create Axios Instance
const api = axios.create({
  baseURL: '/api',
});

// Request Interceptor to attach Authorization Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ccc_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const INITIAL_STUDENTS = [
  {
    name: 'Rahul Kumar',
    email: 'rahulkumar@gmail.com',
    rollNumber: '2026CS101',
    phone: '9876543210',
    department: 'Computer Science',
    hostel: 'Hostel A',
    room: '204',
    role: 'Student'
  },
  {
    name: 'Priya Sharma',
    email: 'priya@gmail.com',
    rollNumber: '2026EC102',
    phone: '9876543211',
    department: 'Electronics & Comm',
    hostel: 'Hostel B',
    room: '105',
    role: 'Student'
  },
  {
    name: 'Ananya Reddy',
    email: 'ananya@gmail.com',
    rollNumber: '2026EE103',
    phone: '9876543212',
    department: 'Electrical Engineering',
    hostel: 'Hostel B',
    room: '312',
    role: 'Student'
  }
];

const INITIAL_STAFF = [
  {
    name: 'Ramesh Kumar',
    email: 'rameshkumar@gmail.com',
    phone: '9999911111',
    department: 'Electrical & Cleanliness',
    role: 'Maintenance Staff'
  },
  {
    name: 'Suresh Yadav',
    email: 'suresh@gmail.com',
    phone: '9999922222',
    department: 'Plumbing & Furniture',
    role: 'Maintenance Staff'
  }
];

const INITIAL_ADMIN = {
  name: 'Campus Administrator',
  email: 'admin.portal@gmail.com',
  phone: '+91 99999 00000',
  role: 'Admin'
};

const INITIAL_CATEGORIES = [
  'Electrical',
  'Plumbing',
  'Wi-Fi',
  'Furniture',
  'Cleanliness',
  'Computer Lab',
  'Library',
  'Hostel',
  'Others'
];

const INITIAL_LOCATIONS = [
  'Academic Block A',
  'Academic Block B',
  'Computer Science Lab',
  'Library',
  'ECE Block',
  'EEE Block',
  'Mechanical Workshop',
  'Hostel A',
  'Hostel B',
  'Canteen'
];

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('ccc_currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [locations] = useState(INITIAL_LOCATIONS);
  const [isBackendActive, setIsBackendActive] = useState(false);

  // Check if server and DB are responsive, sync state accordingly
  const checkBackendStatus = async () => {
    try {
      const response = await api.get('/health');
      if (response.data && response.data.success) {
        setIsBackendActive(true);
        return true;
      }
    } catch (e) {
      console.warn('Backend server or DB is not reachable. Falling back to local memory simulation mode.');
    }
    setIsBackendActive(false);
    return false;
  };

  const loadDataFromBackend = async (user = currentUser) => {
    if (!user) return;
    try {
      if (user.role === 'Student') {
        const res = await api.get('/complaints/my');
        setComplaints(res.data.data);
      } else if (user.role === 'Maintenance Staff') {
        const res = await api.get('/maintenance/complaints');
        setComplaints(res.data.data);
      } else if (user.role === 'Admin') {
        const [complaintsRes, studentsRes, staffRes] = await Promise.all([
          api.get('/admin/complaints'),
          api.get('/admin/students'),
          api.get('/admin/maintenance')
        ]);
        setComplaints(complaintsRes.data.data);
        setStudents(studentsRes.data.data);
        setStaff(staffRes.data.data);
      }
    } catch (error) {
      console.error('Error fetching data from API:', error);
    }
  };

  useEffect(() => {
    const init = async () => {
      const active = await checkBackendStatus();
      if (active && currentUser) {
        await loadDataFromBackend();
      }
    };
    init();
  }, [currentUser]);

  // Auth Operations
  const login = async (email, password, role) => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        const response = await api.post('/auth/login', { email, password, role });
        const { token, user } = response.data.data;
        
        localStorage.setItem('ccc_token', token);
        localStorage.setItem('ccc_currentUser', JSON.stringify(user));
        setCurrentUser(user);

        // Fetch user data right away
        await loadDataFromBackend(user);
        
        return { success: true, user };
      } catch (error) {
        const errorMsg = error.response?.data?.message || 'Invalid email, password, or role.';
        return { success: false, message: errorMsg };
      }
    } else {
      // Mock login fallback
      if (email === INITIAL_ADMIN.email && role === 'Admin') {
        localStorage.setItem('ccc_currentUser', JSON.stringify(INITIAL_ADMIN));
        setCurrentUser(INITIAL_ADMIN);
        return { success: true, user: INITIAL_ADMIN };
      }

      const student = students.find((s) => s.email.toLowerCase() === email.toLowerCase() && s.role === role);
      if (student) {
        localStorage.setItem('ccc_currentUser', JSON.stringify(student));
        setCurrentUser(student);
        return { success: true, user: student };
      }

      const staffMember = staff.find((st) => st.email.toLowerCase() === email.toLowerCase() && st.role === role);
      if (staffMember) {
        localStorage.setItem('ccc_currentUser', JSON.stringify(staffMember));
        setCurrentUser(staffMember);
        return { success: true, user: staffMember };
      }

      return { 
        success: false, 
        message: 'Invalid credentials. If using DB, make sure MONGO_URI is set. Otherwise, use Rahul/Priya/Admin default mock accounts.' 
      };
    }
  };

  const registerStudent = async (studentData) => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        const response = await api.post('/auth/register', { ...studentData, role: 'Student' });
        const { token, user } = response.data.data;
        
        localStorage.setItem('ccc_token', token);
        localStorage.setItem('ccc_currentUser', JSON.stringify(user));
        setCurrentUser(user);
        
        return { success: true, student: user };
      } catch (error) {
        const errorMsg = error.response?.data?.message || 'Error during registration.';
        return { success: false, message: errorMsg };
      }
    } else {
      // Local fallback
      const exists = students.some((s) => s.email.toLowerCase() === studentData.email.toLowerCase());
      if (exists || studentData.email.toLowerCase() === INITIAL_ADMIN.email) {
        return { success: false, message: 'Email address already registered' };
      }

      const newStudent = {
        ...studentData,
        role: 'Student',
      };

      setStudents((prev) => [...prev, newStudent]);
      setCurrentUser(newStudent);
      localStorage.setItem('ccc_currentUser', JSON.stringify(newStudent));
      return { success: true, student: newStudent };
    }
  };

  const logout = () => {
    localStorage.removeItem('ccc_token');
    localStorage.removeItem('ccc_currentUser');
    setCurrentUser(null);
    setComplaints([]);
  };

  // Complaint Operations
  const raiseComplaint = async (complaintData) => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        const response = await api.post('/complaints', complaintData);
        await loadDataFromBackend();
        return { success: true, complaint: response.data.data };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Error raising complaint.' };
      }
    } else {
      // Local fallback
      const newId = `COMP-${String(complaints.length + 1).padStart(3, '0')}`;
      const newComplaint = {
        id: newId,
        title: complaintData.title,
        category: complaintData.category,
        location: complaintData.location,
        roomNumber: complaintData.roomNumber,
        description: complaintData.description,
        status: 'Pending',
        priority: complaintData.priority || 'Medium',
        createdBy: currentUser.email,
        createdByName: currentUser.name,
        createdAt: new Date().toISOString(),
        assignedTo: '',
        assignedToName: '',
        timeline: [
          {
            status: 'Pending',
            timestamp: new Date().toISOString(),
            note: `Complaint raised by ${currentUser.name}.`
          }
        ],
        image: complaintData.image || ''
      };

      setComplaints((prev) => [newComplaint, ...prev]);
      return { success: true, complaint: newComplaint };
    }
  };

  const editComplaint = async (id, updatedFields) => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        const response = await api.put(`/complaints/${id}`, updatedFields);
        await loadDataFromBackend();
        return { success: true, complaint: response.data.data };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Error editing complaint.' };
      }
    } else {
      // Local fallback
      let success = false;
      setComplaints((prev) =>
        prev.map((c) => {
          if (c.id === id && c.status === 'Pending') {
            success = true;
            return {
              ...c,
              ...updatedFields,
              timeline: [
                ...c.timeline,
                {
                  status: 'Pending',
                  timestamp: new Date().toISOString(),
                  note: `Complaint details updated by student.`
                }
              ]
            };
          }
          return c;
        })
      );
      return { success, message: success ? 'Complaint updated successfully' : 'Could not update complaint.' };
    }
  };

  const deleteComplaint = async (id) => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        await api.delete(`/complaints/${id}`);
        await loadDataFromBackend();
        return { success: true };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Error deleting complaint.' };
      }
    } else {
      // Local fallback
      const complaint = complaints.find(c => c.id === id);
      if (!complaint) return { success: false, message: 'Complaint not found' };
      if (complaint.status !== 'Pending') {
        return { success: false, message: 'Only Pending complaints can be deleted.' };
      }
      setComplaints((prev) => prev.filter((c) => c.id !== id));
      return { success: true };
    }
  };

  const assignComplaint = async (complaintId, staffEmail, priority) => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        await api.put(`/admin/assign/${complaintId}`, { staffEmail, priority });
        await loadDataFromBackend();
        return { success: true };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Error assigning complaint.' };
      }
    } else {
      // Local fallback
      const staffMember = staff.find((s) => s.email === staffEmail);
      if (!staffMember) return { success: false, message: 'Staff member not found' };

      setComplaints((prev) =>
        prev.map((c) => {
          if (c.id === complaintId) {
            const updatedTimeline = [...c.timeline];
            const isPending = c.status === 'Pending';
            
            updatedTimeline.push({
              status: isPending ? 'Assigned' : c.status,
              timestamp: new Date().toISOString(),
              note: isPending 
                ? `Assigned to ${staffMember.name} with ${priority || c.priority} priority by Admin.`
                : `Reassigned / Priority updated. Now assigned to ${staffMember.name} with ${priority || c.priority} priority.`
            });

            return {
              ...c,
              status: isPending ? 'Assigned' : c.status,
              assignedTo: staffMember.email,
              assignedToName: staffMember.name,
              priority: priority || c.priority,
              timeline: updatedTimeline
            };
          }
          return c;
        })
      );

      return { success: true };
    }
  };

  const updateComplaintStatus = async (complaintId, newStatus, resolutionNotes = '') => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        if (currentUser.role === 'Maintenance Staff') {
          await api.put(`/maintenance/status/${complaintId}`, { status: newStatus, resolutionNotes });
        } else {
          // If Admin updates status directly
          await api.put(`/maintenance/status/${complaintId}`, { status: newStatus, resolutionNotes });
        }
        await loadDataFromBackend();
        return { success: true };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Error updating status.' };
      }
    } else {
      // Local fallback
      setComplaints((prev) =>
        prev.map((c) => {
          if (c.id === complaintId) {
            const updatedTimeline = [...c.timeline];
            updatedTimeline.push({
              status: newStatus,
              timestamp: new Date().toISOString(),
              note: newStatus === 'Resolved' 
                ? `Marked as Resolved. Notes: ${resolutionNotes}` 
                : `Status updated to ${newStatus}.`
            });

            return {
              ...c,
              status: newStatus,
              resolutionNotes: newStatus === 'Resolved' ? resolutionNotes : c.resolutionNotes,
              resolvedAt: newStatus === 'Resolved' ? new Date().toISOString() : c.resolvedAt,
              timeline: updatedTimeline
            };
          }
          return c;
        })
      );
      return { success: true };
    }
  };

  const updateComplaintPriority = async (complaintId, priority) => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        const complaint = complaints.find(c => c.id === complaintId);
        if (complaint) {
          await api.put(`/admin/assign/${complaintId}`, { 
            staffEmail: complaint.assignedTo || INITIAL_STAFF[0].email, 
            priority 
          });
          await loadDataFromBackend();
        }
        return { success: true };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Error updating priority.' };
      }
    } else {
      // Local fallback
      setComplaints((prev) =>
        prev.map((c) => {
          if (c.id === complaintId) {
            return {
              ...c,
              priority,
              timeline: [
                ...c.timeline,
                {
                  status: c.status,
                  timestamp: new Date().toISOString(),
                  note: `Priority updated to ${priority} by Admin.`
                }
              ]
            };
          }
          return c;
        })
      );
      return { success: true };
    }
  };

  const addCategory = (category) => {
    if (categories.includes(category)) {
      return { success: false, message: 'Category already exists' };
    }
    setCategories((prev) => [...prev, category]);
    return { success: true };
  };

  const removeCategory = (category) => {
    setCategories((prev) => prev.filter((c) => c !== category));
    return { success: true };
  };

  const addStudent = async (student) => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        await api.post('/admin/students', student);
        await loadDataFromBackend();
        return { success: true };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Error adding student.' };
      }
    } else {
      // Local fallback
      if (students.some((s) => s.email.toLowerCase() === student.email.toLowerCase())) {
        return { success: false, message: 'Student email already exists' };
      }
      const newStudent = {
        ...student,
        role: 'Student',
      };
      setStudents((prev) => [...prev, newStudent]);
      return { success: true };
    }
  };

  const deleteStudent = async (email) => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        await api.delete(`/admin/users/${email}`);
        await loadDataFromBackend();
        return { success: true };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Error deleting student.' };
      }
    } else {
      // Local fallback
      setStudents((prev) => prev.filter((s) => s.email !== email));
      return { success: true };
    }
  };

  const addStaff = async (staffMember) => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        await api.post('/admin/maintenance', {
          name: staffMember.name,
          email: staffMember.email,
          phone: staffMember.phone,
          department: staffMember.specialty // department acts as specialty
        });
        await loadDataFromBackend();
        return { success: true };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Error adding staff.' };
      }
    } else {
      // Local fallback
      if (staff.some((s) => s.email.toLowerCase() === staffMember.email.toLowerCase())) {
        return { success: false, message: 'Staff email already exists' };
      }
      const newStaff = {
        ...staffMember,
        role: 'Maintenance Staff',
      };
      setStaff((prev) => [...prev, newStaff]);
      return { success: true };
    }
  };

  const deleteStaff = async (email) => {
    const active = await checkBackendStatus();

    if (active) {
      try {
        await api.delete(`/admin/users/${email}`);
        await loadDataFromBackend();
        return { success: true };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Error deleting staff.' };
      }
    } else {
      // Local fallback
      setStaff((prev) => prev.filter((s) => s.email !== email));
      return { success: true };
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        students,
        staff,
        complaints,
        categories,
        locations,
        login,
        registerStudent,
        logout,
        raiseComplaint,
        editComplaint,
        deleteComplaint,
        assignComplaint,
        updateComplaintStatus,
        updateComplaintPriority,
        addCategory,
        removeCategory,
        addStudent,
        deleteStudent,
        addStaff,
        deleteStaff,
        INITIAL_ADMIN
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
