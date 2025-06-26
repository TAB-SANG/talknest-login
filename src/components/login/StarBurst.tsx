
import React, { useEffect, useState } from 'react';

interface StarBurstProps {
  isActive: boolean;
  onComplete: () => void;
}

const StarBurst: React.FC<StarBurstProps> = ({ isActive, onComplete }) => {
  const [stars, setStars] = useState<Array<{ id: number; x: number; y: number; size: number; delay: number }>>([]);

  useEffect(() => {
    if (isActive) {
      // 生成随机位置和大小的星星
      const newStars = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 2 + 1,
        delay: Math.random() * 0.3
      }));
      setStars(newStars);
      
      // 1秒后清理特效
      const timer = setTimeout(() => {
        setStars([]);
        onComplete();
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [isActive, onComplete]);

  if (!isActive || stars.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute animate-star-burst"
          style={{
            left: star.x,
            top: star.y,
            animationDelay: `${star.delay}s`,
            fontSize: `${star.size}rem`
          }}
        >
          <span className="text-yellow-300">✨</span>
        </div>
      ))}
      {/* 全屏闪光效果 */}
      <div className="absolute inset-0 bg-white opacity-30 animate-star-burst"></div>
    </div>
  );
};

export default StarBurst;
