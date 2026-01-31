import React, { useEffect, useState } from 'react';
import { Trophy, Star, Award, Target, Zap, TrendingUp } from 'lucide-react';

const AchievementBadges = ({ userId }) => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/user/achievements', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setAchievements(data.achievements || []);
      }
    } catch (error) {
      console.error('Error fetching achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const getBadgeColor = (title) => {
    if (title.includes('Master') || title.includes('Expert')) return 'bg-gradient-to-r from-yellow-500 to-orange-500';
    if (title.includes('Hour') || title.includes('Worker')) return 'bg-gradient-to-r from-blue-500 to-purple-500';
    if (title.includes('Player') || title.includes('Consistency')) return 'bg-gradient-to-r from-green-500 to-teal-500';
    return 'bg-gradient-to-r from-gray-500 to-blue-500';
  };

  const getBadgeIcon = (icon) => {
    switch(icon) {
      case '🎮': return <Trophy className="h-6 w-6" />;
      case '🏆': return <Star className="h-6 w-6" />;
      case '👑': return <Award className="h-6 w-6" />;
      case '⏱️': return <Target className="h-6 w-6" />;
      case '🧠': return <Zap className="h-6 w-6" />;
      case '🌟': return <TrendingUp className="h-6 w-6" />;
      case '🎯': return <Target className="h-6 w-6" />;
      case '📈': return <TrendingUp className="h-6 w-6" />;
      default: return <Star className="h-6 w-6" />;
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold mb-6">Achievements</h2>
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center">
          <Trophy className="h-6 w-6 mr-2 text-yellow-600" />
          Achievements & Badges
        </h2>
        <div className="text-gray-600">
          {achievements.length} unlocked
        </div>
      </div>

      {achievements.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center p-4 bg-gray-100 rounded-full mb-4">
            <Target className="h-12 w-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold mb-2">No Achievements Yet</h3>
          <p className="text-gray-600 mb-6">Start playing games and completing focus sessions to earn badges!</p>
          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">5</div>
              <div className="text-sm text-gray-600">Games to first badge</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">60</div>
              <div className="text-sm text-gray-600">Minutes for Focus Hour</div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {achievements.map((achievement, index) => (
              <div
                key={achievement.id || index}
                className={`${getBadgeColor(achievement.title)} text-white rounded-xl p-6 transform hover:scale-105 transition-transform duration-300`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-3xl">{achievement.icon}</div>
                  <div className="text-sm bg-white/20 px-2 py-1 rounded">NEW</div>
                </div>
                <h3 className="text-lg font-bold mb-2">{achievement.title}</h3>
                <p className="text-white/80 text-sm">{achievement.description}</p>
              </div>
            ))}
          </div>

          {/* Achievement Progress */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4">Next Milestones</h3>
            <div className="space-y-4">
              {[
                { title: 'Focus Marathon', target: 500, current: achievements.some(a => a.id === 'deep-worker') ? 300 : 0, unit: 'minutes' },
                { title: 'Game Pro', target: 20, current: achievements.filter(a => a.id.includes('game')).length, unit: 'games' },
                { title: 'Consistency King', target: 7, current: 3, unit: 'days streak' }
              ].map((milestone, index) => {
                const progress = (milestone.current / milestone.target) * 100;
                
                return (
                  <div key={index}>
                    <div className="flex justify-between text-sm text-gray-700 mb-1">
                      <span>{milestone.title}</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {milestone.current} / {milestone.target} {milestone.unit}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AchievementBadges;