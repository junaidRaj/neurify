import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gamepad2, Trophy, BarChart3, Target, Brain, Clock, Zap } from 'lucide-react';
import NumberMemory from '../components/Games/NumberMemory';
import PatternReplication from '../components/Games/PatternReplication';
import DistractionDodger from '../components/Games/DistractionDodger';
import MathFlash from '../components/Games/MathFlash';
import FocusTracker from '../components/Games/FocusTracker';

const Games = () => {
  const [activeGame, setActiveGame] = useState('menu');
  const [stats, setStats] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const navigate = useNavigate();

  const games = [
    { id: 'number-memory', name: 'Number Memory', icon: Brain, color: 'blue', description: 'Remember and recall number sequences' },
    { id: 'pattern-replication', name: 'Pattern Replication', icon: Target, color: 'purple', description: 'Memorize and replicate flashing patterns' },
    { id: 'distraction-dodger', name: 'Distraction Dodger', icon: Zap, color: 'red', description: 'Click targets while avoiding distractions' },
    { id: 'math-flash', name: 'Math Flash', icon: BarChart3, color: 'green', description: 'Solve quick math problems under time pressure' },
    { id: 'focus-tracker', name: 'Focus Tracker', icon: Clock, color: 'yellow', description: 'Track moving dot without losing focus' },
  ];

  useEffect(() => {
    fetchUserStats();
    fetchLeaderboard();
  }, []);

  const fetchUserStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/games/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setStats(data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/games/leaderboard/number-memory');
      const data = await response.json();
      setLeaderboard(data.leaderboard);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    }
  };

  const saveGameScore = async (gameData) => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      
      const scoreData = {
        ...gameData,
        userId: user.id,
        username: user.name,
        timestamp: new Date().toISOString()
      };

      const response = await fetch('http://localhost:5000/api/games/save-score', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(scoreData)
      });

      const data = await response.json();
      if (data.message === 'Score saved successfully') {
        fetchUserStats(); // Refresh stats
        fetchLeaderboard(); // Refresh leaderboard
      }
      return data;
    } catch (error) {
      console.error('Error saving score:', error);
    }
  };

  const renderGame = () => {
    const gameProps = { onComplete: saveGameScore, onBack: () => setActiveGame('menu') };
    
    switch(activeGame) {
      case 'number-memory': return <NumberMemory {...gameProps} />;
      case 'pattern-replication': return <PatternReplication {...gameProps} />;
      case 'distraction-dodger': return <DistractionDodger {...gameProps} />;
      case 'math-flash': return <MathFlash {...gameProps} />;
      case 'focus-tracker': return <FocusTracker {...gameProps} />;
      default: return renderGameMenu();
    }
  };

  const renderGameMenu = () => (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center p-4 bg-blue-100 rounded-full mb-4">
          <Gamepad2 className="h-12 w-12 text-blue-600" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Focus Enhancement Games</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Train your cognitive skills with scientifically designed games. Each game targets specific focus areas.
        </p>
      </div>

      {/* Stats Card */}
      {stats && (
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl p-6 mb-8 shadow-xl">
          <h2 className="text-2xl font-bold mb-4">Your Performance</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-white/20 rounded-lg">
              <div className="text-3xl font-bold">{stats.totalGames}</div>
              <div className="text-sm">Games Played</div>
            </div>
            <div className="text-center p-4 bg-white/20 rounded-lg">
              <div className="text-3xl font-bold">{Math.round(stats.averageScore)}</div>
              <div className="text-sm">Avg Score</div>
            </div>
            <div className="text-center p-4 bg-white/20 rounded-lg">
              <div className="text-3xl font-bold">{stats.bestScores['number-memory'] || 0}</div>
              <div className="text-sm">Best Memory Score</div>
            </div>
            <div className="text-center p-4 bg-white/20 rounded-lg">
              <div className="text-3xl font-bold">{stats.recentGames.length}</div>
              <div className="text-sm">Recent Games</div>
            </div>
          </div>
        </div>
      )}

      {/* Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {games.map((game) => {
          const Icon = game.icon;
          return (
            <div
              key={game.id}
              className={`bg-white rounded-2xl shadow-lg p-6 border-2 border-transparent hover:border-${game.color}-500 hover:shadow-xl transition-all duration-300 cursor-pointer`}
              onClick={() => setActiveGame(game.id)}
            >
              <div className={`inline-flex items-center justify-center p-3 bg-${game.color}-100 rounded-full mb-4`}>
                <Icon className={`h-8 w-8 text-${game.color}-600`} />
              </div>
              <h3 className="text-xl font-bold mb-2">{game.name}</h3>
              <p className="text-gray-600 mb-4">{game.description}</p>
              <div className="flex items-center text-sm text-gray-500">
                <Trophy className="h-4 w-4 mr-1" />
                <span>Best: {stats?.bestScores?.[game.id] || 0}</span>
              </div>
              <button className={`mt-4 w-full bg-${game.color}-600 text-white py-2 rounded-lg font-semibold hover:bg-${game.color}-700`}>
                Play Game
              </button>
            </div>
          );
        })}
      </div>

      {/* Leaderboard */}
      {leaderboard.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-6 flex items-center">
            <Trophy className="h-6 w-6 text-yellow-500 mr-2" />
            Number Memory Leaderboard
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3">Rank</th>
                  <th className="text-left py-3">Player</th>
                  <th className="text-left py-3">Score</th>
                  <th className="text-left py-3">Level</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((player, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-3">
                      <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${index < 3 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100'}`}>
                        {index + 1}
                      </div>
                    </td>
                    <td className="py-3 font-medium">{player.username}</td>
                    <td className="py-3">{player.score}</td>
                    <td className="py-3">Level {player.level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {renderGame()}
    </div>
  );
};

export default Games;