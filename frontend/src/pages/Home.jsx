import React from 'react';
import { Link } from 'react-router-dom';
import { Brain, Target, BarChart3, Gamepad2, Timer, ArrowRight } from 'lucide-react';
import Footer from '../components/Footer';

const Home = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-900 via-purple-900 to-blue-900 text-white">
        <div className="container mx-auto px-6 py-24 text-center">
          <div className="inline-flex items-center justify-center p-4 bg-white/20 rounded-full mb-6">
            <Brain className="h-12 w-12" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Unlock Your Brain's <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300">Full Potential</span>
          </h1>
          
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Neurify combines cutting-edge neurofeedback technology with AI-driven cognitive training to enhance focus, reduce stress, and improve mental performance.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup"
              className="bg-white text-blue-900 px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-50 transition-all duration-300 flex items-center justify-center"
            >
              Start Free Trial
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            
            <Link
              to="/login"
              className="border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/10 transition-all duration-300"
            >
              Login to Account
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How Neurify Works</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-lg">
            <BarChart3 className="h-12 w-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-bold mb-3">Real-time Brain Tracking</h3>
            <p className="text-gray-600">Monitor your brainwaves and focus levels with advanced EEG technology.</p>
          </div>
          
          <div className="bg-white p-8 rounded-xl shadow-lg">
            <Gamepad2 className="h-12 w-12 text-purple-600 mb-4" />
            <h3 className="text-xl font-bold mb-3">Focus-Enhancing Games</h3>
            <p className="text-gray-600">Play scientifically designed games that improve concentration and memory.</p>
          </div>
          
          <div className="bg-white p-8 rounded-xl shadow-lg">
            <Timer className="h-12 w-12 text-green-600 mb-4" />
            <h3 className="text-xl font-bold mb-3">Pomodoro Timer</h3>
            <p className="text-gray-600">Use our smart timer to structure your work sessions for maximum productivity.</p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Boost Your Focus?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">Join thousands of users who have improved their cognitive performance with Neurify.</p>
          <Link
            to="/signup"
            className="inline-block bg-white text-blue-900 px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-50 transition-all duration-300"
          >
            Get Started For Free
          </Link>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default Home;