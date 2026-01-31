import React, { useState } from 'react';
import { GraduationCap, BookOpen, Calendar, Target, Clock, Users } from 'lucide-react';

const StudentProfile = ({ user, stats }) => {
  const [studyGoals, setStudyGoals] = useState({
    dailyStudyTime: 120,
    weeklySessions: 10,
    examPrepHours: 20,
    gpaTarget: 3.5
  });

  const recommendedStudyTechniques = [
    {
      name: 'Active Recall',
      description: 'Test yourself on material you\'ve learned',
      time: '25 min',
      effectiveness: 'High'
    },
    {
      name: 'Spaced Repetition',
      description: 'Review material at increasing intervals',
      time: '15 min',
      effectiveness: 'Very High'
    },
    {
      name: 'Pomodoro Technique',
      description: '25 min focus, 5 min breaks',
      time: 'Variable',
      effectiveness: 'High'
    }
  ];

  const calculateProductivityScore = () => {
    if (!stats) return 0;
    const focusScore = stats.averageFocusScore || 0;
    const totalFocus = (stats.totalFocusTime || 0) / 60;
    const consistency = stats.totalSessions || 0;
    
    return Math.min(100, Math.round(
      (focusScore * 0.4) + 
      (Math.min(totalFocus, 300) / 300 * 40) + 
      (Math.min(consistency, 20) / 20 * 20)
    ));
  };

  return (
    <div className="space-y-8">
      {/* Student Specific Header */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-2xl p-8">
        <div className="flex items-center mb-6">
          <GraduationCap className="h-12 w-12 mr-4" />
          <div>
            <h2 className="text-3xl font-bold">Student Learning Hub</h2>
            <p className="text-blue-100">Optimize your study sessions with neuroscience-backed techniques</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{Math.round(calculateProductivityScore())}%</div>
            <div className="text-sm">Productivity Score</div>
          </div>
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{stats?.totalSessions || 0}</div>
            <div className="text-sm">Study Sessions</div>
          </div>
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{Math.floor((stats?.totalFocusTime || 0) / 60)}</div>
            <div className="text-sm">Focus Hours</div>
          </div>
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{studyGoals.gpaTarget.toFixed(1)}</div>
            <div className="text-sm">GPA Target</div>
          </div>
        </div>
      </div>

      {/* Study Goals & Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center">
            <Target className="h-5 w-5 mr-2 text-blue-600" />
            Study Goals
          </h3>
          
          <div className="space-y-6">
            {Object.entries(studyGoals).map(([key, value]) => (
              <div key={key}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      value={value}
                      onChange={(e) => setStudyGoals({...studyGoals, [key]: parseFloat(e.target.value)})}
                      className="w-24 border rounded px-3 py-1 text-right"
                    />
                    <span className="text-gray-500 text-sm">
                      {key.includes('Time') || key.includes('Hours') ? 'hours' : key.includes('gpa') ? 'GPA' : 'sessions'}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: '75%' }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              💡 <strong>Tip:</strong> Set SMART goals - Specific, Measurable, Achievable, Relevant, Time-bound
            </p>
          </div>
        </div>

        {/* Recommended Techniques */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center">
            <BookOpen className="h-5 w-5 mr-2 text-green-600" />
            Recommended Study Techniques
          </h3>
          
          <div className="space-y-4">
            {recommendedStudyTechniques.map((technique, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-lg">{technique.name}</h4>
                  <span className={`px-2 py-1 rounded text-xs ${
                    technique.effectiveness === 'Very High' ? 'bg-green-100 text-green-800' :
                    technique.effectiveness === 'High' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {technique.effectiveness}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-3">{technique.description}</p>
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="h-4 w-4 mr-1" />
                  <span className="mr-4">Duration: {technique.time}</span>
                  <button className="ml-auto text-blue-600 hover:text-blue-800 text-sm font-medium">
                    Try Technique →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Study Schedule & Tips */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold mb-6 flex items-center">
          <Calendar className="h-5 w-5 mr-2 text-purple-600" />
          Weekly Study Plan
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
            <div key={day} className="text-center">
              <div className={`font-semibold p-3 rounded-t-lg ${
                index < 5 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {day}
              </div>
              <div className="border border-gray-200 p-3 rounded-b-lg h-32">
                <div className="text-sm text-gray-500 mb-2">Study Time</div>
                <div className="text-lg font-bold">{index < 5 ? '2h' : '1h'}</div>
                <div className="text-xs text-gray-400 mt-2">
                  {index === 0 && 'Math Review'}
                  {index === 1 && 'Science Labs'}
                  {index === 2 && 'Language'}
                  {index === 3 && 'History'}
                  {index === 4 && 'Projects'}
                  {index === 5 && 'Revision'}
                  {index === 6 && 'Planning'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Student Resources */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-2xl p-8">
        <h3 className="text-2xl font-bold mb-6 flex items-center">
          <Users className="h-6 w-6 mr-3" />
          Student Resources
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/20 p-6 rounded-xl">
            <h4 className="font-bold text-lg mb-3">Focus Tools</h4>
            <ul className="space-y-2 text-green-100">
              <li>• Pomodoro Timer</li>
              <li>• Distraction Blocker</li>
              <li>• Study Music Library</li>
            </ul>
          </div>
          
          <div className="bg-white/20 p-6 rounded-xl">
            <h4 className="font-bold text-lg mb-3">Learning Aids</h4>
            <ul className="space-y-2 text-green-100">
              <li>• Memory Games</li>
              <li>• Math Practice</li>
              <li>• Pattern Recognition</li>
            </ul>
          </div>
          
          <div className="bg-white/20 p-6 rounded-xl">
            <h4 className="font-bold text-lg mb-3">Performance Tracking</h4>
            <ul className="space-y-2 text-green-100">
              <li>• Focus Analytics</li>
              <li>• Progress Reports</li>
              <li>• GPA Calculator</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;