
import React, { useState } from 'react';
import CoinExplosion from './CoinExplosion';
import StarBurst from './StarBurst';

const ColorfulTitle = () => {
  const [showCoinExplosion, setShowCoinExplosion] = useState(false);
  const [showStarBurst, setShowStarBurst] = useState(false);

  const handleStoryClick = () => {
    setShowCoinExplosion(true);
  };

  const handleFreedomClick = () => {
    setShowStarBurst(true);
  };

  const handleCoinExplosionComplete = () => {
    setShowCoinExplosion(false);
  };

  const handleStarBurstComplete = () => {
    setShowStarBurst(false);
  };

  return (
    <>
      <div className="text-center mb-8 relative">
        {/* 主标题 - 每一页故事 */}
        <h1 className="text-[28px] font-bold leading-relaxed tracking-wide mb-2 relative">
          <span className="inline-block animate-pulse-gentle bg-gradient-to-r from-purple-600 via-blue-600 to-purple-700 bg-clip-text text-transparent hover:from-purple-700 hover:via-blue-700 hover:to-purple-800 transition-all duration-300">
            每
          </span>
          <span className="inline-block animate-pulse-gentle bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent hover:from-blue-700 hover:via-indigo-700 hover:to-blue-800 transition-all duration-300" style={{ animationDelay: '0.3s' }}>
            一
          </span>
          <span className="inline-block animate-pulse-gentle bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 bg-clip-text text-transparent hover:from-indigo-700 hover:via-purple-700 hover:to-indigo-800 transition-all duration-300" style={{ animationDelay: '0.6s' }}>
            页
          </span>
          <span 
            className="inline-block animate-pulse-gentle bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700 bg-clip-text text-transparent hover:from-purple-700 hover:via-pink-700 hover:to-purple-800 transition-all duration-300 cursor-pointer" 
            style={{ animationDelay: '0.9s' }}
            onClick={handleStoryClick}
          >
            故
          </span>
          <span 
            className="inline-block animate-pulse-gentle bg-gradient-to-r from-pink-600 via-rose-600 to-pink-700 bg-clip-text text-transparent hover:from-pink-700 hover:via-rose-700 hover:to-pink-800 transition-all duration-300 cursor-pointer" 
            style={{ animationDelay: '1.2s' }}
            onClick={handleStoryClick}
          >
            事
          </span>
        </h1>
        
        {/* 副标题 - 都是通往自由的脚步！ */}
        <p className="text-[20px] font-bold relative">
          <span className="inline-block animate-float-gentle bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 bg-clip-text text-transparent hover:from-emerald-700 hover:via-green-700 hover:to-emerald-800 transition-all duration-300">
            都
          </span>
          <span className="inline-block animate-float-gentle bg-gradient-to-r from-green-600 via-teal-600 to-green-700 bg-clip-text text-transparent hover:from-green-700 hover:via-teal-700 hover:to-green-800 transition-all duration-300" style={{ animationDelay: '0.4s' }}>
            是
          </span>
          <span className="inline-block animate-float-gentle bg-gradient-to-r from-teal-600 via-cyan-600 to-teal-700 bg-clip-text text-transparent hover:from-teal-700 hover:via-cyan-700 hover:to-teal-800 transition-all duration-300" style={{ animationDelay: '0.8s' }}>
            通
          </span>
          <span className="inline-block animate-float-gentle bg-gradient-to-r from-cyan-600 via-sky-600 to-cyan-700 bg-clip-text text-transparent hover:from-cyan-700 hover:via-sky-700 hover:to-cyan-800 transition-all duration-300" style={{ animationDelay: '1.2s' }}>
            往
          </span>
          <span 
            className="inline-block animate-float-gentle bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 bg-clip-text text-transparent hover:from-amber-600 hover:via-yellow-600 hover:to-amber-700 transition-all duration-300 font-bold cursor-pointer" 
            style={{ animationDelay: '1.6s' }}
            onClick={handleFreedomClick}
          >
            自
          </span>
          <span 
            className="inline-block animate-float-gentle bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-600 bg-clip-text text-transparent hover:from-yellow-600 hover:via-orange-600 hover:to-yellow-700 transition-all duration-300 font-bold cursor-pointer" 
            style={{ animationDelay: '2.0s' }}
            onClick={handleFreedomClick}
          >
            由
          </span>
          <span className="inline-block animate-float-gentle bg-gradient-to-r from-orange-600 via-red-600 to-orange-700 bg-clip-text text-transparent hover:from-orange-700 hover:via-red-700 hover:to-orange-800 transition-all duration-300" style={{ animationDelay: '2.4s' }}>
            的
          </span>
          <span className="inline-block animate-float-gentle bg-gradient-to-r from-red-600 via-pink-600 to-red-700 bg-clip-text text-transparent hover:from-red-700 hover:via-pink-700 hover:to-red-800 transition-all duration-300" style={{ animationDelay: '2.8s' }}>
            脚
          </span>
          <span className="inline-block animate-float-gentle bg-gradient-to-r from-pink-600 via-purple-600 to-pink-700 bg-clip-text text-transparent hover:from-pink-700 hover:via-purple-700 hover:to-pink-800 transition-all duration-300" style={{ animationDelay: '3.2s' }}>
            步
          </span>
          <span className="inline-block animate-float-gentle bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 bg-clip-text text-transparent hover:from-yellow-500 hover:via-amber-500 hover:to-orange-500 transition-all duration-300 font-bold text-[22px]" style={{ animationDelay: '3.6s' }}>
            ！
          </span>
        </p>
        
        {/* 发光效果背景 */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-400/10 via-transparent to-yellow-400/10 rounded-lg blur-xl -z-10 animate-pulse-gentle"></div>
      </div>

      {/* 特效组件 */}
      <CoinExplosion 
        isActive={showCoinExplosion} 
        onComplete={handleCoinExplosionComplete} 
      />
      <StarBurst 
        isActive={showStarBurst} 
        onComplete={handleStarBurstComplete} 
      />
    </>
  );
};

export default ColorfulTitle;
