
import React, { useState } from 'react';
import FreedomStarField from './FreedomStarField';

const ColorfulTitle = () => {
  const [showFreedomStarField, setShowFreedomStarField] = useState(false);

  const handleFreedomClick = () => {
    setShowFreedomStarField(true);
  };

  const handleFreedomStarFieldComplete = () => {
    setShowFreedomStarField(false);
  };

  return (
    <>
      <div className="text-center mb-8 relative">
        {/* 主标题 - 每一页故事 (静态，无动画) */}
        <h1 className="text-[28px] font-bold leading-relaxed tracking-wide mb-2 relative">
          <span className="inline-block bg-gradient-to-r from-purple-600 via-blue-600 to-purple-700 bg-clip-text text-transparent hover:from-purple-700 hover:via-blue-700 hover:to-purple-800 transition-all duration-300">
            每
          </span>
          <span className="inline-block bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent hover:from-blue-700 hover:via-indigo-700 hover:to-blue-800 transition-all duration-300">
            一
          </span>
          <span className="inline-block bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 bg-clip-text text-transparent hover:from-indigo-700 hover:via-purple-700 hover:to-indigo-800 transition-all duration-300">
            页
          </span>
          <span className="inline-block bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700 bg-clip-text text-transparent hover:from-purple-700 hover:via-pink-700 hover:to-purple-800 transition-all duration-300">
            故
          </span>
          <span className="inline-block bg-gradient-to-r from-pink-600 via-rose-600 to-pink-700 bg-clip-text text-transparent hover:from-pink-700 hover:via-rose-700 hover:to-pink-800 transition-all duration-300">
            事
          </span>
        </h1>
        
        {/* 副标题 - 都是通往自由的脚步！(调整为与主标题一样的大小) */}
        <p className="text-[28px] font-bold leading-relaxed tracking-wide relative">
          <span className="inline-block bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 bg-clip-text text-transparent hover:from-emerald-700 hover:via-green-700 hover:to-emerald-800 transition-all duration-300">
            都
          </span>
          <span className="inline-block bg-gradient-to-r from-green-600 via-teal-600 to-green-700 bg-clip-text text-transparent hover:from-green-700 hover:via-teal-700 hover:to-green-800 transition-all duration-300">
            是
          </span>
          <span className="inline-block bg-gradient-to-r from-teal-600 via-cyan-600 to-teal-700 bg-clip-text text-transparent hover:from-teal-700 hover:via-cyan-700 hover:to-teal-800 transition-all duration-300">
            通
          </span>
          <span className="inline-block bg-gradient-to-r from-cyan-600 via-sky-600 to-cyan-700 bg-clip-text text-transparent hover:from-cyan-700 hover:via-sky-700 hover:to-cyan-800 transition-all duration-300">
            往
          </span>
          <span 
            className="inline-block bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 bg-clip-text text-transparent hover:from-amber-500 hover:via-yellow-500 hover:to-orange-500 transition-all duration-500 font-extrabold cursor-pointer hover:scale-125 transform text-[36px] tracking-wider" 
            onClick={handleFreedomClick}
            style={{
              fontFamily: "'STXingkai', 'AR PL UKai CN', 'AR PL UKai HK', 'AR PL UKai TW', 'AR PL UKai TW MBE', 'AR PL KaitiM GB', 'KaiTi', 'KaiTi_GB2312', 'DFKai-SB', serif",
              textShadow: '0 0 15px rgba(255, 215, 0, 0.4), 0 0 25px rgba(255, 165, 0, 0.3), 0 0 35px rgba(255, 140, 0, 0.2)',
              filter: 'drop-shadow(0 3px 6px rgba(255, 215, 0, 0.3))',
              letterSpacing: '0.15em',
              fontWeight: '900'
            }}
          >
            自
          </span>
          <span 
            className="inline-block bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent hover:from-yellow-500 hover:via-orange-500 hover:to-red-500 transition-all duration-500 font-extrabold cursor-pointer hover:scale-125 transform text-[36px] tracking-wider" 
            onClick={handleFreedomClick}
            style={{
              fontFamily: "'STXingkai', 'AR PL UKai CN', 'AR PL UKai HK', 'AR PL UKai TW', 'AR PL UKai TW MBE', 'AR PL KaitiM GB', 'KaiTi', 'KaiTi_GB2312', 'DFKai-SB', serif",
              textShadow: '0 0 15px rgba(255, 215, 0, 0.4), 0 0 25px rgba(255, 165, 0, 0.3), 0 0 35px rgba(255, 140, 0, 0.2)',
              filter: 'drop-shadow(0 3px 6px rgba(255, 215, 0, 0.3))',
              letterSpacing: '0.15em',
              fontWeight: '900'
            }}
          >
            由
          </span>
          <span className="inline-block bg-gradient-to-r from-orange-600 via-red-600 to-orange-700 bg-clip-text text-transparent hover:from-orange-700 hover:via-red-700 hover:to-orange-800 transition-all duration-300">
            的
          </span>
          <span className="inline-block bg-gradient-to-r from-red-600 via-pink-600 to-red-700 bg-clip-text text-transparent hover:from-red-700 hover:via-pink-700 hover:to-red-800 transition-all duration-300">
            脚
          </span>
          <span className="inline-block bg-gradient-to-r from-pink-600 via-purple-600 to-pink-700 bg-clip-text text-transparent hover:from-pink-700 hover:via-purple-700 hover:to-pink-800 transition-all duration-300">
            步
          </span>
          <span className="inline-block bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 bg-clip-text text-transparent hover:from-yellow-500 hover:via-amber-500 hover:to-orange-500 transition-all duration-300 font-bold text-[32px]">
            ！
          </span>
        </p>
        
        {/* 发光效果背景 */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-400/10 via-transparent to-yellow-400/10 rounded-lg blur-xl -z-10"></div>
      </div>

      {/* 只保留自由星空特效 */}
      <FreedomStarField 
        isActive={showFreedomStarField} 
        onComplete={handleFreedomStarFieldComplete} 
      />
    </>
  );
};

export default ColorfulTitle;
