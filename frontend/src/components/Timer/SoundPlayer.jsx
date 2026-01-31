import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Music, Waves, Wind, Coffee } from 'lucide-react';

const SoundPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [selectedSound, setSelectedSound] = useState('rain');
  
  const sounds = [
    { id: 'rain', name: 'Rain', icon: Waves, color: 'text-blue-600' },
    { id: 'forest', name: 'Forest', icon: Wind, color: 'text-green-600' },
    { id: 'lofi', name: 'Lo-fi', icon: Music, color: 'text-purple-600' },
    { id: 'coffee', name: 'Coffee Shop', icon: Coffee, color: 'text-yellow-600' }
  ];

  const audioFiles = {
    rain: 'https://assets.mixkit.co/music/preview/mixkit-rain-against-the-window-1247.mp3',
    forest: 'https://assets.mixkit.co/music/preview/mixkit-forest-stream-1246.mp3',
    lofi: 'https://assets.mixkit.co/music/preview/mixkit-chill-hop-1255.mp3',
    coffee: 'https://assets.mixkit.co/music/preview/mixkit-coffee-shop-ambience-1254.mp3'
  };

  useEffect(() => {
    // Create audio element
    const audio = new Audio(audioFiles[selectedSound]);
    audio.loop = true;
    audio.volume = volume;

    if (isPlaying) {
      audio.play().catch(e => console.log('Audio play failed:', e));
    }

    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [isPlaying, selectedSound, volume]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-bold mb-4 flex items-center">
        <Music className="h-5 w-5 mr-2 text-purple-600" />
        Focus Sounds
      </h3>
      
      <div className="space-y-4">
        {/* Sound Selection */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {sounds.map((sound) => {
            const Icon = sound.icon;
            return (
              <button
                key={sound.id}
                onClick={() => setSelectedSound(sound.id)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  selectedSound === sound.id
                    ? `border-${sound.color.split('-')[1]}-500 bg-${sound.color.split('-')[1]}-50`
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Icon className={`h-6 w-6 mx-auto mb-2 ${sound.color}`} />
                <div className="text-sm font-medium">{sound.name}</div>
              </button>
            );
          })}
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-4">
          <button
            onClick={togglePlay}
            className={`p-3 rounded-full ${
              isPlaying ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
            }`}
          >
            {isPlaying ? (
              <VolumeX className="h-6 w-6" />
            ) : (
              <Volume2 className="h-6 w-6" />
            )}
          </button>
          
          <div className="flex-1">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Volume</span>
              <span>{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        {/* Sound Description */}
        <div className="text-sm text-gray-600">
          {selectedSound === 'rain' && 'Gentle rain sounds to enhance concentration'}
          {selectedSound === 'forest' && 'Nature sounds for calm and focus'}
          {selectedSound === 'lofi' && 'Chill lo-fi beats for creative work'}
          {selectedSound === 'coffee' && 'Ambient coffee shop for social focus'}
        </div>
      </div>
    </div>
  );
};

export default SoundPlayer;