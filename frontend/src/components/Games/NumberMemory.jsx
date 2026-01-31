import React, { useState, useEffect } from 'react';
import { ArrowLeft, Target, Timer, Brain } from 'lucide-react';

const NumberMemory = ({ onComplete, onBack }) => {
  const [gameState, setGameState] = useState('instructions'); // instructions, showing, input, result
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [sequence, setSequence] = useState('');
  const [userInput, setUserInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(3);
  const [isCorrect, setIsCorrect] = useState(null);
  const [gameHistory, setGameHistory] = useState([]);

  const generateSequence = (length) => {
    let seq = '';
    for (let i = 0; i < length; i++) {
      seq += Math.floor(Math.random() * 10);
    }
    return seq;
  };

  const startGame = () => {
    const seqLength = 3 + Math.floor(level / 2);
    const newSequence = generateSequence(seqLength);
    setSequence(newSequence);
    setGameState('showing');
    setTimeLeft(3 + Math.max(0, 3 - Math.floor(level / 3))); // Less time at higher levels
  };

  const checkAnswer = () => {
    const correct = userInput === sequence;
    setIsCorrect(correct);
    
    const newScore = correct ? score + (level * 10) : Math.max(0, score - 5);
    setScore(newScore);
    
    setGameHistory([...gameHistory, {
      level,
      sequence,
      input: userInput,
      correct,
      score: newScore
    }]);

    if (correct && level < 10) {
      setLevel(level + 1);
    }

    setGameState('result');
    
    // Save score after delay
    setTimeout(() => {
      if (onComplete) {
        onComplete({
          gameType: 'number-memory',
          score: newScore,
          level,
          time: 0,
          accuracy: correct ? 100 : 0,
          details: {
            sequenceLength: sequence.length,
            correct: correct
          }
        });
      }
    }, 2000);
  };

  useEffect(() => {
    let timer;
    if (gameState === 'showing' && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (gameState === 'showing' && timeLeft === 0) {
      setGameState('input');
    }
    return () => clearTimeout(timer);
  }, [gameState, timeLeft]);

  const renderGameScreen = () => {
    switch (gameState) {
      case 'instructions':
        return (
          <div className="text-center">
            <Brain className="h-16 w-16 text-blue-600 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-6">Number Memory Challenge</h2>
            <div className="bg-white rounded-xl p-6 mb-8 max-w-md mx-auto shadow-lg">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-center">
                <Target className="h-5 w-5 mr-2" />
                How to Play
              </h3>
              <ul className="text-left space-y-2 text-gray-600">
                <li>• Memorize the number sequence shown</li>
                <li>• Type it back correctly</li>
                <li>• Sequence gets longer each level</li>
                <li>• Time gets shorter as you progress</li>
                <li>• Score points for correct answers</li>
              </ul>
            </div>
            <button
              onClick={startGame}
              className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-700"
            >
              Start Game
            </button>
          </div>
        );

      case 'showing':
        return (
          <div className="text-center">
            <Timer className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-6">Memorize this sequence:</h3>
            <div className="text-7xl font-bold text-blue-800 mb-8 tracking-wider">
              {sequence}
            </div>
            <div className="text-xl">
              Time remaining: <span className="font-bold">{timeLeft}s</span>
            </div>
            <div className="mt-8">
              <div className="inline-block bg-gray-100 px-6 py-3 rounded-lg">
                Level: <span className="font-bold">{level}</span> | 
                Score: <span className="font-bold">{score}</span>
              </div>
            </div>
          </div>
        );

      case 'input':
        return (
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-6">Enter the sequence:</h3>
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value.replace(/\D/g, ''))}
              className="text-4xl text-center w-64 p-4 border-2 border-blue-300 rounded-xl focus:border-blue-500 focus:outline-none"
              autoFocus
              maxLength={sequence.length}
            />
            <div className="mt-6 text-gray-600">
              Length: {sequence.length} digits
            </div>
            <button
              onClick={checkAnswer}
              className="mt-8 bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-700"
            >
              Submit Answer
            </button>
          </div>
        );

      case 'result':
        return (
          <div className="text-center">
            <div className={`text-6xl mb-4 ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
              {isCorrect ? '✓' : '✗'}
            </div>
            <h3 className="text-3xl font-bold mb-4">
              {isCorrect ? 'Correct!' : 'Incorrect'}
            </h3>
            <div className="bg-white rounded-xl p-6 mb-6 max-w-md mx-auto shadow-lg">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{sequence}</div>
                  <div className="text-sm text-gray-500">Original</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{userInput}</div>
                  <div className="text-sm text-gray-500">Your Answer</div>
                </div>
              </div>
            </div>
            <div className="text-xl mb-6">
              Score: <span className="font-bold">{score}</span> | 
              Level: <span className="font-bold">{level}</span>
            </div>
            <button
              onClick={startGame}
              className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-700 mr-4"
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
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
        <div className="container mx-auto">
          <button
            onClick={onBack}
            className="flex items-center text-white hover:text-blue-200 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Games
          </button>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Number Memory Challenge</h1>
              <p className="text-blue-100">Train your short-term memory and focus</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">Score: {score}</div>
              <div className="text-blue-100">Level: {level}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Game Content */}
      <div className="flex-grow flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
          {renderGameScreen()}
        </div>
      </div>

      {/* Progress */}
      <div className="bg-gray-50 p-6">
        <div className="container mx-auto">
          <h3 className="text-lg font-bold mb-4">Game History</h3>
          {gameHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Round</th>
                    <th className="text-left py-2">Sequence</th>
                    <th className="text-left py-2">Your Answer</th>
                    <th className="text-left py-2">Result</th>
                    <th className="text-left py-2">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {gameHistory.slice(-5).map((game, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="py-2">{index + 1}</td>
                      <td className="py-2 font-mono">{game.sequence}</td>
                      <td className="py-2 font-mono">{game.input}</td>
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

export default NumberMemory;