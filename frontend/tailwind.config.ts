import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {50:"#eff6ff",100:"#dbeafe",200:"#bfdbfe",300:"#93c5fd",400:"#60a5fa",500:"#3b82f6",600:"#2563eb",700:"#1d4ed8",800:"#1e3a5f",900:"#0f172a",950:"#020617"},
        accent: {400:"#fbbf24",500:"#f59e0b",600:"#d97706"},
        premium: {light:"#fef3c7",DEFAULT:"#f59e0b",dark:"#92400e"},
        surface: {light:"#ffffff",dark:"#1e293b"}
      },
      fontFamily: {sans:["Inter","system-ui","sans-serif"],mono:["JetBrains Mono","monospace"]},
      animation: {"fade-in":"fadeIn 0.5s ease-out","slide-up":"slideUp 0.5s ease-out","pulse-slow":"pulse 3s infinite","typing-dot":"typingDot 1.4s infinite"},
      keyframes: {
        fadeIn: {"0%":{opacity:"0"},"100%":{opacity:"1"}},
        slideUp: {"0%":{opacity:"0",transform:"translateY(20px)"},"100%":{opacity:"1",transform:"translateY(0)"}},
        typingDot: {"0%,60%,100%":{opacity:"0.2",transform:"translateY(0)"},"30%":{opacity:"1",transform:"translateY(-4px)"}}
      }
    }
  },
  plugins: []
};
export default config;
