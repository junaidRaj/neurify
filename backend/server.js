const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Mock database (replace with MongoDB/Firebase later)
let users = [];
let sessions = [];

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'neurify-secret-key-2025';

// 1. USER REGISTRATION
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // Check if user exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const user = {
      id: Date.now().toString(),
      name,
      email,
      password: hashedPassword,
      role: role || 'general',
      createdAt: new Date().toISOString(),
      profile: {
        focusScore: 0,
        totalSessions: 0,
        bestScore: 0
      }
    };
    
    users.push(user);
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    });
    
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// 2. USER LOGIN
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    
    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    });
    
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// 3. GET USER PROFILE (Protected)
app.get('/api/user/profile', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      profile: user.profile
    }
  });
});

// 4. SAVE GAME SCORE
app.post('/api/games/save-score', authenticateToken, (req, res) => {
  try {
    const { gameType, score, level, time, accuracy } = req.body;
    
    const session = {
      userId: req.user.userId,
      gameType,
      score,
      level,
      time,
      accuracy,
      timestamp: new Date().toISOString()
    };
    
    sessions.push(session);
    
    // Update user's best score if needed
    const user = users.find(u => u.id === req.user.userId);
    if (user) {
      user.profile.totalSessions = (user.profile.totalSessions || 0) + 1;
      if (score > user.profile.bestScore) {
        user.profile.bestScore = score;
      }
    }
    
    res.json({ message: 'Score saved successfully', session });
    
  } catch (error) {
    res.status(500).json({ error: 'Failed to save score' });
  }
});

// 5. GET USER GAMES HISTORY
app.get('/api/games/history', authenticateToken, (req, res) => {
  const userSessions = sessions.filter(s => s.userId === req.user.userId);
  res.json({ sessions: userSessions });
});

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
}

// Keep your existing EEG endpoints...
// Mock EEG Data Endpoint
app.get('/api/eeg/current', (req, res) => {
  const mockEEG = {
    alpha: Math.random() * 0.5 + 0.3,
    beta: Math.random() * 0.4 + 0.3,
    theta: Math.random() * 0.3 + 0.1,
    gamma: Math.random() * 0.2 + 0.1,
    focusScore: Math.floor(Math.random() * 30 + 70),
    timestamp: new Date().toISOString(),
    mentalState: ['Focused', 'Relaxed', 'Distracted'][Math.floor(Math.random() * 3)]
  };
  res.json(mockEEG);
});

// Generate session data
app.get('/api/sessions', authenticateToken, (req, res) => {
  const userSessions = sessions.filter(s => s.userId === req.user.userId);
  
  // If no sessions, return mock data
  if (userSessions.length === 0) {
    const mockSessions = [];
    for (let i = 0; i < 7; i++) {
      mockSessions.push({
        date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toLocaleDateString(),
        focusScore: Math.floor(Math.random() * 30 + 65),
        duration: Math.floor(Math.random() * 45 + 15),
        gameScore: Math.floor(Math.random() * 1000 + 500)
      });
    }
    return res.json(mockSessions);
  }
  
  res.json(userSessions);
});

// Game scores storage
let gameScores = [];

// 6. GET ALL GAME SCORES FOR USER
app.get('/api/games/scores', authenticateToken, (req, res) => {
  const userScores = gameScores.filter(score => score.userId === req.user.userId);
  res.json({ scores: userScores });
});

// 7. GET LEADERBOARD
app.get('/api/games/leaderboard/:gameType', (req, res) => {
  const { gameType } = req.params;
  const gameScoresFiltered = gameScores.filter(score => score.gameType === gameType);
  
  // Sort by score descending, take top 10
  const leaderboard = gameScoresFiltered
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(score => ({
      username: score.username,
      score: score.score,
      level: score.level,
      date: score.timestamp
    }));
  
  res.json({ leaderboard });
});

// 8. GET USER STATISTICS
app.get('/api/games/stats', authenticateToken, (req, res) => {
  const userScores = gameScores.filter(score => score.userId === req.user.userId);
  
  const stats = {
    totalGames: userScores.length,
    averageScore: userScores.reduce((sum, score) => sum + score.score, 0) / (userScores.length || 1),
    bestScores: {},
    recentGames: userScores.slice(-5)
  };
  
  // Calculate best score for each game type
  const gameTypes = ['number-memory', 'pattern-replication', 'distraction-dodger', 'math-flash', 'focus-tracker'];
  gameTypes.forEach(type => {
    const typeScores = userScores.filter(score => score.gameType === type);
    if (typeScores.length > 0) {
      stats.bestScores[type] = Math.max(...typeScores.map(s => s.score));
    }
  });
  
  res.json({ stats });
});

