import mongoose from 'mongoose';

const timelineSchema = new mongoose.Schema({
  status: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  note: {
    type: String,
    required: true,
  }
}, { _id: false });

const complaintSchema = new mongoose.Schema({
  id: {
    type: String,
    unique: true,
  },
  title: {
    type: String,
    required: [true, 'Complaint title is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Complaint description is required'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Electrical',
      'Plumbing',
      'Furniture',
      'Wi-Fi',
      'Cleanliness',
      'Computer Lab',
      'Library',
      'Hostel',
      'Others'
    ],
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
  },
  roomNumber: {
    type: String,
    trim: true,
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium',
  },
  image: {
    // Stores the Cloudinary secure_url of the complaint's evidence photo.
    // Kept as a plain String (not an object) so existing frontend code that
    // does <img src={complaint.image}> keeps working unchanged.
    type: String,
    default: '',
  },
  imagePublicId: {
    // Cloudinary public_id for the uploaded image, used internally to
    // delete/replace the asset from Cloudinary when a complaint's image
    // is updated or the complaint itself is removed. Not required by the
    // frontend, purely a backend bookkeeping field.
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['Pending', 'Assigned', 'In Progress', 'Resolved', 'Closed'],
    default: 'Pending',
  },
  createdBy: {
    type: String,
    required: true,
  },
  createdByName: {
    type: String,
    required: true,
  },
  assignedTo: {
    type: String,
    default: '',
  },
  assignedToName: {
    type: String,
    default: '',
  },
  resolutionNotes: {
    type: String,
    default: '',
  },
  resolvedAt: {
    type: Date,
  },
  timeline: [timelineSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  }
});

// Auto-generate COMP-001, etc.
complaintSchema.pre('save', async function () {
  if (!this.id) {
    const count = await mongoose.model('Complaint').countDocuments();
    this.id = `COMP-${String(count + 1).padStart(3, '0')}`;
  }
});

export const Complaint = mongoose.model('Complaint', complaintSchema);
