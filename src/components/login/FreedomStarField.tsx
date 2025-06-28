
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
      const colors = ['#ffffff', '#e3f2fd', '#f3e5f5', '#fff8e1', '#fce4ec', '#e0f2f1'];
      
      // 小星星 (120个)
      for (let i = 0; i < 120; i++) {
        const angle = Math.random() * 360;
        const distance = Math.random() * 400 + 150;
        newStars.push({
          id: `small-star-${i}`,
          x: centerX,
          y: centerY,
          delay: Math.random() * 0.8,
          type: 'small',
          angle,
          scale: 0.3 + Math.random() * 0.7,
          color: colors[Math.floor(Math.random() * colors.length)],
          distance
        });
      }
      
      // 大星星 (60个)
      for (let i = 0; i < 60; i++) {
        const angle = Math.random() * 360;
        const distance = Math.random() * 600 + 200;
        newStars.push({
          id: `large-star-${i}`,
          x: centerX,
          y: centerY,
          delay: Math.random() * 0.5,
          type: 'large',
          angle,
          scale: 0.8 + Math.random() * 1.2,
          color: colors[Math.floor(Math.random() * colors.length)],
          distance
        });
      }
      
      // 闪烁星尘 (80个)
      for (let i = 0; i < 80; i++) {
        const angle = Math.random() * 360;
        const distance = Math.random() * 300 + 100;
        newStars.push({
          id: `sparkle-${i}`,
          x: centerX,
          y: centerY,
          delay: Math.random() * 1.2,
          type: 'sparkle',
          angle,
          scale: 0.2 + Math.random() * 0.6,
          color: colors[Math.floor(Math.random() * colors.length)],
          distance
        });
      }
      
      setStars(newStars);
      setShowGlow(true);
      
      // 发光效果持续时间
      const glowTimer = setTimeout(() => {
        setShowGlow(false);
      }, 8000);
      
      // 清理特效
      const cleanupTimer = setTimeout(() => {
        setStars([]);
        onComplete();
      }, 6000);
      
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
                  boxShadow: `0 0 8px ${star.color}, 0 0 16px ${star.color}`,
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
                  background: `radial-gradient(circle, ${star.color} 10%, rgba(255, 255, 255, 0.3) 70%, transparent)`,
                  animationDelay: `${star.delay}s`,
                  transform: `scale(${star.scale})`,
                  boxShadow: `0 0 12px ${star.color}, 0 0 24px rgba(255, 255, 255, 0.4)`,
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
                  filter: `drop-shadow(0 0 4px ${star.color})`,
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
        
        {/* 中心光晕效果 */}
        <div 
          className="absolute w-80 h-80 animate-freedom-center-glow"
          style={{
            left: window.innerWidth / 2 - 160,
            top: window.innerHeight / 2 - 160,
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, rgba(200, 200, 255, 0.05) 40%, transparent 70%)',
            borderRadius: '50%',
            filter: 'blur(30px)',
          }}
        />
      </div>
    </>
  );
};

export default FreedomStarField;
