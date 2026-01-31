import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Target, Crosshair, Zap, Eye, AlertCircle } from 'lucide-react';

const FocusTracker = ({ onComplete, onBack }) => {
  const [gameState, setGameState] = useState('instructions');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(0);
  const [dotPosition, setDotPosition] = useState({ x: 400, y: 250 });
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [distance, setDistance] = useState(0);
  const [edgeTouches, setEdgeTouches] = useState(0);
  const [isTracking, setIsTracking] = useState(false);
  const [gameHistory, setGameHistory] = useState([]);
  const [distractions, setDistractions] = useState([]);
  const [speed, setSpeed] = useState(2);
  const gameAreaRef = useRef(null);
  const animationRef = useRef(null);

  const gameAreaWidth = 800;
  const gameAreaHeight = 500;

  const startGame = () => {
    setDotPosition({ x: 400, y: 250 });
    setCursorPosition({ x: 400, y: 250 });
    setDistance(0);
    setEdgeTouches(0);
    setTime(0);
    setIsTracking(true);
    setGameState('playing');
    
    // Generate distractions
    const newDistractions = [];
    const distractionCount = 1 + Math.floor(level / 2);
    
    for (let i = 0; i < distractionCount; i++) {
      newDistractions.push({
        id: Date.now() + i,
        x: Math.random() * (gameAreaWidth - 30),
        y: Math.random() * (gameAreaHeight - 30),
        type: ['circle', 'square', 'triangle'][Math.floor(Math.random() * 3)],
        speed: Math.random() * 1 + 0.5
      });
    }
    
    setDistractions(newDistractions);
    setSpeed(2 + Math.floor(level / 3));
  };

  const moveDot = () => {
    setDotPosition(prev => {
      const moveX = (Math.random() - 0.5) * speed * 10;
      const moveY = (Math.random() - 0.5) * speed * 10;
      
      let newX = prev.x + moveX;
      let newY = prev.y + moveY;
      
      // Check edges
      let touches = edgeTouches;
      if (newX < 0 || newX > gameAreaWidth - 20) {
        newX = Math.max(0, Math.min(gameAreaWidth - 20, newX));
        touches += 1;
        setEdgeTouches(touches);
      }
      if (newY < 0 || newY > gameAreaHeight - 20) {
        newY = Math.max(0, Math.min(gameAreaHeight - 20, newY));
        touches += 1;
        setEdgeTouches(touches);
      }
      
      return { x: newX, y: newY };
    });
  };

  const moveDistractions = () => {
    setDistractions(prev => prev.map(distraction => {
      const moveX = (Math.random() - 0.5) * distraction.speed * 5;
      const moveY = (Math.random() - 0.5) * distraction.speed * 5;
      
      let newX = distraction.x + moveX;
      let newY = distraction.y + moveY;
      
      // Bounce off edges
      if (newX < 0 || newX > gameAreaWidth - 30) distraction.speed *= -1;
      if (newY < 0 || newY > gameAreaHeight - 30) distraction.speed *= -1;
      
      newX = Math.max(0, Math.min(gameAreaWidth - 30, newX));
      newY = Math.max(0, Math.min(gameAreaHeight - 30, newY));
      
      return {
        ...distraction,
        x: newX,
        y: newY
      };
    }));
  };

  const handleMouseMove = (e) => {
    if (!gameAreaRef.current || !isTracking) return;
    
    const rect = gameAreaRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Keep cursor within bounds
    const boundedX = Math.max(0, Math.min(gameAreaWidth, x));
    const boundedY = Math.max(0, Math.min(gameAreaHeight, y));
    
    setCursorPosition({ x: boundedX, y: boundedY });
    
    // Calculate distance from dot
    const dx = boundedX - dotPosition.x;
    const dy = boundedY - dotPosition.y;
    const currentDistance = Math.sqrt(dx * dx + dy * dy);
    setDistance(prev => prev + currentDistance / 100);
    
    // Update score based on proximity
    if (currentDistance < 50) {
      setScore(prev => prev + 1);
    }
    
    // Check if touching distractions
    distractions.forEach(distraction => {
      const distX = boundedX - (distraction.x + 15);
      const distY = boundedY - (distraction.y + 15);
      const distDistance = Math.sqrt(distX * distX + distY * distY);
      
      if (distDistance < 25) {
        setScore(prev => Math.max(0, prev - 2));
      }
    });
  };

  useEffect(() => {
    if (gameState === 'playing' && isTracking) {
      // Game timer
      const timer = setInterval(() => {
        setTime(prev => {
          if (prev >= 60) {
            endGame();
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
      
      // Animation loop
      const animate = () => {
        moveDot();
        moveDistractions();
        animationRef.current = requestAnimationFrame(animate);
      };
      
      animationRef.current = requestAnimationFrame(animate);
      
      return () => {
        clearInterval(timer);
        cancelAnimationFrame(animationRef.current);
      };
    }
  }, [gameState, isTracking]);

  const endGame = () => {
    setIsTracking(false);
    setGameState('result');
    
    const accuracy = Math.max(0, 100 - (edgeTouches * 5) - (distance / 100));
    const finalScore = Math.floor(score + (time * 10) - (edgeTouches * 20));
    
    setGameHistory([...gameHistory, {
      level,
      score: finalScore,
      time,
      edgeTouches,
      distance: Math.round(distance),
      accuracy: Math.round(accuracy)
    }]);

    if (onComplete) {
      onComplete({
        gameType: 'focus-tracker',
        score: finalScore,
        level,
        time,
        accuracy,
        details: {
          edgeTouches,
          totalDistance: Math.round(distance),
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
            <Crosshair className="h-16 w-16 text-yellow-600 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-6">Focus Tracker</h2>
            <div className="bg-white rounded-xl p-6 mb-8 max-w-md mx-auto shadow-lg">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-center">
                <Eye className="h-5 w-5 mr-2" />
                How to Play
              </h3>
              <ul className="text-left space-y-2 text-gray-600">
                <li>• Keep your cursor as close to the red dot as possible</li>
                <li>• Avoid touching the edges of the box</li>
                <li>• Dodge the moving distraction shapes</li>
                <li>• Score points for proximity to the dot</li>
                <li>• Game lasts 60 seconds</li>
              </ul>
            </div>
            <button
              onClick={startGame}
              className="bg-yellow-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-yellow-700"
            >
              Start Tracking
            </button>
          </div>
        );

      case 'playing':
        return (
          <div className="text-center">
            <div className="mb-6">
              <h3 className="text-2xl font-bold mb-2">Track the Red Dot!</h3>
              <div className="flex justify-center space-x-8">
                <div className="text-lg">
                  Time: <span className="font-bold">{time}s</span>
                </div>
                <div className="text-lg">
                  Score: <span className="font-bold">{score}</span>
                </div>
                <div className="text-lg">
                  Level: <span className="font-bold">{level}</span>
                </div>
                <div className="text-lg">
                  Speed: <span className="font-bold">{speed.toFixed(1)}x</span>
                </div>
              </div>
            </div>
            
            <div 
              ref={gameAreaRef}
              className="relative bg-gradient-to-b from-gray-50 to-blue-50 rounded-xl border-2 border-gray-300 mx-auto overflow-hidden"
              style={{ width: gameAreaWidth, height: gameAreaHeight }}
              onMouseMove={handleMouseMove}
            >
              {/* Red Dot */}
              <div
                className="absolute rounded-full bg-gradient-to-r from-red-500 to-pink-500 shadow-lg"
                style={{
                  left: dotPosition.x,
                  top: dotPosition.y,
                  width: 20,
                  height: 20,
                  transition: 'all 0.1s linear'
                }}
              >
                <div className="absolute inset-0 rounded-full bg-red-300 animate-ping opacity-50"></div>
              </div>
              
              {/* Cursor */}
              <div
                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: cursorPosition.x,
                  top: cursorPosition.y,
                  width: 40,
                  height: 40
                }}
              >
                <Crosshair className="w-full h-full text-blue-500 opacity-70" />
              </div>
              
              {/* Distractions */}
              {distractions.map(distraction => (
                <div
                  key={distraction.id}
                  className="absolute transition-all duration-100"
                  style={{
                    left: distraction.x,
                    top: distraction.y,
                    width: 30,
                    height: 30
                  }}
                >
                  {distraction.type === 'circle' && (
                    <div className="w-full h-full bg-purple-400 rounded-full opacity-60"></div>
                  )}
                  {distraction.type === 'square' && (
                    <div className="w-full h-full bg-green-400 opacity-60"></div>
                  )}
                  {distraction.type === 'triangle' && (
                    <div className="w-full h-full bg-orange-400 opacity-60" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}></div>
                  )}
                </div>
              ))}
              
              {/* Proximity line */}
              <svg className="absolute inset-0 pointer-events-none">
                <line
                  x1={dotPosition.x + 10}
                  y1={dotPosition.y + 10}
                  x2={cursorPosition.x}
                  y2={cursorPosition.y}
                  stroke="#3b82f6"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.5"
                />
              </svg>
              
              {/* Instructions overlay */}
              <div className="absolute bottom-4 left-0 right-0 text-center text-gray-600">
                Follow the red dot, avoid edges and shapes
              </div>
            </div>
            
            <div className="mt-6">
              <div className="grid grid-cols-4 gap-4 max-w-2xl mx-auto">
                <div className="bg-gray-100 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">Proximity</div>
                  <div className="text-2xl font-bold">{Math.max(0, 100 - Math.round(distance / 10))}%</div>
                </div>
                <div className="bg-gray-100 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">Edge Touches</div>
                  <div className="text-2xl font-bold">{edgeTouches}</div>
                </div>
                <div className="bg-gray-100 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">Distance</div>
                  <div className="text-2xl font-bold">{Math.round(distance)}px</div>
                </div>
                <div className="bg-gray-100 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">Focus Score</div>
                  <div className="text-2xl font-bold">{score}</div>
                </div>
              </div>
            </div>
            
            <div className="mt-6">
              <button
                onClick={endGame}
                className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700"
              >
                End Game
              </button>
            </div>
          </div>
        );

      case 'result':
        const accuracy = Math.max(0, 100 - (edgeTouches * 5) - (distance / 100));
        const finalScore = Math.floor(score + (time * 10) - (edgeTouches * 20));
        const passed = finalScore > 500;
        
        return (
          <div className="text-center">
            <div className={`text-6xl mb-4 ${passed ? 'text-green-500' : 'text-yellow-500'}`}>
              {passed ? '🎯' : '👁️'}
            </div>
            <h3 className="text-3xl font-bold mb-4">
              {passed ? 'Excellent Focus!' : 'Good Tracking!'}
            </h3>
            
            <div className="bg-white rounded-xl p-6 mb-6 max-w-md mx-auto shadow-lg">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{finalScore}</div>
                  <div className="text-sm text-gray-500">Final Score</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{Math.round(accuracy)}%</div>
                  <div className="text-sm text-gray-500">Accuracy</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{time}s</div>
                  <div className="text-sm text-gray-500">Time</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{edgeTouches}</div>
                  <div className="text-sm text-gray-500">Edge Touches</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{Math.round(distance)}px</div>
                  <div className="text-sm text-gray-500">Distance</div>
                </div>
              </div>
            </div>
            
            <div className="space-x-4">
              {passed && level < 5 && (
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
                className="bg-yellow-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-yellow-700"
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
      <div className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white p-6">
        <div className="container mx-auto">
          <button
            onClick={onBack}
            className="flex items-center text-white hover:text-yellow-200 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Games
          </button>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Focus Tracker</h1>
              <p className="text-yellow-100">Test your visual tracking and focus control</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">Score: {score}</div>
              <div className="text-yellow-100">Level: {level} | Time: {time}s</div>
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
          <h3 className="text-lg font-bold mb-4">Tracking History</h3>
          {gameHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Level</th>
                    <th className="text-left py-2">Score</th>
                    <th className="text-left py-2">Time</th>
                    <th className="text-left py-2">Edge Touches</th>
                    <th className="text-left py-2">Accuracy</th>
                  </tr>
                </thead>
                <tbody>
                  {gameHistory.slice(-5).map((game, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="py-2">{game.level}</td>
                      <td className="py-2 font-bold">{game.score}</td>
                      <td className="py-2">{game.time}s</td>
                      <td className="py-2">{game.edgeTouches}</td>
                      <td className="py-2">{game.accuracy}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No tracking sessions yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FocusTracker;