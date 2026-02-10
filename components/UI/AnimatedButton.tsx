import React from 'react';

interface AnimatedButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  type?: 'button' | 'submit';
  disabled?: boolean;
}

const AnimatedButton: React.FC<AnimatedButtonProps> = ({ 
  children, 
  onClick, 
  className = '', 
  variant = 'primary',
  type = 'button',
  disabled = false
}) => {
  const baseStyles = "px-8 py-4 rounded-full font-bold transition-all duration-500 cubic-bezier(0.16, 1, 0.3, 1) transform hover:scale-[1.03] active:scale-[0.97] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3 select-none";
  
  const variants = {
    primary: "premium-gradient text-white shadow-2xl shadow-purple-500/10 hover:shadow-purple-500/25 border border-white/10",
    secondary: "bg-white text-black hover:bg-gray-50 shadow-xl",
    outline: "glass border-white/10 text-white hover:bg-white/[0.04] hover:border-white/20",
    ghost: "text-white/50 hover:text-white hover:bg-white/[0.02]"
  };

  return (
    <button 
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export default AnimatedButton;