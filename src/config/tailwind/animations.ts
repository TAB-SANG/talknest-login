
export const keyframes = {
  'accordion-down': {
    from: {
      height: '0'
    },
    to: {
      height: 'var(--radix-accordion-content-height)'
    }
  },
  'accordion-up': {
    from: {
      height: 'var(--radix-accordion-content-height)'
    },
    to: {
      height: '0'
    }
  },
  'pulse-gentle': {
    '0%, 100%': {
      opacity: '1'
    },
    '50%': {
      opacity: '0.7'
    }
  },
  'float-gentle': {
    '0%, 100%': {
      transform: 'translateY(0)'
    },
    '50%': {
      transform: 'translateY(-3px)'
    }
  },
  'coin-explosion': {
    '0%': {
      transform: 'scale(0) rotate(0deg)',
      opacity: '1'
    },
    '100%': {
      transform: 'scale(2) rotate(360deg)',
      opacity: '0'
    }
  },
  'star-burst': {
    '0%': {
      transform: 'scale(0)',
      opacity: '1'
    },
    '50%': {
      transform: 'scale(1.5)',
      opacity: '0.8'
    },
    '100%': {
      transform: 'scale(3)',
      opacity: '0'
    }
  },
  'slide-in': {
    '0%': {
      transform: 'translateX(-100%)',
      opacity: '0'
    },
    '100%': {
      transform: 'translateX(0)',
      opacity: '1'
    }
  },
  'fade-in': {
    '0%': { 
      opacity: '0' 
    },
    '100%': { 
      opacity: '1' 
    }
  },
  // 高端游戏级金币爆炸特效
  'coin-explosion-main': {
    '0%': {
      transform: 'scale(0) rotate(0deg)',
      opacity: '1'
    },
    '20%': {
      transform: 'scale(1.2) rotate(180deg)',
      opacity: '1'
    },
    '80%': {
      transform: 'scale(1) rotate(540deg)',
      opacity: '0.8'
    },
    '100%': {
      transform: 'scale(0.3) rotate(720deg)',
      opacity: '0'
    }
  },
  'coin-fragment': {
    '0%': {
      transform: 'scale(0) rotate(0deg) translateY(0)',
      opacity: '1',
      filter: 'brightness(2)'
    },
    '30%': {
      transform: 'scale(1) rotate(360deg) translateY(-20px)',
      opacity: '1',
      filter: 'brightness(1.5)'
    },
    '100%': {
      transform: 'scale(0.5) rotate(720deg) translateY(100px)',
      opacity: '0',
      filter: 'brightness(0.5)'
    }
  },
  'golden-ray': {
    '0%': {
      transform: 'scale(0) rotate(0deg)',
      opacity: '0'
    },
    '10%': {
      transform: 'scale(1) rotate(0deg)',
      opacity: '1'
    },
    '100%': {
      transform: 'scale(3) rotate(45deg)',
      opacity: '0'
    }
  },
  'screen-shake': {
    '0%, 100%': { transform: 'translateX(0)' },
    '10%': { transform: 'translateX(-2px)' },
    '20%': { transform: 'translateX(2px)' },
    '30%': { transform: 'translateX(-1px)' },
    '40%': { transform: 'translateX(1px)' },
    '50%': { transform: 'translateX(-0.5px)' },
    '60%': { transform: 'translateX(0.5px)' }
  },
  // 高端游戏级星光爆发特效
  'star-core-explosion': {
    '0%': {
      transform: 'scale(0)',
      opacity: '0',
      filter: 'brightness(3) blur(0px)'
    },
    '10%': {
      transform: 'scale(0.5)',
      opacity: '1',
      filter: 'brightness(5) blur(1px)'
    },
    '30%': {
      transform: 'scale(1)',
      opacity: '1',
      filter: 'brightness(3) blur(2px)'
    },
    '100%': {
      transform: 'scale(4)',
      opacity: '0',
      filter: 'brightness(1) blur(10px)'
    }
  },
  'star-ray': {
    '0%': {
      transform: 'scale(0, 1) rotate(0deg)',
      opacity: '0'
    },
    '20%': {
      transform: 'scale(1, 1) rotate(0deg)',
      opacity: '1'
    },
    '100%': {
      transform: 'scale(3, 0.3) rotate(15deg)',
      opacity: '0'
    }
  },
  'star-particle': {
    '0%': {
      transform: 'scale(0) rotate(0deg) translate(0, 0)',
      opacity: '1',
      filter: 'hue-rotate(0deg)'
    },
    '50%': {
      transform: 'scale(1) rotate(180deg) translate(var(--tx), var(--ty))',
      opacity: '1',
      filter: 'hue-rotate(180deg)'
    },
    '100%': {
      transform: 'scale(0.2) rotate(360deg) translate(calc(var(--tx) * 2), calc(var(--ty) * 2))',
      opacity: '0',
      filter: 'hue-rotate(360deg)'
    }
  },
  'pulse-wave': {
    '0%': {
      transform: 'scale(0)',
      opacity: '0.8'
    },
    '50%': {
      transform: 'scale(2)',
      opacity: '0.4'
    },
    '100%': {
      transform: 'scale(4)',
      opacity: '0'
    }
  },
  'screen-flash': {
    '0%': {
      opacity: '0'
    },
    '10%': {
      opacity: '0.9'
    },
    '100%': {
      opacity: '0'
    }
  },
  // 增强版自由星空特效动画 - 延长时间并增加艺术感
  'freedom-background-glow': {
    '0%': {
      background: 'linear-gradient(180deg, rgba(10, 10, 35, 0.3), rgba(26, 26, 77, 0.4), rgba(94, 42, 141, 0.3))',
      opacity: '0'
    },
    '15%': {
      background: 'linear-gradient(180deg, rgba(10, 10, 35, 0.4), rgba(42, 26, 109, 0.5), rgba(94, 42, 141, 0.4))',
      opacity: '0.5'
    },
    '40%': {
      background: 'linear-gradient(180deg, rgba(10, 10, 35, 0.6), rgba(42, 26, 109, 0.7), rgba(94, 42, 141, 0.6))',
      opacity: '0.8'
    },
    '70%': {
      background: 'linear-gradient(180deg, rgba(10, 10, 35, 0.4), rgba(26, 26, 77, 0.5), rgba(42, 26, 109, 0.4))',
      opacity: '0.6'
    },
    '100%': {
      background: 'linear-gradient(180deg, rgba(10, 10, 35, 0.1), rgba(26, 26, 77, 0.2), rgba(42, 26, 109, 0.1))',
      opacity: '0'
    }
  },
  'freedom-star-twinkle': {
    '0%': {
      opacity: '0',
      transform: 'scale(0) translate(0, 0)'
    },
    '15%': {
      opacity: '1',
      transform: 'scale(1.2) translate(calc(var(--tx) * 0.2), calc(var(--ty) * 0.2))'
    },
    '50%': {
      opacity: '0.9',
      transform: 'scale(2.2) translate(calc(var(--tx) * 0.7), calc(var(--ty) * 0.7))'
    },
    '85%': {
      opacity: '0.4',
      transform: 'scale(1.8) translate(var(--tx), var(--ty))'
    },
    '100%': {
      opacity: '0',
      transform: 'scale(0.3) translate(calc(var(--tx) * 1.2), calc(var(--ty) * 1.2))'
    }
  },
  'freedom-star-drift': {
    '0%': {
      opacity: '0',
      transform: 'scale(0) translate(0, 0)'
    },
    '10%': {
      opacity: '0.9',
      transform: 'scale(1.5) translate(calc(var(--tx) * 0.1), calc(var(--ty) * 0.1))'
    },
    '40%': {
      opacity: '0.8',
      transform: 'scale(2.5) translate(calc(var(--tx) * 0.6), calc(var(--ty) * 0.6))'
    },
    '80%': {
      opacity: '0.3',
      transform: 'scale(2) translate(calc(var(--tx) * 0.9), calc(var(--ty) * 0.9))'
    },
    '100%': {
      opacity: '0',
      transform: 'scale(1.2) translate(var(--tx), var(--ty))'
    }
  },
  'freedom-star-sparkle': {
    '0%': {
      opacity: '0',
      transform: 'scale(0) rotate(0deg) translate(0, 0)'
    },
    '20%': {
      opacity: '1',
      transform: 'scale(1.2) rotate(90deg) translate(calc(var(--tx) * 0.3), calc(var(--ty) * 0.3))'
    },
    '50%': {
      opacity: '0.95',
      transform: 'scale(2) rotate(270deg) translate(calc(var(--tx) * 0.7), calc(var(--ty) * 0.7))'
    },
    '80%': {
      opacity: '0.5',
      transform: 'scale(1.5) rotate(450deg) translate(calc(var(--tx) * 0.95), calc(var(--ty) * 0.95))'
    },
    '100%': {
      opacity: '0',
      transform: 'scale(0.2) rotate(720deg) translate(var(--tx), var(--ty))'
    }
  },
  'freedom-center-glow': {
    '0%': {
      opacity: '0',
      transform: 'scale(0)'
    },
    '20%': {
      opacity: '0.4',
      transform: 'scale(0.8)'
    },
    '50%': {
      opacity: '0.7',
      transform: 'scale(1.5)'
    },
    '80%': {
      opacity: '0.3',
      transform: 'scale(2.5)'
    },
    '100%': {
      opacity: '0',
      transform: 'scale(4)'
    }
  },
  // 微动画反馈 - 成功弹跳效果
  'bounce-in': {
    '0%': {
      transform: 'scale(0.8)',
      opacity: '0'
    },
    '50%': {
      transform: 'scale(1.1)'
    },
    '100%': {
      transform: 'scale(1)',
      opacity: '1'
    }
  },
  // 微动画反馈 - 失败震动效果
  'shake': {
    '0%, 100%': {
      transform: 'translateX(0)'
    },
    '10%, 30%, 50%, 70%, 90%': {
      transform: 'translateX(-4px)'
    },
    '20%, 40%, 60%, 80%': {
      transform: 'translateX(4px)'
    }
  },
};

