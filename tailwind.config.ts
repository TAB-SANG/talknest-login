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
				// 新增立体边框阴影
				'3d-card': '0 1px 2px rgba(0, 0, 0, 0.05), 0 1px 5px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(155, 135, 245, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
				'3d-card-hover': '0 3px 10px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(155, 135, 245, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
				'3d-window': '0 0 0 1px rgba(155, 135, 245, 0.2), 0 0 0 4px rgba(255, 255, 255, 0.8), 0 0 0 5px rgba(155, 135, 245, 0.05), 0 10px 30px rgba(0, 0, 0, 0.08), 0 20px 60px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
				'3d-input': '0 1px 2px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(155, 135, 245, 0.2), inset 0 2px 4px rgba(0, 0, 0, 0.02)',
				'3d-input-focus': '0 0 0 2px rgba(155, 135, 245, 0.3), 0 1px 2px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(0, 0, 0, 0.01)',
				'3d-button': '0 1px 2px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
				'3d-button-hover': '0 2px 5px rgba(0, 0, 0, 0.15), 0 3px 8px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
				'3d-button-active': '0 1px 1px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1), inset 0 1px 1px rgba(0, 0, 0, 0.03)',
				// 暗模式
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
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'pulse-gentle': 'pulse-gentle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
				'float-gentle': 'float-gentle 4s ease-in-out infinite',
				'coin-explosion': 'coin-explosion 0.8s ease-out',
				'star-burst': 'star-burst 1s ease-out',
				'slide-in': 'slide-in 0.3s ease-out',
				'fade-in': 'fade-in 0.3s ease-out'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
