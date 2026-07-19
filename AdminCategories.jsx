import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Tag, Plus, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminCategories = () => {
  const { categories, complaints, addCategory, removeCategory } = useContext(AppContext);
  const [newCategory, setNewCategory] = useState('');

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newCategory.trim()) {
      toast.error('Category name cannot be empty.');
      return;
    }

    const res = addCategory(newCategory.trim());
    if (res.success) {
      toast.success(`Category "${newCategory.trim()}" added successfully.`);
      setNewCategory('');
    } else {
      toast.error(res.message);
    }
  };

  const handleRemove = (cat) => {
    // Check if complaints are currently open in this category
    const associatedComplaints = complaints.filter(
      (c) => c.category.toLowerCase() === cat.toLowerCase()
    );

    if (associatedComplaints.length > 0) {
      if (!window.confirm(`Warning: There are ${associatedComplaints.length} complaints filed under "${cat}". Removing this category might make historical data inconsistent. Proceed anyway?`)) {
        return;
      }
    } else {
      if (!window.confirm(`Are you sure you want to delete the category: "${cat}"?`)) {
        return;
      }
    }

    removeCategory(cat);
    toast.success(`Category "${cat}" removed successfully.`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <span className="text-[10px] font-bold font-mono text-blue-600 uppercase tracking-wider">System Taxonomy Controls</span>
        <h2 className="text-xl font-bold text-slate-800 leading-tight">Manage Complaint Categories</h2>
        <p className="text-xs text-slate-500 mt-1">
          Add or remove facility categories. New categories appear instantly in the students' Complaint Lodging Form and the Admin search filters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Add Category Form */}
        <div className="md:col-span-1 bg-white rounded-xl border border-slate-100 shadow-xs p-6">
          <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-blue-500" />
            Add New Sector
          </h3>
          <p className="text-[11px] text-slate-400 mb-4">Define a new issue classification category for campus maintenance.</p>

          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">Category Name *</label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Smart Classrooms, AC"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs py-2 rounded-lg transition-colors cursor-pointer"
            >
              Add Category
            </button>
          </form>
        </div>

        {/* Right Side: Active Categories List */}
        <div className="md:col-span-2 bg-white rounded-xl border border-slate-100 shadow-xs p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h3 className="text-sm font-bold text-slate-800">Active Classification Sectors</h3>
            <span className="text-[10px] font-bold font-mono text-slate-400 uppercase bg-slate-50 border border-slate-150 px-2 py-0.5 rounded">
              {categories.length} Categories
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {categories.map((cat) => {
              const count = complaints.filter((c) => c.category.toLowerCase() === cat.toLowerCase()).length;
              return (
                <div 
                  key={cat} 
                  className="flex items-center justify-between p-3.5 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl transition-all group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-400 group-hover:text-blue-500 transition-colors">
                      <Tag className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">{cat}</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{count} logged issues</p>
                    </div>
                  </div>

                  {/* Remove Button (Don't allow removing 'Others' classification) */}
                  {cat !== 'Others' ? (
                    <button
                      type="button"
                      onClick={() => handleRemove(cat)}
                      className="p-1.5 text-slate-350 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer opacity-0 group-hover:opacity-100 focus:opacity-100"
                      title={`Delete "${cat}" category`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-[9px] font-bold text-slate-400 bg-slate-100 border px-1.5 py-0.5 rounded" title="Required system fallback">
                      Locked
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {categories.length === 0 && (
            <div className="text-center py-8 text-slate-400">
              <AlertCircle className="w-8 h-8 mx-auto stroke-1.2 mb-2" />
              <p className="text-xs font-semibold">No category classifications configured.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