export const animation = {
  'accordion-down': 'accordion-down 0.2s ease-out',
  'accordion-up': 'accordion-up 0.2s ease-out',
  // 高端游戏级金币特效
  'coin-explosion-main': 'coin-explosion-main 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  'coin-fragment': 'coin-fragment 1.5s cubic-bezier(0.55, 0.06, 0.68, 0.19)',
  'golden-ray': 'golden-ray 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
  'screen-shake': 'screen-shake 0.5s ease-in-out',
  // 高端游戏级星光特效
  'star-core-explosion': 'star-core-explosion 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  'star-ray': 'star-ray 1s cubic-bezier(0.4, 0, 0.2, 1)',
  'star-particle': 'star-particle 2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  'pulse-wave': 'pulse-wave 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
  'screen-flash': 'screen-flash 0.3s ease-out',
  'slide-in': 'slide-in 0.3s ease-out',
  'fade-in': 'fade-in 0.3s ease-out',
  // 增强版自由星空特效动画 - 延长到3倍时间并优化缓动
  'freedom-background-glow': 'freedom-background-glow 24s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  'freedom-star-twinkle': 'freedom-star-twinkle 9s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
  'freedom-star-drift': 'freedom-star-drift 18s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
  'freedom-star-sparkle': 'freedom-star-sparkle 12s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
  'freedom-center-glow': 'freedom-center-glow 18s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
  // 微动画反馈
  'bounce-in': 'bounce-in 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  'shake': 'shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97)',
};
