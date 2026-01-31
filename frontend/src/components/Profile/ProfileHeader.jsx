import React, { useState } from 'react';
import { User, Edit2, Camera, Save, X, GraduationCap, Briefcase, Users } from 'lucide-react';

const ProfileHeader = ({ user, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || 'Focus on improving cognitive performance',
    avatar: user?.avatar || null
  });

  const roleIcons = {
    student: { icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-100' },
    professional: { icon: Briefcase, color: 'text-green-600', bg: 'bg-green-100' },
    general: { icon: Users, color: 'text-purple-600', bg: 'bg-purple-100' }
  };

  const RoleIcon = roleIcons[user?.role]?.icon || Users;
  const roleColor = roleIcons[user?.role]?.color || 'text-purple-600';
  const roleBg = roleIcons[user?.role]?.bg || 'bg-purple-100';

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const data = await response.json();
        onUpdate(data.user);
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          avatar: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl shadow-xl overflow-hidden">
      <div className="p-8">
        <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0">
          {/* Avatar Section */}
          <div className="relative">
            <div className={`w-32 h-32 rounded-full border-4 border-white ${roleBg} flex items-center justify-center`}>
              {formData.avatar ? (
                <img
                  src={formData.avatar}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="h-16 w-16 text-gray-500" />
              )}
              
              {isEditing && (
                <label className="absolute bottom-0 right-0 bg-blue-500 text-white p-2 rounded-full cursor-pointer hover:bg-blue-600">
                  <Camera className="h-5 w-5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </label>
              )}
            </div>
          </div>

          {/* Profile Info */}
          <div className="flex-1 md:ml-8 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
              <div>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="text-3xl font-bold bg-white/20 text-white rounded px-3 py-1 mb-2 w-full md:w-auto"
                    placeholder="Your name"
                  />
                ) : (
                  <h1 className="text-3xl font-bold mb-2">{user?.name || 'User'}</h1>
                )}
                
                <div className="flex items-center justify-center md:justify-start space-x-4">
                  <div className={`inline-flex items-center px-3 py-1 rounded-full ${roleBg} ${roleColor}`}>
                    <RoleIcon className="h-4 w-4 mr-2" />
                    <span className="font-semibold capitalize">{user?.role || 'User'}</span>
                  </div>
                  
                  <div className="text-blue-100">
                    Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recently'}
                  </div>
                </div>
              </div>
              
              <div className="mt-4 md:mt-0">
                {isEditing ? (
                  <div className="flex space-x-2">
                    <button
                      onClick={handleSave}
                      className="flex items-center bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setFormData({
                          name: user?.name || '',
                          bio: user?.bio || '',
                          avatar: user?.avatar || null
                        });
                      }}
                      className="flex items-center bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center bg-white/20 text-white px-4 py-2 rounded-lg font-semibold hover:bg-white/30"
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit Profile
                  </button>
                )}
              </div>
            </div>

            {/* Bio */}
            {isEditing ? (
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
                className="w-full bg-white/20 text-white rounded-lg px-4 py-3 mb-4 resize-none"
                rows="3"
                placeholder="Tell us about yourself..."
              />
            ) : (
              <p className="text-blue-100 text-lg mb-6">
                {user?.bio || 'Focus on improving cognitive performance'}
              </p>
            )}

            {/* Contact Info */}
            <div className="flex flex-wrap gap-4 text-blue-100">
              <div className="flex items-center">
                <span className="font-semibold mr-2">Email:</span>
                <span>{user?.email || 'user@example.com'}</span>
              </div>
              
              {user?.preferences?.focusGoal && (
                <div className="flex items-center">
                  <span className="font-semibold mr-2">Daily Goal:</span>
                  <span>{user.preferences.focusGoal} minutes</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;