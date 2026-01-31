import React, { useState, useEffect } from 'react';
import { Target, Trophy, Calendar, CheckCircle, TrendingUp, Award } from 'lucide-react';

const GoalTracker = ({ sessions = [], onGoalUpdate }) => {
  const [goals, setGoals] = useState({
    daily: { focusTime: 120, sessions: 4, streak: 0 },
    weekly: { focusTime: 600, sessions: 20, streak: 0 }
  });
  
  const [achievements, setAchievements] = useState([]);
  const [todayProgress, setTodayProgress] = useState({ focusTime: 0, sessions: 0 });
  const [weekProgress, setWeekProgress] = useState({ focusTime: 0, sessions: 0 });

  useEffect(() => {
    // Load saved goals
    const savedGoals = localStorage.getItem('pomodoroGoals');
    if (savedGoals) {
      setGoals(JSON.parse(savedGoals));
    }

    // Calculate progress
    calculateProgress();
  }, [sessions]);

  const calculateProgress = () => {
    const today = new Date().toDateString();
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const todaySessions = sessions.filter(s => 
      new Date(s.date).toDateString() === today
    );
    const weekSessions = sessions.filter(s => 
      new Date(s.date) >= oneWeekAgo
    );

    const todayFocus = todaySessions.reduce((sum, s) => sum + s.totalFocusTime, 0) / 60;
    const weekFocus = weekSessions.reduce((sum, s) => sum + s.totalFocusTime, 0) / 60;

    setTodayProgress({
      focusTime: todayFocus,
      sessions: todaySessions.length
    });

    setWeekProgress({
      focusTime: weekFocus,
      sessions: weekSessions.length
    });

    // Check achievements
    checkAchievements(todayFocus, weekFocus);
  };

  const checkAchievements = (todayFocus, weekFocus) => {
    const newAchievements = [];
    
    if (todayFocus >= 60) newAchievements.push('👑 Focus Master - 60+ mins today');
    if (todayFocus >= 120) newAchievements.push('🔥 Deep Work - 120+ mins today');
    if (weekFocus >= 300) newAchievements.push('⭐ Productive Week - 300+ mins this week');
    if (weekFocus >= 600) newAchievements.push('🏆 Elite Focus - 600+ mins this week');
    
    if (todayProgress.sessions >= 3) newAchievements.push('🔄 Consistency - 3+ sessions today');
    if (weekProgress.sessions >= 10) newAchievements.push('📈 Momentum - 10+ sessions this week');

    setAchievements(newAchievements.slice(-3)); // Show only 3 latest
  };

  const updateGoal = (type, field, value) => {
    const newGoals = {
      ...goals,
      [type]: {
        ...goals[type],
        [field]: value
      }
    };
    
    setGoals(newGoals);
    localStorage.setItem('pomodoroGoals', JSON.stringify(newGoals));
    
    if (onGoalUpdate) {
      onGoalUpdate(newGoals);
    }
  };

  const calculatePercentage = (current, target) => {
    return Math.min(100, Math.round((current / target) * 100));
  };

  const renderProgressBar = (current, target, color = 'blue') => {
    const percentage = calculatePercentage(current, target);
    return (
      <div className="mt-2">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>{Math.round(current)} / {target} mins</span>
          <span>{percentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`bg-${color}-500 h-2 rounded-full transition-all duration-300`}
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-bold mb-6 flex items-center">
        <Target className="h-5 w-5 mr-2 text-blue-600" />
        Focus Goals
      </h3>

      {/* Daily Goals */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-bold flex items-center">
            <Calendar className="h-4 w-4 mr-2 text-green-600" />
            Daily Goals
          </h4>
          <div className="text-sm text-gray-500">
            Streak: <span className="font-bold">{goals.daily.streak} days 🔥</span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Focus Time</span>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="15"
                  max="480"
                  value={goals.daily.focusTime}
                  onChange={(e) => updateGoal('daily', 'focusTime', parseInt(e.target.value))}
                  className="w-20 border rounded px-2 py-1 text-right"
                />
                <span className="text-gray-500">mins</span>
              </div>
            </div>
            {renderProgressBar(todayProgress.focusTime, goals.daily.focusTime, 'green')}
          </div>

          <div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Sessions</span>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={goals.daily.sessions}
                  onChange={(e) => updateGoal('daily', 'sessions', parseInt(e.target.value))}
                  className="w-20 border rounded px-2 py-1 text-right"
                />
                <span className="text-gray-500">sessions</span>
              </div>
            </div>
            {renderProgressBar(todayProgress.sessions, goals.daily.sessions, 'purple')}
          </div>
        </div>
      </div>

      {/* Weekly Goals */}
      <div className="mb-8">
        <h4 className="font-bold mb-4 flex items-center">
          <Trophy className="h-4 w-4 mr-2 text-yellow-600" />
          Weekly Goals
        </h4>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Focus Time</span>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="60"
                  max="2400"
                  value={goals.weekly.focusTime}
                  onChange={(e) => updateGoal('weekly', 'focusTime', parseInt(e.target.value))}
                  className="w-20 border rounded px-2 py-1 text-right"
                />
                <span className="text-gray-500">mins</span>
              </div>
            </div>
            {renderProgressBar(weekProgress.focusTime, goals.weekly.focusTime, 'yellow')}
          </div>

          <div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Sessions</span>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="5"
                  max="100"
                  value={goals.weekly.sessions}
                  onChange={(e) => updateGoal('weekly', 'sessions', parseInt(e.target.value))}
                  className="w-20 border rounded px-2 py-1 text-right"
                />
                <span className="text-gray-500">sessions</span>
              </div>
            </div>
            {renderProgressBar(weekProgress.sessions, goals.weekly.sessions, 'red')}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 p-3 rounded-lg text-center">
          <div className="text-lg font-bold text-blue-600">{Math.round(todayProgress.focusTime)}m</div>
          <div className="text-xs text-gray-600">Today</div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg text-center">
          <div className="text-lg font-bold text-green-600">{Math.round(weekProgress.focusTime)}m</div>
          <div className="text-xs text-gray-600">This Week</div>
        </div>
      </div>

      {/* Achievements */}
      {achievements.length > 0 && (
        <div>
          <h4 className="font-bold mb-3 flex items-center">
            <Award className="h-4 w-4 mr-2 text-purple-600" />
            Recent Achievements
          </h4>
          <div className="space-y-2">
            {achievements.map((achievement, index) => (
              <div key={index} className="flex items-center bg-gradient-to-r from-purple-50 to-pink-50 p-3 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                <span className="text-sm">{achievement}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalTracker;