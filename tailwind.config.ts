import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))',
					50: '#F3F0FF',
					100: '#E9E3FF',
					200: '#D4C8FF',
					300: '#B8A5FF',
					400: '#9B87F5',
					500: '#7E69AB',
					600: '#6E59A5',
					700: '#5A3E9D',
					800: '#4A308F', 
					900: '#392275'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				chat: {
					user: '#F9FAFB',
					assistant: '#FFFFFF',
					hover: '#F3F4F6',
				}
			},
			spacing: {
				'18': '4.5rem',
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			boxShadow: {
				'card': '0px 4px 20px rgba(0, 0, 0, 0.05)',
				'card-hover': '0px 8px 30px rgba(0, 0, 0, 0.12)',
				'button': '0px 2px 6px rgba(0, 0, 0, 0.05)',
				'button-hover': '0px 4px 12px rgba(0, 0, 0, 0.1)',
				'purple-glow': '0px 0px 20px rgba(155, 135, 245, 0.25)',
				'sidebar': '0 0 20px rgba(0, 0, 0, 0.08)',
				'3d-card': '0 1px 2px rgba(0, 0, 0, 0.05), 0 1px 5px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(155, 135, 245, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
				'3d-card-hover': '0 3px 10px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(155, 135, 245, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
				'3d-window': '0 0 0 1px rgba(155, 135, 245, 0.2), 0 0 0 4px rgba(255, 255, 255, 0.8), 0 0 0 5px rgba(155, 135, 245, 0.05), 0 10px 30px rgba(0, 0, 0, 0.08), 0 20px 60px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
				'3d-input': '0 1px 2px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(155, 135, 245, 0.2), inset 0 2px 4px rgba(0, 0, 0, 0.02)',
				'3d-input-focus': '0 0 0 2px rgba(155, 135, 245, 0.3), 0 1px 2px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(0, 0, 0, 0.01)',
				'3d-button': '0 1px 2px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
				'3d-button-hover': '0 2px 5px rgba(0, 0, 0, 0.15), 0 3px 8px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
				'3d-button-active': '0 1px 1px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1), inset 0 1px 1px rgba(0, 0, 0, 0.03)',
				'3d-dark-window': '0 0 0 1px rgba(155, 135, 245, 0.3), 0 0 0 4px rgba(30, 30, 40, 0.8), 0 0 0 5px rgba(155, 135, 245, 0.1), 0 10px 30px rgba(0, 0, 0, 0.15), 0 20px 60px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(70, 70, 90, 0.6)',
				'3d-dark-card': '0 1px 2px rgba(0, 0, 0, 0.2), 0 1px 5px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(155, 135, 245, 0.3), inset 0 1px 0 rgba(70, 70, 90, 0.6)',
			},
			keyframes: {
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
				// 新增：自由星空特效动画
				'freedom-background-glow': {
					'0%': {
						background: 'linear-gradient(180deg, rgba(10, 10, 35, 0.3), rgba(26, 26, 77, 0.4), rgba(94, 42, 141, 0.3))',
						opacity: '0'
					},
					'20%': {
						background: 'linear-gradient(180deg, rgba(10, 10, 35, 0.5), rgba(42, 26, 109, 0.6), rgba(94, 42, 141, 0.5))',
						opacity: '0.7'
					},
					'100%': {
						background: 'linear-gradient(180deg, rgba(10, 10, 35, 0.2), rgba(26, 26, 77, 0.3), rgba(42, 26, 109, 0.2))',
						opacity: '0'
					}
				},
				'freedom-star-twinkle': {
					'0%': {
						opacity: '1',
						transform: 'scale(1) translate(0, 0)'
					},
					'50%': {
						opacity: '0.7',
						transform: 'scale(1.8) translate(var(--tx), var(--ty))'
					},
					'100%': {
						opacity: '0',
						transform: 'scale(0.5) translate(var(--tx), var(--ty))'
					}
				},
				'freedom-star-drift': {
					'0%': {
						opacity: '0.8',
						transform: 'scale(1) translate(0, 0)'
					},
					'50%': {
						opacity: '0.5',
						transform: 'scale(2) translate(var(--tx), var(--ty))'
					},
					'100%': {
						opacity: '0',
						transform: 'scale(1.5) translate(var(--tx), var(--ty))'
					}
				},
				'freedom-star-sparkle': {
					'0%': {
						opacity: '1',
						transform: 'scale(0) rotate(0deg) translate(0, 0)'
					},
					'30%': {
						opacity: '0.9',
						transform: 'scale(1.5) rotate(180deg) translate(calc(var(--tx) * 0.5), calc(var(--ty) * 0.5))'
					},
					'100%': {
						opacity: '0',
						transform: 'scale(0.3) rotate(360deg) translate(var(--tx), var(--ty))'
					}
				},
				'freedom-center-glow': {
					'0%': {
						opacity: '0',
						transform: 'scale(0)'
					},
					'30%': {
						opacity: '0.6',
						transform: 'scale(1.2)'
					},
					'100%': {
						opacity: '0',
						transform: 'scale(3)'
					}
				},
			},
			animation: {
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
				// 新增：自由星空特效动画
				'freedom-background-glow': 'freedom-background-glow 8s ease-in-out',
				'freedom-star-twinkle': 'freedom-star-twinkle 3s ease-out forwards',
				'freedom-star-drift': 'freedom-star-drift 6s ease-out forwards',
				'freedom-star-sparkle': 'freedom-star-sparkle 4s ease-out forwards',
				'freedom-center-glow': 'freedom-center-glow 6s ease-out forwards',
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
