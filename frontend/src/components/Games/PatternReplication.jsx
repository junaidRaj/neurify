import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Grid3x3, Target, Timer, Zap } from 'lucide-react';

const PatternReplication = ({ onComplete, onBack }) => {
  const [gameState, setGameState] = useState('instructions');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [pattern, setPattern] = useState([]);
  const [userPattern, setUserPattern] = useState([]);
  const [showPattern, setShowPattern] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3);
  const [gameHistory, setGameHistory] = useState([]);
  const [gridSize, setGridSize] = useState(3);
  const containerRef = useRef(null);

  const generatePattern = () => {
    const patternLength = 2 + Math.floor(level / 2);
    const cells = gridSize * gridSize;
    const newPattern = [];
    
    for (let i = 0; i < patternLength; i++) {
      newPattern.push(Math.floor(Math.random() * cells));
    }
    
    return newPattern;
  };

  const startGame = () => {
    const newPattern = generatePattern();
    setPattern(newPattern);
    setUserPattern([]);
    setShowPattern(true);
    setGameState('showing');
    setTimeLeft(3 - Math.floor(level / 4)); // Less time at higher levels
  };

  const handleCellClick = (cellIndex) => {
    if (gameState !== 'input') return;
    
    const newUserPattern = [...userPattern, cellIndex];
    setUserPattern(newUserPattern);
    
    // Check if pattern is complete
    if (newUserPattern.length === pattern.length) {
      const isCorrect = JSON.stringify(newUserPattern) === JSON.stringify(pattern);
      
      const newScore = isCorrect ? score + (level * 15) : Math.max(0, score - 5);
      setScore(newScore);
      
      setGameHistory([...gameHistory, {
        level,
        patternLength: pattern.length,
        correct: isCorrect,
        score: newScore,
        gridSize
      }]);

      if (isCorrect && level % 3 === 0 && gridSize < 5) {
        setGridSize(gridSize + 1);
      }

      if (isCorrect && level < 15) {
        setLevel(level + 1);
      }

      setGameState('result');
      
      // Save score
      if (onComplete) {
        onComplete({
          gameType: 'pattern-replication',
          score: newScore,
          level,
          time: 0,
          accuracy: isCorrect ? 100 : 0,
          details: {
            patternLength: pattern.length,
            gridSize,
            correct: isCorrect
          }
        });
      }
    }
  };

  useEffect(() => {
    let timer;
    if (gameState === 'showing' && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (gameState === 'showing' && timeLeft === 0) {
      setShowPattern(false);
      setGameState('input');
    }
    
    if (showPattern && pattern.length > 0) {
      // Flash pattern
      const flashInterval = setInterval(() => {
        // Pattern flashing is handled by CSS classes
      }, 800);
      
      return () => clearInterval(flashInterval);
    }
    
    return () => clearTimeout(timer);
  }, [gameState, timeLeft, showPattern, pattern]);

  const renderGrid = () => {
    const cells = [];
    for (let i = 0; i < gridSize * gridSize; i++) {
      const isInPattern = pattern.includes(i) && showPattern;
      const isUserSelected = userPattern.includes(i);
      
      cells.push(
        <button
          key={i}
          onClick={() => handleCellClick(i)}
          disabled={gameState !== 'input'}
          className={`
            w-16 h-16 md:w-20 md:h-20 rounded-lg transition-all duration-300
            ${isInPattern ? 'bg-blue-500 scale-110' : 'bg-gray-200'}
            ${isUserSelected && !isInPattern ? 'bg-red-500' : ''}
            ${isUserSelected && isInPattern ? 'bg-green-500' : ''}
            ${gameState === 'input' ? 'hover:bg-gray-300 cursor-pointer' : 'cursor-default'}
            ${showPattern && isInPattern ? 'animate-pulse' : ''}
          `}
        >
          {isUserSelected && '✓'}
        </button>
      );
    }
    
    return (
      <div 
        ref={containerRef}
        className={`grid gap-2 ${gridSize === 3 ? 'grid-cols-3' : gridSize === 4 ? 'grid-cols-4' : 'grid-cols-5'}`}
        style={{ maxWidth: gridSize === 5 ? '400px' : '300px' }}
      >
        {cells}
      </div>
    );
  };

  const renderGameScreen = () => {
    switch (gameState) {
      case 'instructions':
        return (
          <div className="text-center">
            <Grid3x3 className="h-16 w-16 text-purple-600 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-6">Pattern Replication</h2>
            <div className="bg-white rounded-xl p-6 mb-8 max-w-md mx-auto shadow-lg">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-center">
                <Zap className="h-5 w-5 mr-2" />
                How to Play
              </h3>
              <ul className="text-left space-y-2 text-gray-600">
                <li>• Watch the flashing pattern on the grid</li>
                <li>• Click the same cells in the same order</li>
                <li>• Grid grows larger as you progress</li>
                <li>• Patterns get longer and faster</li>
                <li>• Score points for correct replication</li>
              </ul>
            </div>
            <button
              onClick={startGame}
              className="bg-purple-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-purple-700"
            >
              Start Game
            </button>
          </div>
        );

      case 'showing':
        return (
          <div className="text-center">
            <div className="mb-8">
              <Timer className="h-12 w-12 text-yellow-600 mx-auto mb-2" />
              <h3 className="text-2xl font-bold mb-2">Memorize the Pattern</h3>
              <p className="text-gray-600">Time: {timeLeft}s | Pattern length: {pattern.length}</p>
            </div>
            {renderGrid()}
            <div className="mt-8">
              <div className="inline-block bg-gray-100 px-6 py-3 rounded-lg">
                Level: <span className="font-bold">{level}</span> | 
                Grid: <span className="font-bold">{gridSize}x{gridSize}</span> | 
                Score: <span className="font-bold">{score}</span>
              </div>
            </div>
          </div>
        );

      case 'input':
        return (
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-6">Replicate the Pattern</h3>
            <p className="text-gray-600 mb-6">Click {pattern.length} cells in the correct order</p>
            {renderGrid()}
            <div className="mt-8">
              <div className="text-lg mb-4">
                Selected: {userPattern.length}/{pattern.length} cells
              </div>
              <button
                onClick={() => {
                  setUserPattern([]);
                  startGame();
                }}
                className="bg-red-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-600 mr-4"
              >
                Reset
              </button>
            </div>
          </div>
        );

      case 'result':
        const isCorrect = JSON.stringify(userPattern) === JSON.stringify(pattern);
        return (
          <div className="text-center">
            <div className={`text-6xl mb-4 ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
              {isCorrect ? '✓' : '✗'}
            </div>
            <h3 className="text-3xl font-bold mb-4">
              {isCorrect ? 'Perfect Replication!' : 'Pattern Incorrect'}
            </h3>
            <div className="bg-white rounded-xl p-6 mb-6 max-w-md mx-auto shadow-lg">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{pattern.length}</div>
                  <div className="text-sm text-gray-500">Pattern Length</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{gridSize}x{gridSize}</div>
                  <div className="text-sm text-gray-500">Grid Size</div>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                Pattern: [{pattern.join(', ')}]
              </div>
            </div>
            <div className="text-xl mb-6">
              Score: <span className="font-bold">{score}</span> | 
              Level: <span className="font-bold">{level}</span>
            </div>
            <button
              onClick={startGame}
              className="bg-purple-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-purple-700 mr-4"
            >
              Next Round
            </button>
            <button
              onClick={onBack}
              className="bg-gray-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-700"
            >
              Back to Games
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6">
        <div className="container mx-auto">
          <button
            onClick={onBack}
            className="flex items-center text-white hover:text-purple-200 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Games
          </button>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Pattern Replication</h1>
              <p className="text-purple-100">Train your spatial memory and attention</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">Score: {score}</div>
              <div className="text-purple-100">Level: {level} | Grid: {gridSize}x{gridSize}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
          {renderGameScreen()}
        </div>
      </div>

      <div className="bg-gray-50 p-6">
        <div className="container mx-auto">
          <h3 className="text-lg font-bold mb-4">Recent Games</h3>
          {gameHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Level</th>
                    <th className="text-left py-2">Grid</th>
                    <th className="text-left py-2">Pattern</th>
                    <th className="text-left py-2">Result</th>
                    <th className="text-left py-2">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {gameHistory.slice(-5).map((game, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="py-2">{game.level}</td>
                      <td className="py-2">{game.gridSize}x{game.gridSize}</td>
                      <td className="py-2">{game.patternLength} cells</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded ${game.correct ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {game.correct ? 'Correct' : 'Wrong'}
                        </span>
                      </td>
                      <td className="py-2 font-bold">{game.score}</td>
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

export default PatternReplication;