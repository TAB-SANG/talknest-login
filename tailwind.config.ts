
import type { Config } from "tailwindcss";
import { colors } from "./src/config/tailwind/colors";
import { boxShadow } from "./src/config/tailwind/shadows";
import { keyframes, animation } from "./src/config/tailwind/animations";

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
			colors,
			spacing: {
				'18': '4.5rem',
			},
			fontSize: {
				'title-1': ['28px', { lineHeight: '1.3', letterSpacing: '-0.02em', fontWeight: '700' }],
				'title-2': ['22px', { lineHeight: '1.35', letterSpacing: '-0.01em', fontWeight: '600' }],
				'title-3': ['18px', { lineHeight: '1.4', letterSpacing: '-0.005em', fontWeight: '600' }],
				'body': ['14px', { lineHeight: '1.6', fontWeight: '400' }],
				'caption': ['12px', { lineHeight: '1.5', fontWeight: '400' }],
			},
			fontFamily: {
				'xingkai': ['"ZCOOL XiaoWei"', 'cursive'],
			},
			fontWeight: {
				'medium': '500',
				'semibold': '600',
				'bold': '700',
				'extrabold': '800',
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			boxShadow,
			keyframes,
			animation
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
