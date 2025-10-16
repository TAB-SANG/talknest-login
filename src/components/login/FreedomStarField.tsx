
import React, { useEffect, useState } from 'react';

interface FreedomStarFieldProps {
  isActive: boolean;
  onComplete: () => void;
}

interface StarParticle {
  id: string;
  x: number;
  y: number;
  delay: number;
  type: 'small' | 'large' | 'sparkle';
  angle: number;
  scale: number;
  color: string;
  distance: number;
}

const FreedomStarField: React.FC<FreedomStarFieldProps> = ({ isActive, onComplete }) => {
  const [stars, setStars] = useState<StarParticle[]>([]);
  const [showGlow, setShowGlow] = useState(false);

  useEffect(() => {
    if (isActive) {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      
      const newStars: StarParticle[] = [];
      const colors = ['#ffffff', '#e3f2fd', '#f3e5f5', '#fff8e1', '#fce4ec', '#e0f2f1', '#fff3e0', '#e8f5e8', '#f1f8ff', '#fef7ff'];
      
      // 小星星 (360个 - 原来的3倍)
      for (let i = 0; i < 360; i++) {
        const angle = Math.random() * 360;
        const distance = Math.random() * 600 + 200; // 增加扩散范围
        newStars.push({
          id: `small-star-${i}`,
          x: centerX,
          y: centerY,
          delay: Math.random() * 2.4, // 延长到原来的3倍
          type: 'small',
          angle,
          scale: 0.2 + Math.random() * 0.9, // 更多样的尺寸变化
          color: colors[Math.floor(Math.random() * colors.length)],
          distance
        });
      }
      
      // 大星星 (180个 - 原来的3倍)
      for (let i = 0; i < 180; i++) {
        const angle = Math.random() * 360;
        const distance = Math.random() * 800 + 300; // 增加扩散范围
        newStars.push({
          id: `large-star-${i}`,
          x: centerX,
          y: centerY,
          delay: Math.random() * 1.5, // 延长延迟时间
          type: 'large',
          angle,
          scale: 0.6 + Math.random() * 1.8, // 更大的尺寸变化
          color: colors[Math.floor(Math.random() * colors.length)],
          distance
        });
      }
      
      // 闪烁星尘 (240个 - 原来的3倍)
      for (let i = 0; i < 240; i++) {
        const angle = Math.random() * 360;
        const distance = Math.random() * 450 + 150; // 增加扩散范围
        newStars.push({
          id: `sparkle-${i}`,
          x: centerX,
          y: centerY,
          delay: Math.random() * 3.6, // 延长到原来的3倍
          type: 'sparkle',
          angle,
          scale: 0.1 + Math.random() * 0.8, // 更多样的尺寸
          color: colors[Math.floor(Math.random() * colors.length)],
          distance
        });
      }
      
      setStars(newStars);
      setShowGlow(true);
      
      // 发光效果持续时间延长到24秒
      const glowTimer = setTimeout(() => {
        setShowGlow(false);
      }, 24000);
      
      // 清理特效时间延长到18秒
      const cleanupTimer = setTimeout(() => {
        setStars([]);
        onComplete();
      }, 18000);
      
      return () => {
        clearTimeout(glowTimer);
        clearTimeout(cleanupTimer);
      };
    }
  }, [isActive, onComplete]);

  if (!isActive || stars.length === 0) return null;

  return (
    <>
      {/* 背景渐变效果 */}
      {showGlow && (
        <div className="fixed inset-0 pointer-events-none z-30 animate-freedom-background-glow" />
      )}
      
      {/* 星星粒子容器 */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {stars.map((star) => {
          const tx = Math.cos(star.angle * Math.PI / 180) * star.distance;
          const ty = Math.sin(star.angle * Math.PI / 180) * star.distance;
          
          if (star.type === 'small') {
            return (
              <div
                key={star.id}
                className="absolute w-2 h-2 rounded-full animate-freedom-star-twinkle"
                style={{
                  left: star.x - 4,
                  top: star.y - 4,
                  backgroundColor: star.color,
                  animationDelay: `${star.delay}s`,
                  transform: `scale(${star.scale})`,
                  boxShadow: `0 0 12px ${star.color}, 0 0 24px ${star.color}, 0 0 36px ${star.color}40`,
                  '--tx': `${tx}px`,
                  '--ty': `${ty}px`,
                } as React.CSSProperties}
              />
            );
          }
          
          if (star.type === 'large') {
            return (
              <div
                key={star.id}
                className="absolute w-4 h-4 rounded-full animate-freedom-star-drift"
                style={{
                  left: star.x - 8,
                  top: star.y - 8,
                  background: `radial-gradient(circle, ${star.color} 5%, rgba(255, 255, 255, 0.4) 40%, rgba(255, 255, 255, 0.1) 70%, transparent)`,
                  animationDelay: `${star.delay}s`,
                  transform: `scale(${star.scale})`,
                  boxShadow: `0 0 16px ${star.color}, 0 0 32px rgba(255, 255, 255, 0.5), 0 0 48px ${star.color}30`,
                  '--tx': `${tx}px`,
                  '--ty': `${ty}px`,
                } as React.CSSProperties}
              />
            );
          }
          
          if (star.type === 'sparkle') {
            return (
              <div
                key={star.id}
                className="absolute text-lg animate-freedom-star-sparkle"
                style={{
                  left: star.x - 9,
                  top: star.y - 9,
                  animationDelay: `${star.delay}s`,
                  transform: `scale(${star.scale})`,
                  color: star.color,
                  filter: `drop-shadow(0 0 6px ${star.color}) drop-shadow(0 0 12px ${star.color}80)`,
                  '--tx': `${tx}px`,
                  '--ty': `${ty}px`,
                } as React.CSSProperties}
              >
                ✦
              </div>
            );
          }
          
          return null;
        })}
        
        {/* 中心光晕效果 - 增强版 */}
        <div 
          className="absolute w-96 h-96 animate-freedom-center-glow"
          style={{
            left: window.innerWidth / 2 - 192,
            top: window.innerHeight / 2 - 192,
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, rgba(200, 200, 255, 0.08) 30%, rgba(255, 200, 255, 0.05) 60%, transparent 80%)',
            borderRadius: '50%',
            filter: 'blur(40px)',
          }}
        />
        
        {/* 额外的外层光晕 */}
        <div 
          className="absolute w-[600px] h-[600px] animate-freedom-center-glow"
          style={{
            left: window.innerWidth / 2 - 300,
            top: window.innerHeight / 2 - 300,
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, rgba(150, 150, 255, 0.03) 50%, transparent 80%)',
            borderRadius: '50%',
            filter: 'blur(60px)',
            animationDelay: '0.5s',
          }}
        />
      </div>
    </>
  );
};

export default FreedomStarField;
