import React, { useState, useEffect } from 'react';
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
import { Brain, Timer, Target, Activity } from 'lucide-react';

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

const Dashboard = () => {
  const [eegData, setEegData] = useState(null);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    // Fetch mock EEG data
    fetch('http://localhost:5000/api/eeg/current')
      .then(res => res.json())
      .then(data => setEegData(data));

    // Fetch sessions
    fetch('http://localhost:5000/api/sessions')
      .then(res => res.json())
      .then(data => setSessions(data));
  }, []);

  const focusData = {
    labels: sessions.map(s => s.date),
    datasets: [{
      label: 'Focus Score',
      data: sessions.map(s => s.focusScore),
      borderColor: 'rgb(59, 130, 246)',
      backgroundColor: 'rgba(59, 130, 246, 0.5)',
    }]
  };

  const brainwaveData = {
    labels: ['Alpha', 'Beta', 'Theta', 'Gamma'],
    datasets: [{
      data: eegData ? [eegData.alpha, eegData.beta, eegData.theta, eegData.gamma] : [0.3, 0.4, 0.2, 0.1],
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(139, 92, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(245, 158, 11, 0.8)'
      ]
    }]
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Neurify Dashboard</h1>
        <p className="text-gray-600">Monitor your cognitive focus in real-time</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center">
            <Brain className="h-8 w-8 text-blue-500 mr-4" />
            <div>
              <p className="text-gray-500">Current Focus</p>
              <h3 className="text-2xl font-bold">{eegData?.focusScore || 75}%</h3>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center">
            <Timer className="h-8 w-8 text-purple-500 mr-4" />
            <div>
              <p className="text-gray-500">Avg Session</p>
              <h3 className="text-2xl font-bold">
                {sessions.length > 0 ? Math.round(sessions.reduce((a, b) => a + b.duration, 0) / sessions.length) : 25}m
              </h3>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center">
            <Target className="h-8 w-8 text-green-500 mr-4" />
            <div>
              <p className="text-gray-500">Best Score</p>
              <h3 className="text-2xl font-bold">
                {sessions.length > 0 ? Math.max(...sessions.map(s => s.focusScore)) : 85}%
              </h3>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-yellow-500 mr-4" />
            <div>
              <p className="text-gray-500">Mental State</p>
              <h3 className="text-2xl font-bold">{eegData?.mentalState || 'Calm'}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4">Focus Trend (7 Days)</h2>
          <Line data={focusData} options={{ responsive: true }} />
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4">Brainwave Distribution</h2>
          <div className="h-64">
            <Doughnut data={brainwaveData} options={{ responsive: true }} />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="flex space-x-4">
          <button className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            Start Focus Session
          </button>
          <button className="px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600">
            Play Focus Game
          </button>
          <button className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600">
            View Insights
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;