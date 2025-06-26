
import React, { useEffect, useState } from 'react';

interface CoinExplosionProps {
  isActive: boolean;
  onComplete: () => void;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  delay: number;
  type: 'main' | 'fragment' | 'ray';
  angle: number;
  scale: number;
}

const CoinExplosion: React.FC<CoinExplosionProps> = ({ isActive, onComplete }) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isShaking, setIsShaking] = useState(false);

  useEffect(() => {
    if (isActive) {
      // 生成多层粒子系统
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      
      const newParticles: Particle[] = [];
      
      // 主金币爆炸 (8个大金币)
      for (let i = 0; i < 8; i++) {
        const angle = (i * 45) * (Math.PI / 180);
        const distance = 100 + Math.random() * 100;
        newParticles.push({
          id: `main-${i}`,
          x: centerX + Math.cos(angle) * distance,
          y: centerY + Math.sin(angle) * distance,
          delay: Math.random() * 0.2,
          type: 'main',
          angle: i * 45,
          scale: 0.8 + Math.random() * 0.4
        });
      }
      
      // 金币碎片 (30个小碎片)
      for (let i = 0; i < 30; i++) {
        const angle = Math.random() * 360 * (Math.PI / 180);
        const distance = 50 + Math.random() * 200;
        newParticles.push({
          id: `fragment-${i}`,
          x: centerX + Math.cos(angle) * distance,
          y: centerY + Math.sin(angle) * distance,
          delay: Math.random() * 0.4,
          type: 'fragment',
          angle: Math.random() * 360,
          scale: 0.3 + Math.random() * 0.3
        });
      }
      
      // 放射光线 (12条)
      for (let i = 0; i < 12; i++) {
        const angle = (i * 30) * (Math.PI / 180);
        newParticles.push({
          id: `ray-${i}`,
          x: centerX,
          y: centerY,
          delay: Math.random() * 0.1,
          type: 'ray',
          angle: i * 30,
          scale: 1
        });
      }
      
      setParticles(newParticles);
      setIsShaking(true);
      
      // 震动效果持续时间
      const shakeTimer = setTimeout(() => {
        setIsShaking(false);
      }, 500);
      
      // 清理特效
      const cleanupTimer = setTimeout(() => {
        setParticles([]);
        onComplete();
      }, 1500);
      
      return () => {
        clearTimeout(shakeTimer);
        clearTimeout(cleanupTimer);
      };
    }
  }, [isActive, onComplete]);

  if (!isActive || particles.length === 0) return null;

  return (
    <>
      {/* 屏幕震动效果 */}
      {isShaking && (
        <div className="fixed inset-0 pointer-events-none z-40 animate-screen-shake" />
      )}
      
      {/* 粒子特效容器 */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {/* 背景金色光芒 */}
        <div 
          className="absolute w-32 h-32 bg-gradient-radial from-yellow-400/30 via-amber-400/20 to-transparent rounded-full animate-golden-ray"
          style={{
            left: window.innerWidth / 2 - 64,
            top: window.innerHeight / 2 - 64,
            filter: 'blur(20px)',
          }}
        />
        
        {particles.map((particle) => {
          if (particle.type === 'main') {
            return (
              <div
                key={particle.id}
                className="absolute text-4xl animate-coin-explosion-main"
                style={{
                  left: particle.x - 20,
                  top: particle.y - 20,
                  animationDelay: `${particle.delay}s`,
                  transform: `scale(${particle.scale})`,
                  filter: 'drop-shadow(0 0 10px rgba(255, 215, 0, 0.8))',
                }}
              >
                💰
              </div>
            );
          }
          
          if (particle.type === 'fragment') {
            return (
              <div
                key={particle.id}
                className="absolute text-lg animate-coin-fragment"
                style={{
                  left: particle.x - 10,
                  top: particle.y - 10,
                  animationDelay: `${particle.delay}s`,
                  transform: `scale(${particle.scale})`,
                  filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.6))',
                }}
              >
                ✨
              </div>
            );
          }
          
          if (particle.type === 'ray') {
            return (
              <div
                key={particle.id}
                className="absolute animate-golden-ray"
                style={{
                  left: particle.x - 2,
                  top: particle.y - 100,
                  width: '4px',
                  height: '200px',
                  background: 'linear-gradient(to bottom, rgba(255, 215, 0, 0.8), transparent)',
                  transformOrigin: 'center bottom',
                  transform: `rotate(${particle.angle}deg)`,
                  animationDelay: `${particle.delay}s`,
                  filter: 'blur(1px)',
                }}
              />
            );
          }
          
          return null;
        })}
        
        {/* 金色烟雾效果 */}
        <div 
          className="absolute w-64 h-64 opacity-60 animate-coin-explosion-main"
          style={{
            left: window.innerWidth / 2 - 128,
            top: window.innerHeight / 2 - 128,
            background: 'radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, rgba(255, 193, 7, 0.2) 30%, transparent 70%)',
            filter: 'blur(30px)',
          }}
        />
      </div>
    </>
  );
};

export default CoinExplosion;
