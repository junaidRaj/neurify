import React, { useState } from 'react';
import { Users, Heart, Brain, Target, TrendingUp, Coffee, BookOpen, Music } from 'lucide-react';

const GeneralProfile = ({ user, stats }) => {
  const [personalGoals, setPersonalGoals] = useState({
    dailyMindfulness: 20,
    weeklyLearning: 5,
    sleepQuality: 8,
    digitalDetox: 2
  });

  const [hobbies, setHobbies] = useState([
    { name: 'Reading', time: 45, frequency: 'Daily', benefit: 'Cognitive' },
    { name: 'Meditation', time: 15, frequency: 'Daily', benefit: 'Mental Health' },
    { name: 'Exercise', time: 60, frequency: '4x week', benefit: 'Physical' },
    { name: 'Creative Work', time: 30, frequency: '3x week', benefit: 'Creative' }
  ]);

  const wellnessMetrics = [
    { label: 'Mental Clarity', value: 78, icon: Brain, color: 'text-blue-600' },
    { label: 'Stress Level', value: 35, icon: Heart, color: 'text-red-600' },
    { label: 'Focus Capacity', value: 82, icon: Target, color: 'text-green-600' },
    { label: 'Sleep Quality', value: 7.5, icon: Coffee, color: 'text-purple-600', unit: '/10' }
  ];

  const calculateWellnessScore = () => {
    if (!stats) return 0;
    const focusScore = stats.averageFocusScore || 0;
    const totalFocus = (stats.totalFocusTime || 0) / 60;
    const consistency = stats.totalSessions || 0;
    
    return Math.min(100, Math.round(
      (focusScore * 0.3) + 
      (Math.min(totalFocus, 200) / 200 * 40) + 
      (Math.min(consistency, 15) / 15 * 30)
    ));
  };

  return (
    <div className="space-y-8">
      {/* General User Header */}
      <div className="bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-2xl p-8">
        <div className="flex items-center mb-6">
          <Users className="h-12 w-12 mr-4" />
          <div>
            <h2 className="text-3xl font-bold">Personal Wellness Hub</h2>
            <p className="text-teal-100">Enhance your cognitive health and overall wellbeing</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{Math.round(calculateWellnessScore())}%</div>
            <div className="text-sm">Wellness Score</div>
          </div>
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{stats?.totalSessions || 0}</div>
            <div className="text-sm">Focus Sessions</div>
          </div>
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{Math.floor((stats?.totalFocusTime || 0) / 60)}</div>
            <div className="text-sm">Mindful Minutes</div>
          </div>
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{hobbies.length}</div>
            <div className="text-sm">Active Hobbies</div>
          </div>
        </div>
      </div>

      {/* Wellness Dashboard */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold mb-6 flex items-center">
          <Heart className="h-5 w-5 mr-2 text-pink-600" />
          Wellness Dashboard
        </h3>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {wellnessMetrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <div key={index} className="border border-gray-200 rounded-xl p-4 text-center">
                <Icon className={`h-8 w-8 mx-auto mb-3 ${metric.color}`} />
                <div className="text-2xl font-bold mb-1">
                  {metric.value}{metric.unit || '%'}
                </div>
                <div className="text-sm text-gray-600">{metric.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Personal Goals & Hobbies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center">
            <Target className="h-5 w-5 mr-2 text-blue-600" />
            Personal Development Goals
          </h3>
          
          <div className="space-y-6">
            {Object.entries(personalGoals).map(([key, value]) => (
              <div key={key}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700">
                    {key.replace(/([A-Z])/g, ' $1').trim().replace('daily', 'Daily').replace('weekly', 'Weekly')}
                  </span>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      value={value}
                      onChange={(e) => setPersonalGoals({...personalGoals, [key]: parseFloat(e.target.value)})}
                      className="w-24 border rounded px-3 py-1 text-right"
                    />
                    <span className="text-gray-500 text-sm">
                      {key.includes('Mindfulness') || key.includes('Detox') ? 'min/day' : 
                       key.includes('Learning') ? 'hours/week' : 
                       key.includes('Sleep') ? 'hours/night' : ''}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-teal-500 h-2 rounded-full"
                    style={{ width: '60%' }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-teal-50 rounded-lg">
            <p className="text-sm text-teal-700">
              🌱 <strong>Tip:</strong> Start small with 5-minute daily mindfulness sessions and gradually increase as you build the habit.
            </p>
          </div>
        </div>

        {/* Hobbies & Interests */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center">
            <BookOpen className="h-5 w-5 mr-2 text-green-600" />
            Hobbies & Interests
          </h3>
          
          <div className="space-y-4">
            {hobbies.map((hobby, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-green-300 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold">{hobby.name}</h4>
                    <div className="flex items-center text-sm text-gray-600 mt-1">
                      <span className="mr-4">⏱️ {hobby.time} min</span>
                      <span>📅 {hobby.frequency}</span>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    hobby.benefit === 'Cognitive' ? 'bg-blue-100 text-blue-800' :
                    hobby.benefit === 'Mental Health' ? 'bg-purple-100 text-purple-800' :
                    hobby.benefit === 'Physical' ? 'bg-green-100 text-green-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {hobby.benefit}
                  </span>
                </div>
              </div>
            ))}
            
            <button className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-gray-500 hover:border-green-400 hover:text-green-600 transition-colors">
              + Add New Hobby
            </button>
          </div>
        </div>
      </div>

      {/* Mindfulness & Relaxation */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl p-8">
        <h3 className="text-2xl font-bold mb-6 flex items-center">
          <Music className="h-6 w-6 mr-3" />
          Mindfulness & Relaxation
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/20 p-6 rounded-xl">
            <h4 className="font-bold text-lg mb-3">Guided Meditations</h4>
            <ul className="space-y-2 text-purple-100">
              <li>• 5-Minute Focus Boost</li>
              <li>• Stress Relief Session</li>
              <li>• Sleep Preparation</li>
            </ul>
          </div>
          
          <div className="bg-white/20 p-6 rounded-xl">
            <h4 className="font-bold text-lg mb-3">Breathing Exercises</h4>
            <ul className="space-y-2 text-purple-100">
              <li>• 4-7-8 Technique</li>
              <li>• Box Breathing</li>
              <li>• Morning Energy Boost</li>
            </ul>
          </div>
          
          <div className="bg-white/20 p-6 rounded-xl">
            <h4 className="font-bold text-lg mb-3">Focus Music</h4>
            <ul className="space-y-2 text-purple-100">
              <li>• Nature Sounds</li>
              <li>• Binaural Beats</li>
              <li>• Ambient Focus</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Progress Tracking */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold mb-6 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-orange-600" />
          Personal Growth Journey
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-bold mb-4">This Month's Progress</h4>
            <div className="space-y-4">
              {[
                { label: 'Mindful Minutes', current: 450, target: 600 },
                { label: 'Learning Hours', current: 12, target: 20 },
                { label: 'Quality Sleep', current: 7.2, target: 8 },
                { label: 'Digital Detox', current: 8, target: 10 }
              ].map((item, index) => {
                const percentage = (item.current / item.target) * 100;
                return (
                  <div key={index}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700">{item.label}</span>
                      <span className="font-medium">
                        {item.current}/{item.target} {item.label.includes('Sleep') ? 'hours' : item.label.includes('Detox') ? 'days' : ''}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          percentage >= 100 ? 'bg-green-500' :
                          percentage >= 75 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-4">Benefits Experienced</h4>
            <div className="space-y-3">
              {[
                { benefit: 'Improved Focus', users: '92%', icon: '🎯' },
                { benefit: 'Reduced Stress', users: '87%', icon: '😌' },
                { benefit: 'Better Sleep', users: '78%', icon: '💤' },
                { benefit: 'More Energy', users: '85%', icon: '⚡' }
              ].map((item, index) => (
                <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-2xl mr-3">{item.icon}</span>
                  <div className="flex-1">
                    <div className="font-medium">{item.benefit}</div>
                    <div className="text-sm text-gray-600">Reported by {item.users} of users</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Community Connection */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl p-8">
        <div className="text-center">
          <h3 className="text-2xl font-bold mb-4">Join Our Wellness Community</h3>
          <p className="text-orange-100 mb-6 max-w-2xl mx-auto">
            Connect with others on their wellness journey, share experiences, and get support
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-orange-50">
              Join Community Forum
            </button>
            <button className="bg-transparent border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10">
              Find Accountability Partner
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneralProfile;