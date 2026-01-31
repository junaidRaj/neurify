import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Calendar, Target, Clock, Zap } from 'lucide-react';
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const SessionAnalytics = ({ sessions }) => {
  const [timeRange, setTimeRange] = useState('week'); // week, month, all
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (sessions.length > 0) {
      calculateStats();
    }
  }, [sessions, timeRange]);

  const calculateStats = () => {
    const filteredSessions = filterSessionsByTimeRange(sessions);
    
    const totalFocusTime = filteredSessions.reduce((sum, session) => sum + session.totalFocusTime, 0);
    const totalSessions = filteredSessions.length;
    const totalCycles = filteredSessions.reduce((sum, session) => sum + session.completedCycles, 0);
    const avgFocusScore = filteredSessions.reduce((sum, session) => sum + session.focusScore, 0) / totalSessions;
    const avgDistractions = filteredSessions.reduce((sum, session) => sum + session.distractions, 0) / totalSessions;
    
    const bestSession = filteredSessions.reduce((best, session) => 
      session.focusScore > best.focusScore ? session : best, filteredSessions[0] || {}
    );
    
    const dailyData = getDailyData(filteredSessions);
    
    setStats({
      totalFocusTime,
      totalSessions,
      totalCycles,
      avgFocusScore,
      avgDistractions,
      bestSession,
      dailyData
    });
  };

  const filterSessionsByTimeRange = (sessions) => {
    const now = Date.now();
    let cutoff;
    
    switch(timeRange) {
      case 'week':
        cutoff = now - (7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        cutoff = now - (30 * 24 * 60 * 60 * 1000);
        break;
      default:
        return sessions;
    }
    
    return sessions.filter(session => new Date(session.date).getTime() > cutoff);
  };

  const getDailyData = (sessions) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dailyData = days.map(day => ({ day, focusTime: 0, sessions: 0 }));
    
    sessions.forEach(session => {
      const dayIndex = (new Date(session.date).getDay() + 6) % 7; // Make Monday index 0
      dailyData[dayIndex].focusTime += session.totalFocusTime / 60; // Convert to minutes
      dailyData[dayIndex].sessions += 1;
    });
    
    return dailyData;
  };

  const focusTimeChartData = {
    labels: stats?.dailyData.map(d => d.day) || [],
    datasets: [
      {
        label: 'Focus Time (minutes)',
        data: stats?.dailyData.map(d => d.focusTime) || [],
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2
      }
    ]
  };

  const sessionsChartData = {
    labels: stats?.dailyData.map(d => d.day) || [],
    datasets: [
      {
        label: 'Sessions Completed',
        data: stats?.dailyData.map(d => d.sessions) || [],
        backgroundColor: 'rgba(139, 92, 246, 0.5)',
        borderColor: 'rgb(139, 92, 246)',
        borderWidth: 2,
        tension: 0.4
      }
    ]
  };

  if (!stats) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">No session data available yet</p>
        <p className="text-sm text-gray-400">Complete focus sessions to see analytics</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold flex items-center">
            <BarChart3 className="h-6 w-6 mr-2 text-blue-600" />
            Session Analytics
          </h2>
          <p className="text-gray-600">Track your focus productivity over time</p>
        </div>
        
        <div className="flex space-x-2 mt-4 md:mt-0">
          {['week', 'month', 'all'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg ${
                timeRange === range
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <Clock className="h-5 w-5 text-blue-600 mr-2" />
            <div className="text-sm text-gray-600">Total Focus</div>
          </div>
          <div className="text-2xl font-bold">{Math.floor(stats.totalFocusTime / 60)}m</div>
          <div className="text-xs text-gray-500">{stats.totalSessions} sessions</div>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <Target className="h-5 w-5 text-green-600 mr-2" />
            <div className="text-sm text-gray-600">Cycles</div>
          </div>
          <div className="text-2xl font-bold">{stats.totalCycles}</div>
          <div className="text-xs text-gray-500">Focus cycles completed</div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <TrendingUp className="h-5 w-5 text-purple-600 mr-2" />
            <div className="text-sm text-gray-600">Avg Focus Score</div>
          </div>
          <div className="text-2xl font-bold">{Math.round(stats.avgFocusScore)}%</div>
          <div className="text-xs text-gray-500">Session quality</div>
        </div>
        
        <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <Zap className="h-5 w-5 text-red-600 mr-2" />
            <div className="text-sm text-gray-600">Avg Distractions</div>
          </div>
          <div className="text-2xl font-bold">{Math.round(stats.avgDistractions)}</div>
          <div className="text-xs text-gray-500">Per session</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-lg font-bold mb-4">Daily Focus Time</h3>
          <div className="h-64">
            <Bar 
              data={focusTimeChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: {
                    beginAtZero: true,
                    title: {
                      display: true,
                      text: 'Minutes'
                    }
                  }
                }
              }}
            />
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-bold mb-4">Sessions Trend</h3>
          <div className="h-64">
            <Line 
              data={sessionsChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      stepSize: 1
                    }
                  }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Best Session */}
      {stats.bestSession && (
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 mb-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <Target className="h-5 w-5 mr-2 text-yellow-600" />
            Best Session
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-sm text-gray-600">Date</div>
              <div className="font-bold">{new Date(stats.bestSession.date).toLocaleDateString()}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Focus Score</div>
              <div className="font-bold text-2xl text-green-600">{stats.bestSession.focusScore}%</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Focus Time</div>
              <div className="font-bold">{Math.floor(stats.bestSession.totalFocusTime / 60)} minutes</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Cycles</div>
              <div className="font-bold">{stats.bestSession.completedCycles}</div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Sessions */}
      <div>
        <h3 className="text-xl font-bold mb-4">Recent Sessions</h3>
        {sessions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3">Date</th>
                  <th className="text-left py-3">Focus Time</th>
                  <th className="text-left py-3">Cycles</th>
                  <th className="text-left py-3">Distractions</th>
                  <th className="text-left py-3">Focus Score</th>
                </tr>
              </thead>
              <tbody>
                {sessions.slice(0, 5).map((session, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-3">{new Date(session.date).toLocaleDateString()}</td>
                    <td className="py-3">{Math.floor(session.totalFocusTime / 60)}m</td>
                    <td className="py-3">{session.completedCycles}</td>
                    <td className="py-3">{session.distractions}</td>
                    <td className="py-3">
                      <div className="flex items-center">
                        <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${session.focusScore}%` }}
                          ></div>
                        </div>
                        <span>{session.focusScore}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No sessions recorded yet</p>
        )}
      </div>
    </div>
  );
};

export default SessionAnalytics;