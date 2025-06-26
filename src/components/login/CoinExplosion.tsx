
import React, { useEffect, useState } from 'react';

interface CoinExplosionProps {
  isActive: boolean;
  onComplete: () => void;
}

const CoinExplosion: React.FC<CoinExplosionProps> = ({ isActive, onComplete }) => {
  const [coins, setCoins] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

  useEffect(() => {
    if (isActive) {
      // 生成随机位置的金币
      const newCoins = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        delay: Math.random() * 0.5
      }));
      setCoins(newCoins);
      
      // 800ms后清理特效
      const timer = setTimeout(() => {
        setCoins([]);
        onComplete();
      }, 800);
      
      return () => clearTimeout(timer);
    }
  }, [isActive, onComplete]);

  if (!isActive || coins.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {coins.map((coin) => (
        <div
          key={coin.id}
          className="absolute text-yellow-400 text-2xl animate-coin-explosion"
          style={{
            left: coin.x,
            top: coin.y,
            animationDelay: `${coin.delay}s`
          }}
        >
          💰
        </div>
      ))}
    </div>
  );
};

export default CoinExplosion;