// Pomodoro sessions storage
let pomodoroSessions = [];

// 9. SAVE POMODORO SESSION
app.post('/api/pomodoro/save-session', authenticateToken, (req, res) => {
  try {
    const { focusTime, breakTime, completedCycles, totalFocusTime, distractions, focusScore } = req.body;
    
    const session = {
      userId: req.user.userId,
      username: req.user.name,
      focusTime,
      breakTime,
      completedCycles,
      totalFocusTime,
      distractions: distractions || 0,
      focusScore: focusScore || 0,
      date: new Date().toISOString(),
      timestamp: Date.now()
    };
    
    pomodoroSessions.push(session);
    
    res.json({ 
      message: 'Pomodoro session saved successfully',
      session 
    });
    
  } catch (error) {
    res.status(500).json({ error: 'Failed to save session' });
  }
});

// 10. GET USER POMODORO SESSIONS
app.get('/api/pomodoro/sessions', authenticateToken, (req, res) => {
  const userSessions = pomodoroSessions.filter(session => session.userId === req.user.userId);
  res.json({ sessions: userSessions });
});

// 11. GET POMODORO STATISTICS
app.get('/api/pomodoro/stats', authenticateToken, (req, res) => {
  const userSessions = pomodoroSessions.filter(session => session.userId === req.user.userId);
  
  const stats = {
    totalSessions: userSessions.length,
    totalFocusTime: userSessions.reduce((sum, session) => sum + session.totalFocusTime, 0),
    totalCycles: userSessions.reduce((sum, session) => sum + session.completedCycles, 0),
    averageFocusScore: userSessions.length > 0 ? 
      userSessions.reduce((sum, session) => sum + session.focusScore, 0) / userSessions.length : 0,
    todaySessions: userSessions.filter(session => {
      const sessionDate = new Date(session.date).toDateString();
      const today = new Date().toDateString();
      return sessionDate === today;
    }).length,
    weeklyData: getWeeklyData(userSessions),
    recentSessions: userSessions.slice(-5)
  };
  
  res.json({ stats });
});

function getWeeklyData(sessions) {
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyData = weekDays.map(day => ({ day, focusTime: 0, sessions: 0 }));
  
  const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
  const recentSessions = sessions.filter(s => s.timestamp > oneWeekAgo);
  
  recentSessions.forEach(session => {
    const dayIndex = new Date(session.date).getDay();
    weeklyData[dayIndex].focusTime += session.totalFocusTime;
    weeklyData[dayIndex].sessions += 1;
  });
  
  return weeklyData;
}

// 12. SAVE USER GOALS
app.post('/api/pomodoro/save-goals', authenticateToken, (req, res) => {
  try {
    const { goals } = req.body;
    const user = users.find(u => u.id === req.user.userId);
    
    if (user) {
      user.goals = goals;
      res.json({ message: 'Goals saved successfully', goals });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to save goals' });
  }
});

// 13. GET USER GOALS
app.get('/api/pomodoro/goals', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);
  res.json({ goals: user?.goals || null });
});

