
import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  hideText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = '', size = 40, hideText = false }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div style={{ width: size, height: size }} className="relative flex-shrink-0">
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-2xl">
          <defs>
            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#db2777" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="48" fill="url(#logoGradient)" />
          {/* Stylized Brain/Circuitry Icon */}
          <path d="M42 35C42 30 46 26 50 26C54 26 58 30 58 35V42H65C70 42 74 46 74 50C74 54 70 58 65 58H58V65C58 70 54 74 50 74C46 74 42 70 42 65V58H35C30 58 26 54 26 50C26 46 30 42 35 42H42V35Z" fill="white" fillOpacity="0.2" />
          <circle cx="50" cy="50" r="18" stroke="white" strokeWidth="6" />
          <path d="M50 32C40 32 32 40 32 50C32 60 40 68 50 68C60 68 68 60 68 50" stroke="white" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.5" />
          <circle cx="50" cy="50" r="8" fill="white" />
        </svg>
      </div>
      {!hideText && (
        <div className="flex flex-col leading-none">
          <span className="font-outfit font-extrabold text-xl tracking-tight text-white uppercase">Omniva</span>
          <span className="font-outfit font-bold text-[10px] tracking-[0.4em] text-premium uppercase">AI Agent</span>
        </div>
      )}
    </div>
  );
};

export default Logo;
