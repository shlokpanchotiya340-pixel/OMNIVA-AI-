
import React, { useState } from 'react';
import AnimatedButton from '../UI/AnimatedButton';

interface UpgradeModalProps {
  onClose: () => void;
  onUpgrade: () => void;
}

const UpgradeModal: React.FC<UpgradeModalProps> = ({ onClose, onUpgrade }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUpgrade = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onUpgrade();
    }, 2000);
  };

  const perks = [
    { title: '4K Image Studio', desc: 'Generate hyper-realistic 4K visuals using Gemini 3 Pro.', icon: '💎' },
    { title: 'Unlimited Everything', desc: 'No message limits, no generation caps. Total freedom.', icon: '♾️' },
    { title: 'Advanced Mentor Mode', desc: 'Step-by-step personalized learning paths and deep-dives.', icon: '🎓' },
    { title: 'Priority Access', desc: 'Be the first to use new experimental AI tools and models.', icon: '⚡' },
  ];

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 backdrop-blur-xl px-4 p-8">
      <div className="glass max-w-2xl w-full rounded-[3rem] border-white/10 overflow-hidden relative animate-fade-in-scale">
        {/* Shimmer Effect */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent animate-pulse"></div>
        
        <div className="p-8 md:p-12">
          <button onClick={onClose} className="absolute top-8 right-8 text-white/40 hover:text-white transition-colors">✕</button>
          
          <div className="text-center mb-10">
            <span className="premium-gradient text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-full mb-4 inline-block">The Ultimate Tier</span>
            <h2 className="text-4xl md:text-5xl font-outfit font-extrabold mb-4">OMNIVA<span className="text-premium"> PRO</span></h2>
            <p className="text-white/40">Elevate your AI experience to the highest standard.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {perks.map((perk, i) => (
              <div key={i} className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-purple-500/30 transition-all group">
                <span className="text-2xl group-hover:scale-110 transition-transform">{perk.icon}</span>
                <div>
                  <h4 className="font-bold text-sm mb-1">{perk.title}</h4>
                  <p className="text-xs text-white/40 leading-relaxed">{perk.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center">
            <div className="text-center mb-6">
              <span className="text-3xl font-outfit font-bold">$19.99</span>
              <span className="text-white/40 text-sm ml-2">/ month</span>
            </div>
            
            <AnimatedButton 
              onClick={handleUpgrade} 
              className="w-full py-4 text-lg shadow-2xl shadow-purple-500/40"
              disabled={isProcessing}
            >
              {isProcessing ? 'Activating Pro Status...' : 'Upgrade to OMNIVA PRO'}
            </AnimatedButton>
            <p className="mt-4 text-[10px] text-white/20">Secure checkout powered by Omniva Pay. Cancel anytime.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpgradeModal;