// 14. UPDATE USER PROFILE
app.put('/api/user/profile', authenticateToken, (req, res) => {
  try {
    const { name, bio, avatar, preferences } = req.body;
    const user = users.find(u => u.id === req.user.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Update user fields
    if (name) user.name = name;
    if (bio) user.bio = bio;
    if (avatar) user.avatar = avatar;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };
    
    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        bio: user.bio,
        avatar: user.avatar,
        preferences: user.preferences,
        createdAt: user.createdAt,
        profile: user.profile
      }
    });
    
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// 15. GET USER'S GAME STATISTICS
app.get('/api/user/game-stats', authenticateToken, (req, res) => {
  try {
    const userSessions = gameSessions.filter(session => session.userId === req.user.userId);
    const pomodoroSessionsUser = pomodoroSessions.filter(session => session.userId === req.user.userId);
    
    // Calculate game statistics
    const gameStats = {
      numberMemory: calculateGameStats(userSessions, 'number-memory'),
      patternReplication: calculateGameStats(userSessions, 'pattern-replication'),
      distractionDodger: calculateGameStats(userSessions, 'distraction-dodger'),
      mathFlash: calculateGameStats(userSessions, 'math-flash'),
      focusTracker: calculateGameStats(userSessions, 'focus-tracker'),
      pomodoro: {
        totalSessions: pomodoroSessionsUser.length,
        totalFocusTime: pomodoroSessionsUser.reduce((sum, session) => sum + session.totalFocusTime, 0),
        averageScore: pomodoroSessionsUser.length > 0 ? 
          pomodoroSessionsUser.reduce((sum, session) => sum + session.focusScore, 0) / pomodoroSessionsUser.length : 0,
        bestScore: Math.max(...pomodoroSessionsUser.map(s => s.focusScore), 0)
      }
    };
    
    res.json({ gameStats });
    
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch game stats' });
  }
});

function calculateGameStats(sessions, gameType) {
  const gameSessions = sessions.filter(s => s.gameType === gameType);
  
  if (gameSessions.length === 0) {
    return {
      totalGames: 0,
      averageScore: 0,
      bestScore: 0,
      totalTime: 0,
      lastPlayed: null
    };
  }
  
  return {
    totalGames: gameSessions.length,
    averageScore: gameSessions.reduce((sum, s) => sum + s.score, 0) / gameSessions.length,
    bestScore: Math.max(...gameSessions.map(s => s.score)),
    totalTime: gameSessions.reduce((sum, s) => sum + (s.time || 0), 0),
    lastPlayed: gameSessions[gameSessions.length - 1]?.timestamp
  };
}

// 16. GET USER ACHIEVEMENTS
app.get('/api/user/achievements', authenticateToken, (req, res) => {
  const userSessions = gameSessions.filter(session => session.userId === req.user.userId);
  const pomodoroSessionsUser = pomodoroSessions.filter(session => session.userId === req.user.userId);
  
  const achievements = calculateAchievements(userSessions, pomodoroSessionsUser);
  
  res.json({ achievements });
});

function calculateAchievements(gameSessions, pomodoroSessions) {
  const achievements = [];
  
  // Game achievements
  const totalGames = gameSessions.length;
  const totalFocusTime = pomodoroSessions.reduce((sum, s) => sum + s.totalFocusTime, 0) / 60; // in minutes
  
  if (totalGames >= 1) achievements.push({ id: 'first-game', title: 'First Game', description: 'Played your first focus game', icon: '🎮' });
  if (totalGames >= 10) achievements.push({ id: 'regular-player', title: 'Regular Player', description: 'Played 10 games', icon: '🏆' });
  if (totalGames >= 50) achievements.push({ id: 'gaming-master', title: 'Gaming Master', description: 'Played 50 games', icon: '👑' });
  
  if (totalFocusTime >= 60) achievements.push({ id: 'focus-hour', title: 'Focus Hour', description: 'Completed 60+ minutes of focus time', icon: '⏱️' });
  if (totalFocusTime >= 300) achievements.push({ id: 'deep-worker', title: 'Deep Worker', description: 'Completed 5+ hours of focus time', icon: '🧠' });
  if (totalFocusTime >= 1000) achievements.push({ id: 'focus-master', title: 'Focus Master', description: 'Completed 1000+ minutes of focus time', icon: '🌟' });
  
  // Check for game-specific achievements
  const gameTypes = ['number-memory', 'pattern-replication', 'distraction-dodger', 'math-flash', 'focus-tracker'];
  gameTypes.forEach(gameType => {
    const gameStats = calculateGameStats(gameSessions, gameType);
    if (gameStats.bestScore > 500) {
      achievements.push({
        id: `${gameType}-expert`,
        title: `${gameType.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} Expert`,
        description: `Scored 500+ in ${gameType}`,
        icon: '🎯'
      });
    }
  });
  
  // Streak achievements
  if (pomodoroSessions.length >= 3) {
    achievements.push({ id: 'consistency', title: 'Consistency', description: 'Completed 3+ focus sessions', icon: '📈' });
  }
  
  return achievements;
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});