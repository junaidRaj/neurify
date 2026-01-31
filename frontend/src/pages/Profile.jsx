import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings, Download } from 'lucide-react';
import ProfileHeader from '../components/Profile/ProfileHeader';
import FocusStats from '../components/Profile/FocusStats';
import AchievementBadges from '../components/Profile/AchievementBadges';
import StudentProfile from '../components/Profile/StudentProfile';
import ProfessionalProfile from '../components/Profile/ProfessionalProfile';
import GeneralProfile from '../components/Profile/GeneralProfile';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // Fetch user profile
      const profileResponse = await fetch('http://localhost:5000/api/user/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      // Fetch stats
      const statsResponse = await fetch('http://localhost:5000/api/pomodoro/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (profileResponse.ok && statsResponse.ok) {
        const profileData = await profileResponse.json();
        const statsData = await statsResponse.json();
        
        setUser(profileData.user);
        setStats(statsData.stats);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = (updatedUser) => {
    setUser(updatedUser);
  };

  const handleExportData = () => {
    const data = { user, stats };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neurify_profile_${user?.name}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  const renderRoleSpecificContent = () => {
    switch (user?.role) {
      case 'student':
        return <StudentProfile user={user} stats={stats} />;
      case 'professional':
        return <ProfessionalProfile user={user} stats={stats} />;
      default:
        return <GeneralProfile user={user} stats={stats} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header Navigation */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Dashboard
            </button>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={handleExportData}
                className="flex items-center text-gray-600 hover:text-gray-900"
              >
                <Download className="h-5 w-5 mr-2" />
                Export Data
              </button>
              
              <button
                onClick={() => navigate('/settings')}
                className="flex items-center text-gray-600 hover:text-gray-900"
              >
                <Settings className="h-5 w-5 mr-2" />
                Settings
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <div className="container mx-auto px-6 py-8">
        {/* Profile Header */}
        <div className="mb-8">
          <ProfileHeader user={user} onUpdate={handleUpdateProfile} />
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="flex border-b overflow-x-auto">
            {['overview', 'role', 'stats', 'achievements'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-shrink-0 px-6 py-4 font-semibold border-b-2 transition-all ${
                  activeTab === tab
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-8">
          {activeTab === 'overview' && (
            <>
              {/* Role-specific welcome */}
              <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                <h2 className="text-2xl font-bold mb-4">
                  Welcome to Your Personal {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)} Hub
                </h2>
                <p className="text-gray-600 mb-6">
                  {user?.role === 'student' && 
                    'Track your study progress, improve focus, and achieve academic success with neuroscience-backed techniques.'}
                  {user?.role === 'professional' && 
                    'Enhance your productivity, manage projects effectively, and develop leadership skills with focus optimization.'}
                  {user?.role === 'general' && 
                    'Improve your cognitive health, develop mindfulness habits, and enhance overall wellbeing with personalized tracking.'}
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600 mb-2">Current Focus</div>
                    <div className="text-2xl font-bold text-blue-600">
                      {stats?.averageFocusScore ? Math.round(stats.averageFocusScore) : 0}%
                    </div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600 mb-2">Total Sessions</div>
                    <div className="text-2xl font-bold text-green-600">
                      {stats?.totalSessions || 0}
                    </div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600 mb-2">Focus Hours</div>
                    <div className="text-2xl font-bold text-purple-600">
                      {Math.floor((stats?.totalFocusTime || 0) / 60)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <FocusStats userId={user?.id} />
                <AchievementBadges userId={user?.id} />
              </div>
            </>
          )}

          {activeTab === 'role' && (
            renderRoleSpecificContent()
          )}

          {activeTab === 'stats' && (
            <div className="space-y-8">
              <FocusStats userId={user?.id} />
              
              {/* Additional Statistics */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold mb-6">Detailed Performance Analytics</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-2">Best Session Score</div>
                    <div className="text-2xl font-bold">
                      {stats?.averageFocusScore ? Math.round(stats.averageFocusScore) : 0}%
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-2">Consistency Rate</div>
                    <div className="text-2xl font-bold">
                      {stats?.totalSessions ? Math.min(100, Math.round((stats.totalSessions / 30) * 100)) : 0}%
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-2">Avg Session Length</div>
                    <div className="text-2xl font-bold">
                      {stats?.totalSessions ? Math.floor((stats.totalFocusTime / stats.totalSessions) / 60) : 0}m
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'achievements' && (
            <AchievementBadges userId={user?.id} />
          )}
        </div>
      </div>

      {/* Footer Note */}
      <div className="container mx-auto px-6 py-8">
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 text-center">
          <h3 className="text-lg font-bold mb-2">Your Cognitive Journey</h3>
          <p className="text-gray-600 mb-4">
            Regular focus training can improve attention span by up to 40% in 8 weeks. 
            Keep tracking your progress!
          </p>
          <div className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;