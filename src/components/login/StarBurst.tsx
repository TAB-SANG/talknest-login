
import React, { useEffect, useState } from 'react';

interface StarBurstProps {
  isActive: boolean;
  onComplete: () => void;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  delay: number;
  type: 'core' | 'ray' | 'particle' | 'wave';
  angle: number;
  scale: number;
  color: string;
}

const StarBurst: React.FC<StarBurstProps> = ({ isActive, onComplete }) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [showFlash, setShowFlash] = useState(false);

  useEffect(() => {
    if (isActive) {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      
      const newParticles: Particle[] = [];
      const colors = ['#ffffff', '#ffeb3b', '#03a9f4', '#e91e63', '#9c27b0', '#4caf50', '#ff9800'];
      
      // 核心爆炸
      newParticles.push({
        id: 'core-0',
        x: centerX,
        y: centerY,
        delay: 0,
        type: 'core',
        angle: 0,
        scale: 1,
        color: '#ffffff'
      });
      
      // 主要光线 (12条)
      for (let i = 0; i < 12; i++) {
        const angle = i * 30;
        newParticles.push({
          id: `ray-${i}`,
          x: centerX,
          y: centerY,
          delay: Math.random() * 0.1,
          type: 'ray',
          angle,
          scale: 1 + Math.random() * 0.5,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
      
      // 星尘粒子 (80个)
      for (let i = 0; i < 80; i++) {
        const angle = Math.random() * 360;
        const distance = 100 + Math.random() * 300;
        newParticles.push({
          id: `particle-${i}`,
          x: centerX + Math.cos(angle * Math.PI / 180) * distance,
          y: centerY + Math.sin(angle * Math.PI / 180) * distance,
          delay: Math.random() * 0.3,
          type: 'particle',
          angle,
          scale: 0.5 + Math.random() * 0.8,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
      
      // 脉冲波 (3层)
      for (let i = 0; i < 3; i++) {
        newParticles.push({
          id: `wave-${i}`,
          x: centerX,
          y: centerY,
          delay: i * 0.2,
          type: 'wave',
          angle: 0,
          scale: 1,
          color: '#ffffff'
        });
      }
      
      setParticles(newParticles);
      setShowFlash(true);
      
      // 闪光效果持续时间
      const flashTimer = setTimeout(() => {
        setShowFlash(false);
      }, 300);
      
      // 清理特效
      const cleanupTimer = setTimeout(() => {
        setParticles([]);
        onComplete();
      }, 2000);
      
      return () => {
        clearTimeout(flashTimer);
        clearTimeout(cleanupTimer);
      };
    }
  }, [isActive, onComplete]);

  if (!isActive || particles.length === 0) return null;

  return (
    <>
      {/* 全屏闪光效果 */}
      {showFlash && (
        <div className="fixed inset-0 bg-white pointer-events-none z-40 animate-screen-flash" />
      )}
      
      {/* 粒子特效容器 */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {particles.map((particle) => {
          if (particle.type === 'core') {
            return (
              <div
                key={particle.id}
                className="absolute w-20 h-20 animate-star-core-explosion"
                style={{
                  left: particle.x - 40,
                  top: particle.y - 40,
                  background: `radial-gradient(circle, ${particle.color} 0%, rgba(255, 255, 255, 0.8) 30%, transparent 70%)`,
                  borderRadius: '50%',
                  animationDelay: `${particle.delay}s`,
                }}
              />
            );
          }
          
          if (particle.type === 'ray') {
            return (
              <div
                key={particle.id}
                className="absolute animate-star-ray"
                style={{
                  left: particle.x - 4,
                  top: particle.y - 200,
                  width: '8px',
                  height: '400px',
                  background: `linear-gradient(to bottom, ${particle.color} 0%, rgba(255, 255, 255, 0.8) 50%, transparent 100%)`,
                  transformOrigin: 'center center',
                  transform: `rotate(${particle.angle}deg) scale(${particle.scale})`,
                  animationDelay: `${particle.delay}s`,
                  filter: 'blur(2px)',
                  boxShadow: `0 0 20px ${particle.color}`,
                }}
              />
            );
          }
          
          if (particle.type === 'particle') {
            const tx = Math.cos(particle.angle * Math.PI / 180) * 150;
            const ty = Math.sin(particle.angle * Math.PI / 180) * 150;
            
            return (
              <div
                key={particle.id}
                className="absolute text-2xl animate-star-particle"
                style={{
                  left: particle.x - 12,
                  top: particle.y - 12,
                  animationDelay: `${particle.delay}s`,
                  transform: `scale(${particle.scale})`,
                  color: particle.color,
                  filter: `drop-shadow(0 0 8px ${particle.color})`,
                  '--tx': `${tx}px`,
                  '--ty': `${ty}px`,
                } as React.CSSProperties}
              >
                ✨
              </div>
            );
          }
          
          if (particle.type === 'wave') {
            return (
              <div
                key={particle.id}
                className="absolute border-4 border-white/30 rounded-full animate-pulse-wave"
                style={{
                  left: particle.x - 50,
                  top: particle.y - 50,
                  width: '100px',
                  height: '100px',
                  animationDelay: `${particle.delay}s`,
                  filter: 'blur(1px)',
                }}
              />
            );
          }
          
          return null;
        })}
        
        {/* 彩虹光晕效果 */}
        <div 
          className="absolute w-96 h-96 animate-star-core-explosion"
          style={{
            left: window.innerWidth / 2 - 192,
            top: window.innerHeight / 2 - 192,
            background: 'conic-gradient(from 0deg, #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080, #ff0000)',
            borderRadius: '50%',
            opacity: '0.3',
            filter: 'blur(40px)',
            animationDelay: '0.1s',
          }}
        />
      </div>
    </>
  );
};

export default StarBurst;
