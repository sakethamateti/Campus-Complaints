import React, { useState, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { 
  FileText, 
  MapPin, 
  Tag, 
  AlertTriangle, 
  Upload, 
  X, 
  ChevronRight, 
  ArrowLeft,
  Image as ImageIcon
} from 'lucide-react';
import toast from 'react-hot-toast';

export const StudentComplaintForm = () => {
  const { categories, locations, raiseComplaint } = useContext(AppContext);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electrical');
  const [location, setLocation] = useState('Academic Block A');
  const [roomNumber, setRoomNumber] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  
  // Local simulated image state
  const [imagePreview, setImagePreview] = useState(null);

  // Handle local image file loading (client-side base64)
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast.error('Image size must be less than 2MB.');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        toast.success('Image attached successfully.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
          toast.success('Image attached successfully.');
        };
        reader.readAsDataURL(file);
      } else {
        toast.error('Please upload an image file.');
      }
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !roomNumber.trim() || !description.trim()) {
      toast.error('Please fill in all required fields.');
      return;
    }

    const res = await raiseComplaint({
      title: title.trim(),
      category,
      location,
      roomNumber: roomNumber.trim(),
      description: description.trim(),
      priority,
      image: imagePreview || undefined // Use default if none uploaded
    });

    if (res.success) {
      toast.success('Complaint registered successfully! Admin will assign it shortly.');
      navigate('/');
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Page Header with Back Arrow */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
        </button>
        <div>
          <span className="text-[10px] font-bold font-mono text-blue-600 uppercase tracking-wider">Lodging Terminal</span>
          <h2 className="text-xl font-bold text-slate-800 leading-tight">Raise Facility Complaint</h2>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        
        {/* Form header details */}
        <div className="bg-slate-50 border-b border-slate-100 p-6 flex items-start gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl hidden sm:block">
            <FileText className="w-6 h-6 stroke-[1.8]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">New Maintenance Request</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Please provide precise information about the issue. Accurately matching building and room numbers helps our maintenance technicians solve problems faster.
            </p>
          </div>
        </div>

        {/* Complaint Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Title input */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
              Complaint Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Toilet Flush Leaking, Classroom Fan Noise"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
                Category *
              </label>
              <div className="relative">
                <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Priority Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
                Estimated Priority *
              </label>
              <div className="relative">
                <AlertTriangle className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white cursor-pointer"
                >
                  <option value="Low">Low - Cosmetic/Minor Repair</option>
                  <option value="Medium">Medium - Regular Repair</option>
                  <option value="High">High - Critical/Safety Hazard</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Location Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
                Building / Block Location *
              </label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white cursor-pointer"
                >
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Room / Floor Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
                Room / Floor Number *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Room 204, Second Floor Corridor"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white"
              />
            </div>
          </div>

          {/* Detailed Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
              Detailed Description *
            </label>
            <textarea
              required
              rows={4}
              placeholder="e.g. Describe what is broken, when it started, and where precisely it is located in the room to assist technicians."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white resize-y"
            />
          </div>

          {/* Upload Image Section (Simulated drag drop & click select) */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
              Attach Support Image (Optional)
            </label>
            
            {!imagePreview ? (
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current.click()}
                className="border-2 border-dashed border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/10 rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center group"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  accept="image/*"
                  className="hidden"
                />
                <div className="p-3 bg-white border border-slate-100 rounded-full text-slate-400 group-hover:text-blue-500 group-hover:shadow-2xs transition-all mb-3">
                  <Upload className="w-5 h-5 stroke-[1.8]" />
                </div>
                <p className="text-xs font-bold text-slate-700">Drag & Drop Image or Click to Browse</p>
                <p className="text-[10px] text-slate-400 mt-1">Supports PNG, JPG, JPEG (Max 2MB)</p>
              </div>
            ) : (
              <div className="relative border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                {/* Attached image preview */}
                <div className="flex items-center gap-4 p-4">
                  <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200/60 bg-white flex-shrink-0">
                    <img src={imagePreview} alt="Attached Preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-blue-500" />
                      AttachmentLoaded.png
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">Encodes local-base64 (no-cloud-upload)</p>
                  </div>
                  <button
                    type="button"
                    onClick={clearImage}
                    className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-md transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Submission Buttons */}
          <div className="flex items-center justify-end gap-3.5 border-t border-slate-100 pt-6">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Discard Request
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-2xs transition-colors cursor-pointer"
            >
              Submit Complaint
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
