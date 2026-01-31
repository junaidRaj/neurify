import React, { useEffect, useState } from 'react';
import { Brain, Target, Timer, TrendingUp, BarChart3, Activity } from 'lucide-react';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const FocusStats = ({ userId }) => {
  const [stats, setStats] = useState(null);
  const [gameStats, setGameStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch pomodoro stats
      const pomodoroResponse = await fetch('http://localhost:5000/api/pomodoro/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // Fetch game stats
      const gameStatsResponse = await fetch('http://localhost:5000/api/user/game-stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (pomodoroResponse.ok && gameStatsResponse.ok) {
        const pomodoroData = await pomodoroResponse.json();
        const gameData = await gameStatsResponse.json();
        
        setStats(pomodoroData.stats);
        setGameStats(gameData.gameStats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  // Weekly focus chart data
  const weeklyChartData = {
    labels: stats?.weeklyData?.map(d => d.day) || [],
    datasets: [
      {
        label: 'Focus Time (minutes)',
        data: stats?.weeklyData?.map(d => Math.round(d.focusTime / 60)) || [],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  // Game distribution data
  const gameDistributionData = {
    labels: ['Number Memory', 'Pattern', 'Distraction', 'Math', 'Focus Tracker'],
    datasets: [
      {
        data: gameStats ? [
          gameStats.numberMemory.totalGames,
          gameStats.patternReplication.totalGames,
          gameStats.distractionDodger.totalGames,
          gameStats.mathFlash.totalGames,
          gameStats.focusTracker.totalGames
        ] : [0, 0, 0, 0, 0],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(245, 158, 11, 0.8)'
        ],
        borderWidth: 2
      }
    ]
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <h2 className="text-2xl font-bold mb-6 flex items-center">
        <Activity className="h-6 w-6 mr-2 text-blue-600" />
        Focus Statistics
      </h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <Timer className="h-5 w-5 text-blue-600 mr-2" />
            <div className="text-sm text-gray-600">Total Focus</div>
          </div>
          <div className="text-2xl font-bold">{Math.floor((stats?.totalFocusTime || 0) / 60)}m</div>
          <div className="text-xs text-gray-500">{stats?.totalSessions || 0} sessions</div>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <Brain className="h-5 w-5 text-green-600 mr-2" />
            <div className="text-sm text-gray-600">Avg Score</div>
          </div>
          <div className="text-2xl font-bold">{Math.round(stats?.averageFocusScore || 0)}%</div>
          <div className="text-xs text-gray-500">Focus quality</div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <Target className="h-5 w-5 text-purple-600 mr-2" />
            <div className="text-sm text-gray-600">Cycles</div>
          </div>
          <div className="text-2xl font-bold">{stats?.totalCycles || 0}</div>
          <div className="text-xs text-gray-500">Completed</div>
        </div>
        
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <TrendingUp className="h-5 w-5 text-yellow-600 mr-2" />
            <div className="text-sm text-gray-600">Games Played</div>
          </div>
          <div className="text-2xl font-bold">
            {gameStats ? 
              Object.values(gameStats).slice(0, -1).reduce((sum, game) => sum + game.totalGames, 0) : 0
            }
          </div>
          <div className="text-xs text-gray-500">Focus games</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-lg font-bold mb-4 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Weekly Focus Trend
          </h3>
          <div className="h-64">
            <Line 
              data={weeklyChartData}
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
          <h3 className="text-lg font-bold mb-4">Game Distribution</h3>
          <div className="h-64">
            <Doughnut 
              data={gameDistributionData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom'
                  }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Game Stats Table */}
      <div>
        <h3 className="text-lg font-bold mb-4">Game Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Game</th>
                <th className="text-left py-3">Games Played</th>
                <th className="text-left py-3">Avg Score</th>
                <th className="text-left py-3">Best Score</th>
                <th className="text-left py-3">Total Time</th>
              </tr>
            </thead>
            <tbody>
              {gameStats && Object.entries(gameStats).map(([game, stats]) => {
                if (game === 'pomodoro') return null;
                
                return (
                  <tr key={game} className="border-b hover:bg-gray-50">
                    <td className="py-3 font-medium capitalize">
                      {game.split(/(?=[A-Z])/).join(' ')}
                    </td>
                    <td className="py-3">{stats.totalGames}</td>
                    <td className="py-3">{Math.round(stats.averageScore)}</td>
                    <td className="py-3">
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                        {Math.round(stats.bestScore)}
                      </span>
                    </td>
                    <td className="py-3">{Math.round(stats.totalTime / 60)}m</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FocusStats;