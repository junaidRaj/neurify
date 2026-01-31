import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calculator, Timer, Brain, Zap } from 'lucide-react';

const MathFlash = ({ onComplete, onBack }) => {
  const [gameState, setGameState] = useState('instructions');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [currentProblem, setCurrentProblem] = useState(null);
  const [options, setOptions] = useState([]);
  const [timeLeft, setTimeLeft] = useState(10);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [gameHistory, setGameHistory] = useState([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const generateProblem = () => {
    const operations = ['+', '-', '×'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    
    let a, b, answer;
    
    switch(operation) {
      case '+':
        a = Math.floor(Math.random() * (10 + level * 5)) + 1;
        b = Math.floor(Math.random() * (10 + level * 5)) + 1;
        answer = a + b;
        break;
      case '-':
        a = Math.floor(Math.random() * (15 + level * 5)) + 10;
        b = Math.floor(Math.random() * (10 + level * 3)) + 1;
        answer = a - b;
        break;
      case '×':
        a = Math.floor(Math.random() * (5 + level)) + 2;
        b = Math.floor(Math.random() * (5 + level)) + 2;
        answer = a * b;
        break;
    }
    
    // Generate wrong options
    const optionsSet = new Set([answer]);
    while (optionsSet.size < 4) {
      const variance = Math.floor(Math.random() * 5) + 1;
      const sign = Math.random() > 0.5 ? 1 : -1;
      const wrongAnswer = Math.max(1, answer + (sign * variance));
      optionsSet.add(wrongAnswer);
    }
    
    const shuffledOptions = Array.from(optionsSet).sort(() => Math.random() - 0.5);
    
    return {
      problem: `${a} ${operation} ${b}`,
      answer,
      options: shuffledOptions
    };
  };

  const startGame = () => {
    const newProblem = generateProblem();
    setCurrentProblem(newProblem);
    setOptions(newProblem.options);
    setTimeLeft(10 - Math.floor(level / 3));
    setGameState('playing');
  };

  const checkAnswer = (selectedAnswer) => {
    const isCorrect = selectedAnswer === currentProblem.answer;
    const newTotal = totalQuestions + 1;
    const newCorrect = isCorrect ? correctAnswers + 1 : correctAnswers;
    
    setTotalQuestions(newTotal);
    setCorrectAnswers(newCorrect);
    
    // Update streak
    if (isCorrect) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > bestStreak) setBestStreak(newStreak);
      
      // Score calculation with streak bonus
      const baseScore = 10 * level;
      const streakBonus = Math.floor(newStreak / 3) * 5;
      const timeBonus = Math.floor(timeLeft / 2);
      const totalPoints = baseScore + streakBonus + timeBonus;
      
      setScore(score + totalPoints);
    } else {
      setStreak(0);
      setScore(Math.max(0, score - 5));
    }
    
    // Add to history
    setGameHistory([...gameHistory, {
      level,
      problem: currentProblem.problem,
      answer: currentProblem.answer,
      selected: selectedAnswer,
      correct: isCorrect,
      time: 10 - timeLeft,
      streak: isCorrect ? streak + 1 : 0
    }]);
    
    // Next problem or end game
    if (newTotal >= 10) {
      endGame();
    } else {
      const newProblem = generateProblem();
      setCurrentProblem(newProblem);
      setOptions(newProblem.options);
      setTimeLeft(10 - Math.floor(level / 3));
    }
  };

  const endGame = () => {
    setGameState('result');
    
    const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
    
    if (onComplete) {
      onComplete({
        gameType: 'math-flash',
        score,
        level,
        time: 0,
        accuracy,
        details: {
          totalQuestions,
          correctAnswers,
          accuracy: Math.round(accuracy),
          bestStreak,
          averageTime: 0
        }
      });
    }
  };

  useEffect(() => {
    let timer;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (gameState === 'playing' && timeLeft === 0) {
      // Time's up, count as wrong answer
      checkAnswer(-1);
    }
    return () => clearTimeout(timer);
  }, [gameState, timeLeft]);

  const renderGameScreen = () => {
    switch (gameState) {
      case 'instructions':
        return (
          <div className="text-center">
            <Calculator className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-6">Math Flash Focus</h2>
            <div className="bg-white rounded-xl p-6 mb-8 max-w-md mx-auto shadow-lg">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-center">
                <Zap className="h-5 w-5 mr-2" />
                How to Play
              </h3>
              <ul className="text-left space-y-2 text-gray-600">
                <li>• Solve math problems quickly</li>
                <li>• Choose correct answer from options</li>
                <li>• Answer before time runs out</li>
                <li>• Build streaks for bonus points</li>
                <li>• Complete 10 questions per level</li>
              </ul>
            </div>
            <button
              onClick={startGame}
              className="bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-700"
            >
              Start Game
            </button>
          </div>
        );

      case 'playing':
        return (
          <div className="text-center">
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <div className="text-left">
                  <div className="text-lg">Question: {totalQuestions + 1}/10</div>
                  <div className="text-lg">Level: {level}</div>
                </div>
                <div className="text-center">
                  <Timer className="h-12 w-12 text-yellow-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{timeLeft}s</div>
                </div>
                <div className="text-right">
                  <div className="text-lg">Score: {score}</div>
                  <div className="text-lg">Streak: {streak} 🔥</div>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-blue-50 to-green-50 p-8 rounded-2xl border-2 border-green-200 mb-8">
                <div className="text-6xl font-bold text-gray-800 mb-6">
                  {currentProblem?.problem} = ?
                </div>
                <div className="text-lg text-gray-600">
                  Choose the correct answer
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 max-w-xl mx-auto">
              {options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => checkAnswer(option)}
                  className="bg-white border-2 border-green-300 p-6 rounded-xl text-3xl font-bold hover:bg-green-50 hover:border-green-500 transition-all duration-200"
                >
                  {option}
                </button>
              ))}
            </div>
            
            <div className="mt-8">
              <div className="inline-block bg-gray-100 px-6 py-3 rounded-lg">
                Accuracy: {totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0}% |
                Best Streak: {bestStreak}
              </div>
            </div>
          </div>
        );

      case 'result':
        const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
        const passed = accuracy >= 70;
        
        return (
          <div className="text-center">
            <div className={`text-6xl mb-4 ${passed ? 'text-green-500' : 'text-red-500'}`}>
              {passed ? '🧮' : '📉'}
            </div>
            <h3 className="text-3xl font-bold mb-4">
              {passed ? 'Math Master!' : 'Keep Practicing!'}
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
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{correctAnswers}/10</div>
                  <div className="text-sm text-gray-500">Correct</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{bestStreak}</div>
                  <div className="text-sm text-gray-500">Best Streak</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold">{level}</div>
                  <div className="text-sm text-gray-500">Level</div>
                </div>
              </div>
            </div>
            
            <div className="space-x-4">
              {passed && level < 5 && (
                <button
                  onClick={() => {
                    setLevel(level + 1);
                    setTotalQuestions(0);
                    setCorrectAnswers(0);
                    setStreak(0);
                    startGame();
                  }}
                  className="bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-700"
                >
                  Level Up!
                </button>
              )}
              <button
                onClick={() => {
                  setTotalQuestions(0);
                  setCorrectAnswers(0);
                  setStreak(0);
                  startGame();
                }}
                className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-700"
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
      <div className="bg-gradient-to-r from-green-600 to-teal-600 text-white p-6">
        <div className="container mx-auto">
          <button
            onClick={onBack}
            className="flex items-center text-white hover:text-green-200 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Games
          </button>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Math Flash Focus</h1>
              <p className="text-green-100">Boost mental math speed and accuracy</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">Score: {score}</div>
              <div className="text-green-100">Level: {level} | Streak: {streak}</div>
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
          <h3 className="text-lg font-bold mb-4">Recent Questions</h3>
          {gameHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Problem</th>
                    <th className="text-left py-2">Answer</th>
                    <th className="text-left py-2">Your Answer</th>
                    <th className="text-left py-2">Result</th>
                    <th className="text-left py-2">Streak</th>
                  </tr>
                </thead>
                <tbody>
                  {gameHistory.slice(-5).map((game, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="py-2 font-mono">{game.problem}</td>
                      <td className="py-2 font-bold">{game.answer}</td>
                      <td className="py-2">{game.selected === -1 ? 'Timeout' : game.selected}</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded ${game.correct ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {game.correct ? '✓' : game.selected === -1 ? '⏰' : '✗'}
                        </span>
                      </td>
                      <td className="py-2">{game.streak}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No questions attempted yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MathFlash;