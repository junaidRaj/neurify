import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Music, FileText } from 'lucide-react';
import { Timer, BarChart3, Target, Brain } from 'lucide-react';
import PomodoroTimer from '../components/Timer/PomodoroTimer';
import SessionAnalytics from '../components/Timer/SessionAnalytics';
import SoundPlayer from '../components/Timer/SoundPlayer';
import GoalTracker from '../components/Timer/GoalTracker';
import ReportGenerator from '../components/Timer/ReportGenerator';

const TimerPage = () => {
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('timer');
  const navigate = useNavigate();

  useEffect(() => {
    fetchSessions();
    fetchStats();
  }, []);

  const fetchSessions = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('http://localhost:5000/api/pomodoro/sessions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions || []);
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/pomodoro/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSessionComplete = async (sessionData) => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));

      const response = await fetch('http://localhost:5000/api/pomodoro/save-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(sessionData)
      });

      if (response.ok) {
        // Refresh sessions and stats
        fetchSessions();
        fetchStats();
      }
    } catch (error) {
      console.error('Error saving session:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading timer...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-6 py-12">
          <div className="text-center">
            <div className="inline-flex items-center justify-center p-4 bg-white/20 rounded-full mb-4">
              <Timer className="h-12 w-12" />
            </div>
            <h1 className="text-4xl font-bold mb-4">Pomodoro Focus Timer</h1>
            <p className="text-blue-100 text-lg">
              Work in focused sprints with science-backed intervals
            </p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      {stats && (
        <div className="container mx-auto px-6 -mt-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.totalSessions}</div>
              <div className="text-gray-600">Total Sessions</div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{Math.floor(stats.totalFocusTime / 60)}</div>
              <div className="text-gray-600">Focus Minutes</div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.totalCycles}</div>
              <div className="text-gray-600">Completed Cycles</div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{Math.round(stats.averageFocusScore)}%</div>
              <div className="text-gray-600">Avg Focus Score</div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="container mx-auto px-6 mb-8">
        <div className="flex border-b overflow-x-auto">
          {['timer', 'analytics', 'goals', 'sounds', 'reports', 'guide'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 px-4 py-4 text-center font-semibold border-b-2 transition-all ${
                activeTab === tab
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center justify-center whitespace-nowrap">
                {tab === 'timer' && <Timer className="h-5 w-5 mr-2" />}
                {tab === 'analytics' && <BarChart3 className="h-5 w-5 mr-2" />}
                {tab === 'goals' && <Target className="h-5 w-5 mr-2" />}
                {tab === 'sounds' && <Music className="h-5 w-5 mr-2" />}
                {tab === 'reports' && <FileText className="h-5 w-5 mr-2" />}
                {tab === 'guide' && <Brain className="h-5 w-5 mr-2" />}
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="container mx-auto px-6 pb-12">
        {activeTab === 'timer' && (
          <PomodoroTimer onSessionComplete={handleSessionComplete} />
        )}

        {activeTab === 'analytics' && (
          <SessionAnalytics sessions={sessions} />
        )}

        {activeTab === 'goals' && (
          <div className="max-w-4xl mx-auto">
            <GoalTracker 
              sessions={sessions} 
              onGoalUpdate={(newGoals) => {
                // Handle goal updates
                console.log('Goals updated:', newGoals);
              }}
            />
          </div>
        )}

        {activeTab === 'sounds' && (
          <div className="max-w-4xl mx-auto">
            <SoundPlayer />
            <div className="mt-8 bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-2xl font-bold mb-6">Focus Sound Library</h3>
              <p className="text-gray-600 mb-6">
                Research shows that certain sounds can enhance concentration and focus. 
                Different sounds work for different tasks:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-blue-50 p-6 rounded-xl">
                  <h4 className="font-bold mb-3 text-blue-700">Nature Sounds</h4>
                  <p className="text-gray-700">
                    Rain, forest, and water sounds help reduce stress and create a calming environment 
                    for deep work and creative tasks.
                  </p>
                </div>
                <div className="bg-purple-50 p-6 rounded-xl">
                  <h4 className="font-bold mb-3 text-purple-700">Ambient Music</h4>
                  <p className="text-gray-700">
                    Lo-fi beats and ambient music provide consistent background noise that 
                    helps mask distractions without being intrusive.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="max-w-4xl mx-auto">
            <ReportGenerator 
              sessions={sessions}
              user={JSON.parse(localStorage.getItem('user')) || {}}
              stats={stats}
            />
          </div>
        )}

        {activeTab === 'guide' && (
          // Keep existing guide content
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-4xl mx-auto">
            {/* ... existing guide content ... */}
          </div>
        )}
      </div>
    </div>
  );
};

export default TimerPage;