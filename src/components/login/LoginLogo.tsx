
import React from 'react';

export const LoginLogo = () => (
  <div className="flex flex-col justify-center items-center mb-8">
    {/* 立体金币设计 */}
    <div className="relative w-20 h-20 mb-4">
      {/* 外层光晕效果 */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-300 via-amber-300 to-orange-300 blur-md opacity-60 animate-pulse"></div>
      
      {/* 金币主体 */}
      <div 
        className="relative w-20 h-20 rounded-full flex items-center justify-center transform hover:scale-110 transition-all duration-300 cursor-pointer"
        style={{
          background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 25%, #FFD700 50%, #DAA520 75%, #B8860B 100%)',
          boxShadow: `
            0 0 20px rgba(255, 215, 0, 0.6),
            0 0 40px rgba(255, 215, 0, 0.3),
            inset 0 2px 4px rgba(255, 255, 255, 0.3),
            inset 0 -2px 4px rgba(0, 0, 0, 0.2),
            0 8px 16px rgba(0, 0, 0, 0.3)
          `,
          border: '2px solid #FFD700'
        }}
      >
        {/* 内圈装饰边 */}
        <div 
          className="absolute inset-1 rounded-full"
          style={{
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, transparent 50%, rgba(0, 0, 0, 0.1) 100%)',
            border: '1px solid rgba(255, 215, 0, 0.5)'
          }}
        ></div>
        
        {/* 中心图标区域 */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center">
          {/* Health Wealth Freedom 文字 */}
          <div className="text-[8px] font-bold text-amber-900 leading-none">
            <div className="mb-0.5">HEALTH</div>
            <div className="mb-0.5">WEALTH</div>
            <div>FREEDOM</div>
          </div>
        </div>
        
        {/* 顶部高光效果 */}
        <div 
          className="absolute top-1 left-3 w-4 h-4 rounded-full opacity-40"
          style={{
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, transparent 70%)'
          }}
        ></div>
      </div>
      
      {/* 底部阴影 */}
      <div 
        className="absolute -bottom-2 left-2 w-16 h-4 rounded-full opacity-30"
        style={{
          background: 'radial-gradient(ellipse, rgba(0, 0, 0, 0.3) 0%, transparent 70%)',
          filter: 'blur(4px)'
        }}
      ></div>
    </div>
    
    {/* Logo文字部分 */}
    <div className="text-center">
      <div className="text-2xl font-extrabold tracking-wider mb-1">
        <span 
          className="bg-gradient-to-r from-yellow-600 via-amber-500 to-orange-500 bg-clip-text text-transparent"
          style={{
            textShadow: '0 2px 4px rgba(255, 215, 0, 0.3)',
            filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1))'
          }}
        >
          神作助手
        </span>
      </div>
      <span 
        className="text-xs font-semibold rounded-full px-3 py-1"
        style={{
          background: 'linear-gradient(135deg, #FFF8E1, #FFFDE7)',
          color: '#B8860B',
          border: '1px solid rgba(255, 215, 0, 0.3)',
          boxShadow: '0 2px 4px rgba(255, 215, 0, 0.1)'
        }}
      >
        AI小说创作神器
      </span>
    </div>
  </div>
);

export default LoginLogo;
