import SoundPlayer from './SoundPlayer';
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Target, Timer, Brain, Coffee, Zap } from 'lucide-react';


const PomodoroTimer = ({ onSessionComplete, userId }) => {
  const [timerState, setTimerState] = useState('stopped'); // stopped, running, paused
  const [mode, setMode] = useState('focus'); // focus, shortBreak, longBreak
  const [timeLeft, setTimeLeft] = useState(25 * 60); // in seconds
  const [cycles, setCycles] = useState(0);
  const [totalFocusTime, setTotalFocusTime] = useState(0);
  const [distractions, setDistractions] = useState(0);
  const [focusScore, setFocusScore] = useState(100);
  const [settings, setSettings] = useState({
    focusTime: 25,
    shortBreak: 5,
    longBreak: 15,
    cyclesBeforeLongBreak: 4
  });
  const [showSettings, setShowSettings] = useState(false);
  
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const distractionTimerRef = useRef(null);

  const modes = {
    focus: {
      name: 'Focus',
      color: 'bg-red-500',
      icon: Brain,
      initialTime: settings.focusTime * 60
    },
    shortBreak: {
      name: 'Short Break',
      color: 'bg-green-500',
      icon: Coffee,
      initialTime: settings.shortBreak * 60
    },
    longBreak: {
      name: 'Long Break',
      color: 'bg-blue-500',
      icon: Target,
      initialTime: settings.longBreak * 60
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startTimer = () => {
    if (timerState === 'running') return;
    
    setTimerState('running');
    startTimeRef.current = Date.now();
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          completeTimer();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Start distraction monitoring
    distractionTimerRef.current = setInterval(() => {
      // Simulate distractions (in real app, this would track actual distractions)
      if (mode === 'focus' && Math.random() > 0.8) {
        setDistractions(prev => prev + 1);
        setFocusScore(prev => Math.max(0, prev - 1));
      }
    }, 30000); // Check every 30 seconds
  };

  const pauseTimer = () => {
    if (timerState !== 'running') return;
    
    setTimerState('paused');
    clearInterval(timerRef.current);
    clearInterval(distractionTimerRef.current);
  };

  const resetTimer = () => {
    clearInterval(timerRef.current);
    clearInterval(distractionTimerRef.current);
    
    setTimerState('stopped');
    setTimeLeft(modes[mode].initialTime);
    setDistractions(0);
    setFocusScore(100);
  };

  const skipTimer = () => {
    clearInterval(timerRef.current);
    clearInterval(distractionTimerRef.current);
    
    if (mode === 'focus') {
      setTotalFocusTime(prev => prev + (settings.focusTime * 60 - timeLeft));
    }
    
    if (mode === 'focus' && cycles < settings.cyclesBeforeLongBreak - 1) {
      setMode('shortBreak');
      setTimeLeft(settings.shortBreak * 60);
    } else if (mode === 'focus') {
      setMode('longBreak');
      setTimeLeft(settings.longBreak * 60);
      setCycles(prev => prev + 1);
    } else {
      setMode('focus');
      setTimeLeft(settings.focusTime * 60);
    }
    
    setTimerState('stopped');
    setDistractions(0);
    setFocusScore(100);
  };

  const completeTimer = () => {
    clearInterval(timerRef.current);
    clearInterval(distractionTimerRef.current);
    
    if (mode === 'focus') {
      setTotalFocusTime(prev => prev + settings.focusTime * 60);
      
      if (cycles >= settings.cyclesBeforeLongBreak - 1) {
        setMode('longBreak');
        setTimeLeft(settings.longBreak * 60);
        setCycles(prev => prev + 1);
      } else {
        setMode('shortBreak');
        setTimeLeft(settings.shortBreak * 60);
      }
      
      // Save session data if this was a focus session
      if (onSessionComplete) {
        onSessionComplete({
          focusTime: settings.focusTime,
          breakTime: mode === 'longBreak' ? settings.longBreak : settings.shortBreak,
          completedCycles: cycles + (mode === 'focus' ? 1 : 0),
          totalFocusTime: totalFocusTime + (mode === 'focus' ? settings.focusTime * 60 : 0),
          distractions,
          focusScore
        });
      }
    } else {
      // Break completed, start next focus session
      setMode('focus');
      setTimeLeft(settings.focusTime * 60);
    }
    
    setTimerState('stopped');
    setDistractions(0);
    setFocusScore(100);
  };

  const updateSettings = (newSettings) => {
    setSettings(newSettings);
    setTimeLeft(newSettings.focusTime * 60);
    localStorage.setItem('pomodoroSettings', JSON.stringify(newSettings));
  };

  useEffect(() => {
    // Load saved settings
    const savedSettings = localStorage.getItem('pomodoroSettings');
    if (savedSettings) {
      updateSettings(JSON.parse(savedSettings));
    }
    
    return () => {
      clearInterval(timerRef.current);
      clearInterval(distractionTimerRef.current);
    };
  }, []);

  const currentMode = modes[mode];
  const Icon = currentMode.icon;
  const progress = ((currentMode.initialTime - timeLeft) / currentMode.initialTime) * 100;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 max-w-4xl mx-auto">
      {/* Timer Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full mb-4">
          <Timer className="h-12 w-12 text-blue-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Pomodoro Focus Timer</h2>
        <p className="text-gray-600">Work in focused sprints, take regular breaks</p>
      </div>

      {/* Timer Display */}
      <div className="mb-8">
        <div className={`relative w-64 h-64 mx-auto mb-6 ${currentMode.color} rounded-full`}>
          {/* Progress circle */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-5xl font-bold text-white mb-2">{formatTime(timeLeft)}</div>
              <div className="flex items-center justify-center text-white">
                <Icon className="h-6 w-6 mr-2" />
                <span className="text-xl">{currentMode.name}</span>
              </div>
            </div>
          </div>
          
          {/* Progress ring */}
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle
              cx="128"
              cy="128"
              r="120"
              stroke="white"
              strokeWidth="8"
              fill="none"
              strokeDasharray="754"
              strokeDashoffset={754 - (progress * 7.54)}
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Timer Controls */}
        <div className="flex justify-center space-x-4 mb-8">
          {timerState !== 'running' ? (
            <button
              onClick={startTimer}
              className="flex items-center bg-green-600 text-white px-6 py-3 rounded-xl font-bold text-lg hover:bg-green-700 transition-all"
            >
              <Play className="h-5 w-5 mr-2" />
              Start Focus
            </button>
          ) : (
            <button
              onClick={pauseTimer}
              className="flex items-center bg-yellow-600 text-white px-6 py-3 rounded-xl font-bold text-lg hover:bg-yellow-700 transition-all"
            >
              <Pause className="h-5 w-5 mr-2" />
              Pause
            </button>
          )}
          
          <button
            onClick={resetTimer}
            className="flex items-center bg-gray-600 text-white px-6 py-3 rounded-xl font-bold text-lg hover:bg-gray-700 transition-all"
          >
            <RotateCcw className="h-5 w-5 mr-2" />
            Reset
          </button>
          
          <button
            onClick={skipTimer}
            className="flex items-center bg-purple-600 text-white px-6 py-3 rounded-xl font-bold text-lg hover:bg-purple-700 transition-all"
          >
            <SkipForward className="h-5 w-5 mr-2" />
            Skip
          </button>
        </div>
      </div>

      {/* Session Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <Target className="h-5 w-5 text-blue-600 mr-2" />
            <div className="text-sm text-gray-600">Focus Cycles</div>
          </div>
          <div className="text-2xl font-bold">{cycles}</div>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <Timer className="h-5 w-5 text-green-600 mr-2" />
            <div className="text-sm text-gray-600">Total Focus</div>
          </div>
          <div className="text-2xl font-bold">{Math.floor(totalFocusTime / 60)}m</div>
        </div>
        
        <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <Zap className="h-5 w-5 text-red-600 mr-2" />
            <div className="text-sm text-gray-600">Distractions</div>
          </div>
          <div className="text-2xl font-bold">{distractions}</div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl">
          <div className="flex items-center mb-2">
            <Brain className="h-5 w-5 text-purple-600 mr-2" />
            <div className="text-sm text-gray-600">Focus Score</div>
          </div>
          <div className="text-2xl font-bold">{focusScore}%</div>
        </div>
      </div>

      {/* Settings Panel */}
      <div className="bg-gray-50 rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold flex items-center">
            <Timer className="h-5 w-5 mr-2" />
            Timer Settings
          </h3>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="text-blue-600 hover:text-blue-800"
          >
            {showSettings ? 'Hide' : 'Customize'}
          </button>
        </div>
        
        {showSettings && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Focus Duration (minutes)
              </label>
              <input
                type="range"
                min="5"
                max="60"
                step="5"
                value={settings.focusTime}
                onChange={(e) => updateSettings({...settings, focusTime: parseInt(e.target.value)})}
                className="w-full"
              />
              <div className="text-center text-lg font-bold">{settings.focusTime} min</div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Short Break (minutes)
                </label>
                <input
                  type="range"
                  min="1"
                  max="15"
                  step="1"
                  value={settings.shortBreak}
                  onChange={(e) => updateSettings({...settings, shortBreak: parseInt(e.target.value)})}
                  className="w-full"
                />
                <div className="text-center font-bold">{settings.shortBreak} min</div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Long Break (minutes)
                </label>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="5"
                  value={settings.longBreak}
                  onChange={(e) => updateSettings({...settings, longBreak: parseInt(e.target.value)})}
                  className="w-full"
                />
                <div className="text-center font-bold">{settings.longBreak} min</div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cycles before long break
              </label>
              <input
                type="range"
                min="2"
                max="8"
                step="1"
                value={settings.cyclesBeforeLongBreak}
                onChange={(e) => updateSettings({...settings, cyclesBeforeLongBreak: parseInt(e.target.value)})}
                className="w-full"
              />
              <div className="text-center font-bold">{settings.cyclesBeforeLongBreak} cycles</div>
            </div>
          </div>
        )}
        
        {/* Quick Presets */}
        <div className="flex space-x-2 mt-4">
          <button
            onClick={() => updateSettings({ focusTime: 25, shortBreak: 5, longBreak: 15, cyclesBeforeLongBreak: 4 })}
            className="flex-1 bg-blue-100 text-blue-700 py-2 rounded-lg hover:bg-blue-200"
          >
            Standard (25/5)
          </button>
          <button
            onClick={() => updateSettings({ focusTime: 50, shortBreak: 10, longBreak: 20, cyclesBeforeLongBreak: 3 })}
            className="flex-1 bg-green-100 text-green-700 py-2 rounded-lg hover:bg-green-200"
          >
            Deep Work (50/10)
          </button>
          <button
            onClick={() => updateSettings({ focusTime: 15, shortBreak: 3, longBreak: 10, cyclesBeforeLongBreak: 6 })}
            className="flex-1 bg-purple-100 text-purple-700 py-2 rounded-lg hover:bg-purple-200"
          >
            Quick Sprints (15/3)
          </button>
        </div>
      </div>

            {/* Sound Player */}
        <div className="mb-6">
        <SoundPlayer />
        </div>

      {/* Tips Section */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center">
          <Brain className="h-5 w-5 mr-2 text-blue-600" />
          Focus Tips for This Session
        </h3>
        <ul className="space-y-2 text-gray-700">
          <li>• Turn off notifications and close unnecessary tabs</li>
          <li>• Have a clear goal for this focus session</li>
          <li>• Keep water nearby to stay hydrated</li>
          <li>• During breaks, stand up and stretch</li>
          <li>• Use the distraction counter to build awareness</li>
        </ul>
      </div>
    </div>
  );
};

export default PomodoroTimer;