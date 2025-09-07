import React from 'react';
import { Play, Target, Crosshair, Skull, Zap, Flame, Shield, Swords } from 'lucide-react';

interface GameMenuProps {
  onStartGame: () => void;
}

export const GameMenu: React.FC<GameMenuProps> = ({ onStartGame }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-black via-red-950/80 to-black text-white font-mono relative overflow-hidden">
      {/* Animated background elements - smaller */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-5 left-5 animate-pulse">
          <Skull className="w-8 h-8 text-red-600" />
        </div>
        <div className="absolute top-10 right-10 animate-bounce">
          <Target className="w-6 h-6 text-red-500" />
        </div>
        <div className="absolute bottom-10 left-10 animate-pulse">
          <Crosshair className="w-7 h-7 text-red-400" />
        </div>
        <div className="absolute bottom-5 right-5 animate-bounce">
          <Flame className="w-9 h-9 text-orange-500" />
        </div>
      </div>

      {/* Compact main title section */}
      <div className="text-center mb-6 z-10">
        <div className="flex items-center justify-center mb-3">
          <Swords className="w-10 h-10 text-red-600 mr-3 animate-pulse" />
          <div className="relative">
            <h1 className="text-5xl font-black bg-gradient-to-r from-red-600 via-orange-500 to-red-600 bg-clip-text text-transparent tracking-wider animate-pulse drop-shadow-2xl">
              JUDIOS OUT
            </h1>
            <div className="absolute -inset-1 bg-gradient-to-r from-red-600/20 to-orange-500/20 blur-lg animate-pulse"></div>
          </div>
          <Swords className="w-10 h-10 text-red-600 ml-3 animate-pulse" />
        </div>
        
        <div className="relative">
          <p className="text-red-300 text-lg font-bold tracking-wide animate-pulse mb-2">
            EXTERMINA HORDAS INFINITAS
          </p>
          <p className="text-orange-400 text-base font-bold tracking-wide">
            CADA OLEADA MÁS BRUTAL
          </p>
        </div>
      </div>

      {/* Compact controls section */}
      <div className="bg-black/90 backdrop-blur-sm rounded-xl p-4 border-2 border-red-600/80 mb-4 shadow-xl shadow-red-600/50 max-w-lg w-full mx-2 z-10">
        <h3 className="text-xl font-black mb-4 flex items-center justify-center tracking-wider text-red-400">
          <Zap className="w-6 h-6 text-red-500 mr-2 animate-bounce" />
          CONTROLES
          <Zap className="w-6 h-6 text-red-500 ml-2 animate-bounce" />
        </h3>
        
        <div className="grid grid-cols-2 gap-3 text-red-300 font-bold text-sm">
          <div className="flex items-center">
            <kbd className="bg-gradient-to-r from-red-800 to-red-700 px-2 py-1 rounded font-black border border-red-600 shadow mr-2 text-white text-xs">WASD</kbd>
            <span>MOVER</span>
          </div>
          
          <div className="flex items-center">
            <kbd className="bg-gradient-to-r from-red-800 to-red-700 px-2 py-1 rounded font-black border border-red-600 shadow mr-2 text-white text-xs">MOUSE</kbd>
            <span>APUNTAR</span>
          </div>
          
          <div className="flex items-center">
            <kbd className="bg-gradient-to-r from-red-800 to-red-700 px-2 py-1 rounded font-black border border-red-600 shadow mr-2 text-white text-xs">CLICK</kbd>
            <span>DISPARAR</span>
          </div>
          
          <div className="flex items-center">
            <kbd className="bg-gradient-to-r from-red-800 to-red-700 px-2 py-1 rounded font-black border border-red-600 shadow mr-2 text-white text-xs">SHIFT</kbd>
            <span>EXPLOSIVO</span>
          </div>
          
          <div className="flex items-center">
            <kbd className="bg-gradient-to-r from-red-800 to-red-700 px-2 py-1 rounded font-black border border-red-600 shadow mr-2 text-white text-xs">1-5</kbd>
            <span>ARMAS</span>
          </div>
          
          <div className="flex items-center">
            <kbd className="bg-gradient-to-r from-red-800 to-red-700 px-2 py-1 rounded font-black border border-red-600 shadow mr-2 text-white text-xs">ESC</kbd>
            <span>PAUSAR</span>
          </div>
        </div>
        
        <div className="mt-4 text-center">
          <div className="flex items-center justify-center text-yellow-400 text-sm font-black animate-pulse">
            <Skull className="w-4 h-4 mr-1" />
            RECOGE MUNICIÓN Y SALUD
            <Skull className="w-4 h-4 ml-1" />
          </div>
        </div>
      </div>

      {/* Compact start button */}
      <button
        onClick={onStartGame}
        className="group relative flex items-center gap-3 bg-gradient-to-r from-red-700 via-red-600 to-red-700 hover:from-red-600 hover:via-red-500 hover:to-red-600 px-8 py-4 rounded-xl font-black text-xl transition-all duration-300 hover:scale-105 shadow-xl shadow-red-600/60 hover:shadow-red-500/80 border-2 border-red-500 hover:border-red-400 tracking-wider animate-pulse hover:animate-none z-10"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-red-600/20 to-orange-500/20 blur-lg group-hover:blur-xl transition-all duration-300"></div>
        <Play className="w-6 h-6 animate-bounce group-hover:animate-pulse relative z-10" />
        <span className="relative z-10">COMENZAR EXTERMINIO</span>
        <Shield className="w-6 h-6 animate-bounce group-hover:animate-pulse relative z-10" />
      </button>

      {/* Compact bottom text */}
      <div className="mt-4 text-center z-10">
        <p className="text-red-400 text-base font-black tracking-wider animate-pulse mb-1">
          SOBREVIVE Y ESTABLECE RÉCORD
        </p>
        <p className="text-orange-500 text-sm font-bold tracking-wide">
          ¿TIENES LO NECESARIO?
        </p>
      </div>

      {/* Animated border effect */}
      <div className="absolute inset-0 border-2 border-red-600/30 animate-pulse pointer-events-none"></div>
    </div>
  );
};