import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Target, X, Star, Zap, AlertTriangle } from 'lucide-react';

const DistractionDodger = ({ onComplete, onBack }) => {
  const [gameState, setGameState] = useState('instructions');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [targets, setTargets] = useState([]);
  const [distractions, setDistractions] = useState([]);
  const [clickedTargets, setClickedTargets] = useState([]);
  const [missedTargets, setMissedTargets] = useState([]);
  const [falseClicks, setFalseClicks] = useState(0);
  const [gameHistory, setGameHistory] = useState([]);
  const gameAreaRef = useRef(null);

  const gameAreaWidth = 800;
  const gameAreaHeight = 500;

  const generateTargets = (count) => {
    const newTargets = [];
    for (let i = 0; i < count; i++) {
      newTargets.push({
        id: Date.now() + i,
        x: Math.random() * (gameAreaWidth - 50),
        y: Math.random() * (gameAreaHeight - 50),
        type: 'target',
        value: 10 * level
      });
    }
    return newTargets;
  };

  const generateDistractions = (count) => {
    const newDistractions = [];
    const distractionTypes = ['circle', 'square', 'triangle'];
    
    for (let i = 0; i < count; i++) {
      newDistractions.push({
        id: Date.now() + 1000 + i,
        x: Math.random() * (gameAreaWidth - 50),
        y: Math.random() * (gameAreaHeight - 50),
        type: 'distraction',
        shape: distractionTypes[Math.floor(Math.random() * distractionTypes.length)],
        speed: Math.random() * 2 + 1
      });
    }
    return newDistractions;
  };

  const startGame = () => {
    const targetCount = 3 + Math.floor(level / 2);
    const distractionCount = 2 + Math.floor(level / 1.5);
    
    setTargets(generateTargets(targetCount));
    setDistractions(generateDistractions(distractionCount));
    setClickedTargets([]);
    setMissedTargets([]);
    setFalseClicks(0);
    setTimeLeft(60 - Math.floor(level / 2));
    setGameState('playing');
  };

  const handleGameAreaClick = (e) => {
    if (gameState !== 'playing') return;
    
    const rect = gameAreaRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check if clicked on target
    const clickedTarget = targets.find(target => {
      const targetX = target.x + 25; // Center of target
      const targetY = target.y + 25;
      const distance = Math.sqrt((x - targetX) ** 2 + (y - targetY) ** 2);
      return distance <= 25; // Target radius
    });
    
    if (clickedTarget && !clickedTargets.includes(clickedTarget.id)) {
      // Hit target
      setClickedTargets([...clickedTargets, clickedTarget.id]);
      setScore(score + clickedTarget.value);
      
      // Remove target and add new one
      setTargets(prev => {
        const newTargets = prev.filter(t => t.id !== clickedTarget.id);
        if (newTargets.length < 3 + Math.floor(level / 2)) {
          newTargets.push({
            id: Date.now(),
            x: Math.random() * (gameAreaWidth - 50),
            y: Math.random() * (gameAreaHeight - 50),
            type: 'target',
            value: 10 * level
          });
        }
        return newTargets;
      });
    } else {
      // Missed or clicked distraction
      setFalseClicks(falseClicks + 1);
      setScore(Math.max(0, score - 5));
    }
  };

  const updateDistractions = () => {
    setDistractions(prev => prev.map(distraction => {
      let newX = distraction.x + (Math.random() - 0.5) * distraction.speed * 10;
      let newY = distraction.y + (Math.random() - 0.5) * distraction.speed * 10;
      
      // Bounce off walls
      if (newX < 0 || newX > gameAreaWidth - 50) distraction.speed *= -1;
      if (newY < 0 || newY > gameAreaHeight - 50) distraction.speed *= -1;
      
      newX = Math.max(0, Math.min(gameAreaWidth - 50, newX));
      newY = Math.max(0, Math.min(gameAreaHeight - 50, newY));
      
      return {
        ...distraction,
        x: newX,
        y: newY
      };
    }));
  };

  useEffect(() => {
    let gameInterval;
    
    if (gameState === 'playing' && timeLeft > 0) {
      gameInterval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            endGame();
            return 0;
          }
          return prev - 1;
        });
        
        updateDistractions();
        
        // Move targets occasionally
        if (Math.random() > 0.7) {
          setTargets(prev => prev.map(target => ({
            ...target,
            x: Math.max(0, Math.min(gameAreaWidth - 50, target.x + (Math.random() - 0.5) * 20))
          })));
        }
      }, 1000);
    }
    
    return () => clearInterval(gameInterval);
  }, [gameState, timeLeft]);

  const endGame = () => {
    setGameState('result');
    
    const accuracy = targets.length > 0 ? (clickedTargets.length / targets.length) * 100 : 0;
    
    setGameHistory([...gameHistory, {
      level,
      score,
      accuracy: Math.round(accuracy),
      falseClicks,
      targetsClicked: clickedTargets.length,
      totalTargets: targets.length
    }]);

    if (onComplete) {
      onComplete({
        gameType: 'distraction-dodger',
        score,
        level,
        time: 60 - timeLeft,
        accuracy,
        details: {
          targetsClicked: clickedTargets.length,
          totalTargets: targets.length,
          falseClicks,
          accuracy: Math.round(accuracy)
        }
      });
    }
  };

  const renderGameScreen = () => {
    switch (gameState) {
      case 'instructions':
        return (
          <div className="text-center">
            <Target className="h-16 w-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-6">Distraction Dodger</h2>
            <div className="bg-white rounded-xl p-6 mb-8 max-w-md mx-auto shadow-lg">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                How to Play
              </h3>
              <ul className="text-left space-y-2 text-gray-600">
                <li className="flex items-center">
                  <Star className="h-4 w-4 text-yellow-500 mr-2" />
                  <span>Click on yellow stars (targets)</span>
                </li>
                <li className="flex items-center">
                  <X className="h-4 w-4 text-red-500 mr-2" />
                  <span>Avoid clicking on moving shapes (distractions)</span>
                </li>
                <li>• Targets give points, distractions deduct points</li>
                <li>• Game gets harder with more distractions</li>
                <li>• Complete in 60 seconds</li>
              </ul>
            </div>
            <button
              onClick={startGame}
              className="bg-red-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-red-700"
            >
              Start Game
            </button>
          </div>
        );

      case 'playing':
        return (
          <div className="text-center">
            <div className="mb-6">
              <h3 className="text-2xl font-bold mb-2">Dodge Distractions!</h3>
              <div className="flex justify-center space-x-8">
                <div className="text-lg">
                  Time: <span className="font-bold">{timeLeft}s</span>
                </div>
                <div className="text-lg">
                  Score: <span className="font-bold">{score}</span>
                </div>
                <div className="text-lg">
                  Level: <span className="font-bold">{level}</span>
                </div>
              </div>
            </div>
            
            <div 
              ref={gameAreaRef}
              className="relative bg-gradient-to-b from-blue-50 to-gray-100 rounded-xl border-2 border-gray-300 mx-auto overflow-hidden"
              style={{ width: gameAreaWidth, height: gameAreaHeight }}
              onClick={handleGameAreaClick}
            >
              {/* Targets */}
              {targets.map(target => (
                <div
                  key={target.id}
                  className={`absolute transition-transform duration-300 ${clickedTargets.includes(target.id) ? 'scale-0' : 'scale-100'}`}
                  style={{
                    left: target.x,
                    top: target.y,
                    width: 50,
                    height: 50
                  }}
                >
                  <Star className="w-full h-full text-yellow-500 animate-pulse" />
                  <div className="absolute inset-0 flex items-center justify-center text-white font-bold">
                    +{target.value}
                  </div>
                </div>
              ))}
              
              {/* Distractions */}
              {distractions.map(distraction => (
                <div
                  key={distraction.id}
                  className="absolute transition-all duration-100"
                  style={{
                    left: distraction.x,
                    top: distraction.y,
                    width: 40,
                    height: 40
                  }}
                >
                  {distraction.shape === 'circle' && (
                    <div className="w-full h-full bg-red-500 rounded-full"></div>
                  )}
                  {distraction.shape === 'square' && (
                    <div className="w-full h-full bg-purple-500"></div>
                  )}
                  {distraction.shape === 'triangle' && (
                    <div className="w-full h-full bg-pink-500" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}></div>
                  )}
                </div>
              ))}
              
              {/* Instructions overlay */}
              <div className="absolute bottom-4 left-0 right-0 text-center text-gray-600">
                Click on stars, avoid moving shapes
              </div>
            </div>
            
            <div className="mt-6">
              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                <div className="bg-gray-100 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">Targets Hit</div>
                  <div className="text-2xl font-bold">{clickedTargets.length}</div>
                </div>
                <div className="bg-gray-100 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">False Clicks</div>
                  <div className="text-2xl font-bold">{falseClicks}</div>
                </div>
                <div className="bg-gray-100 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">Accuracy</div>
                  <div className="text-2xl font-bold">
                    {targets.length > 0 ? Math.round((clickedTargets.length / targets.length) * 100) : 0}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'result':
        const accuracy = targets.length > 0 ? (clickedTargets.length / targets.length) * 100 : 0;
        const passed = accuracy >= 70;
        
        return (
          <div className="text-center">
            <div className={`text-6xl mb-4 ${passed ? 'text-green-500' : 'text-red-500'}`}>
              {passed ? '🎯' : '😔'}
            </div>
            <h3 className="text-3xl font-bold mb-4">
              {passed ? 'Great Focus!' : 'Need More Practice'}
            </h3>
            
            <div className="bg-white rounded-xl p-6 mb-6 max-w-md mx-auto shadow-lg">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{score}</div>
                  <div className="text-sm text-gray-500">Final Score</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{Math.round(accuracy)}%</div>
                  <div className="text-sm text-gray-500">Accuracy</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{clickedTargets.length}/{targets.length}</div>
                  <div className="text-sm text-gray-500">Targets Hit</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{falseClicks}</div>
                  <div className="text-sm text-gray-500">False Clicks</div>
                </div>
              </div>
            </div>
            
            <div className="text-xl mb-6">
              {passed && level < 10 ? 'Level Up!' : 'Keep practicing!'}
            </div>
            
            <div className="space-x-4">
              {passed && level < 10 && (
                <button
                  onClick={() => {
                    setLevel(level + 1);
                    startGame();
                  }}
                  className="bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-700"
                >
                  Next Level
                </button>
              )}
              <button
                onClick={startGame}
                className="bg-red-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-red-700"
              >
                Play Again
              </button>
              <button
                onClick={onBack}
                className="bg-gray-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-700"
              >
                Back to Games
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white p-6">
        <div className="container mx-auto">
          <button
            onClick={onBack}
            className="flex items-center text-white hover:text-red-200 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Games
          </button>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Distraction Dodger</h1>
              <p className="text-red-100">Test your selective attention under pressure</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">Score: {score}</div>
              <div className="text-red-100">Level: {level} | Time: {timeLeft}s</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-4xl w-full">
          {renderGameScreen()}
        </div>
      </div>

      <div className="bg-gray-50 p-6">
        <div className="container mx-auto">
          <h3 className="text-lg font-bold mb-4">Game Statistics</h3>
          {gameHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Level</th>
                    <th className="text-left py-2">Score</th>
                    <th className="text-left py-2">Accuracy</th>
                    <th className="text-left py-2">Targets</th>
                    <th className="text-left py-2">False Clicks</th>
                  </tr>
                </thead>
                <tbody>
                  {gameHistory.slice(-5).map((game, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="py-2">{game.level}</td>
                      <td className="py-2 font-bold">{game.score}</td>
                      <td className="py-2">{game.accuracy}%</td>
                      <td className="py-2">{game.targetsClicked}/{game.totalTargets}</td>
                      <td className="py-2">{game.falseClicks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No games played yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DistractionDodger;