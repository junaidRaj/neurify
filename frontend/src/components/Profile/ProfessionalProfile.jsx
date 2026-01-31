import React, { useState } from 'react';
import { Briefcase, Target, TrendingUp, BarChart3, Users, Award, Clock, Zap } from 'lucide-react';

const ProfessionalProfile = ({ user, stats }) => {
  const [workGoals, setWorkGoals] = useState({
    dailyDeepWork: 180,
    weeklyTasks: 15,
    meetingFocus: 90,
    projectDeadlines: 4
  });

  const [projects, setProjects] = useState([
    { name: 'Q1 Marketing Campaign', progress: 75, deadline: '2025-03-15', priority: 'High' },
    { name: 'Product Launch', progress: 45, deadline: '2025-04-30', priority: 'Critical' },
    { name: 'Team Training', progress: 90, deadline: '2025-02-28', priority: 'Medium' },
    { name: 'Annual Report', progress: 30, deadline: '2025-03-31', priority: 'High' }
  ]);

  const productivityMetrics = [
    { label: 'Meeting Efficiency', value: 78, target: 85, icon: Users },
    { label: 'Task Completion', value: 92, target: 90, icon: Target },
    { label: 'Focus Retention', value: 65, target: 80, icon: TrendingUp },
    { label: 'Deep Work', value: 120, target: 180, icon: Clock, unit: 'min' }
  ];

  const calculateProductivityScore = () => {
    if (!stats) return 0;
    const focusScore = stats.averageFocusScore || 0;
    const totalFocus = (stats.totalFocusTime || 0) / 60;
    const consistency = stats.totalSessions || 0;
    
    return Math.min(100, Math.round(
      (focusScore * 0.5) + 
      (Math.min(totalFocus, 500) / 500 * 30) + 
      (Math.min(consistency, 30) / 30 * 20)
    ));
  };

  return (
    <div className="space-y-8">
      {/* Professional Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl p-8">
        <div className="flex items-center mb-6">
          <Briefcase className="h-12 w-12 mr-4" />
          <div>
            <h2 className="text-3xl font-bold">Professional Performance Hub</h2>
            <p className="text-indigo-100">Maximize productivity with data-driven focus optimization</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{Math.round(calculateProductivityScore())}%</div>
            <div className="text-sm">Productivity Score</div>
          </div>
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{stats?.totalSessions || 0}</div>
            <div className="text-sm">Work Sessions</div>
          </div>
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{Math.floor((stats?.totalFocusTime || 0) / 60)}</div>
            <div className="text-sm">Focus Hours</div>
          </div>
          <div className="bg-white/20 p-4 rounded-xl">
            <div className="text-2xl font-bold">{workGoals.projectDeadlines}</div>
            <div className="text-sm">Active Projects</div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold mb-6 flex items-center">
          <BarChart3 className="h-5 w-5 mr-2 text-indigo-600" />
          Performance Dashboard
        </h3>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {productivityMetrics.map((metric, index) => {
            const Icon = metric.icon;
            const percentage = metric.unit === 'min' ? 
              Math.round((metric.value / metric.target) * 100) : metric.value;
              
            return (
              <div key={index} className="border border-gray-200 rounded-xl p-4">
                <div className="flex items-center mb-3">
                  <Icon className="h-5 w-5 text-indigo-600 mr-2" />
                  <span className="text-sm font-medium text-gray-700">{metric.label}</span>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-2xl font-bold">
                      {metric.value}{metric.unit === 'min' ? 'm' : '%'}
                    </div>
                    <div className="text-xs text-gray-500">
                      Target: {metric.target}{metric.unit === 'min' ? 'm' : '%'}
                    </div>
                  </div>
                  <div className={`text-sm font-bold ${
                    metric.unit === 'min' 
                      ? (metric.value >= metric.target ? 'text-green-600' : 'text-yellow-600')
                      : (metric.value >= metric.target ? 'text-green-600' : 'text-red-600')
                  }`}>
                    {metric.unit === 'min' ? `${Math.round(percentage)}%` : `${metric.value >= metric.target ? '✓' : '✗'}`}
                  </div>
                </div>
                {metric.unit === 'min' && (
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          percentage >= 100 ? 'bg-green-500' : 
                          percentage >= 80 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Project Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center">
            <Target className="h-5 w-5 mr-2 text-green-600" />
            Project Portfolio
          </h3>
          
          <div className="space-y-4">
            {projects.map((project, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-bold">{project.name}</h4>
                    <div className="flex items-center text-sm text-gray-600 mt-1">
                      <Clock className="h-4 w-4 mr-1" />
                      Due: {new Date(project.deadline).toLocaleDateString()}
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    project.priority === 'Critical' ? 'bg-red-100 text-red-800' :
                    project.priority === 'High' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {project.priority}
                  </span>
                </div>
                
                <div className="mb-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{project.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        project.progress >= 75 ? 'bg-green-500' :
                        project.progress >= 50 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Work Goals */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
            Professional Goals
          </h3>
          
          <div className="space-y-6">
            {Object.entries(workGoals).map(([key, value]) => (
              <div key={key}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700">
                    {key.replace(/([A-Z])/g, ' $1').trim().replace('daily', 'Daily').replace('weekly', 'Weekly')}
                  </span>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      value={value}
                      onChange={(e) => setWorkGoals({...workGoals, [key]: parseFloat(e.target.value)})}
                      className="w-24 border rounded px-3 py-1 text-right"
                    />
                    <span className="text-gray-500 text-sm">
                      {key.includes('DeepWork') || key.includes('Focus') ? 'min' : key.includes('Deadlines') ? 'projects' : 'tasks'}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-indigo-500 h-2 rounded-full"
                    style={{ width: '65%' }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-bold mb-2 flex items-center">
              <Zap className="h-4 w-4 mr-2 text-yellow-600" />
              Weekly Focus Challenge
            </h4>
            <p className="text-sm text-blue-700">
              Complete 5 deep work sessions this week to unlock the "Deep Work Master" badge and improve your productivity score by 15%.
            </p>
          </div>
        </div>
      </div>

      {/* Leadership & Team Section */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-2xl p-8">
        <h3 className="text-2xl font-bold mb-6 flex items-center">
          <Users className="h-6 w-6 mr-3" />
          Leadership Development
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/20 p-6 rounded-xl">
            <h4 className="font-bold text-lg mb-3">Decision Making</h4>
            <ul className="space-y-2 text-blue-100">
              <li>• Focus-enhanced analysis</li>
              <li>• Reduced cognitive bias</li>
              <li>• Faster processing</li>
            </ul>
          </div>
          
          <div className="bg-white/20 p-6 rounded-xl">
            <h4 className="font-bold text-lg mb-3">Team Management</h4>
            <ul className="space-y-2 text-blue-100">
              <li>• Meeting focus tracking</li>
              <li>• Task delegation tools</li>
              <li>• Progress monitoring</li>
            </ul>
          </div>
          
          <div className="bg-white/20 p-6 rounded-xl">
            <h4 className="font-bold text-lg mb-3">Skill Development</h4>
            <ul className="space-y-2 text-blue-100">
              <li>• Cognitive training</li>
              <li>• Time management</li>
              <li>• Stress resilience</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Professional Badges */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold mb-6 flex items-center">
          <Award className="h-5 w-5 mr-2 text-yellow-600" />
          Professional Certifications
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Focus Master', requirements: '100+ focus hours', icon: '🧠' },
            { name: 'Productivity Pro', requirements: '90%+ focus score', icon: '⚡' },
            { name: 'Meeting Maestro', requirements: '50+ focused meetings', icon: '📊' }
          ].map((badge, index) => (
            <div key={index} className="border-2 border-yellow-200 rounded-xl p-6 text-center bg-gradient-to-b from-yellow-50 to-white">
              <div className="text-4xl mb-3">{badge.icon}</div>
              <h4 className="font-bold text-lg mb-2">{badge.name}</h4>
              <p className="text-sm text-gray-600 mb-4">{badge.requirements}</p>
              <button className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-yellow-200">
                View Requirements
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfessionalProfile;