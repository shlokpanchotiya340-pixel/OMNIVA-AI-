import React, { useState, useEffect } from 'react';
import { UserState, AppFeature, UserProfile } from './types';
import AuthModal from './components/Auth/AuthModal';
import ChatView from './components/Chat/ChatView';
import ImageGenView from './components/Image/ImageGenView';
import UpgradeModal from './components/Premium/UpgradeModal';
import ProfileView from './components/Profile/ProfileView';
import AnimatedButton from './components/UI/AnimatedButton';
import Logo from './components/UI/Logo';

const App: React.FC = () => {
  const [userState, setUserState] = useState<UserState>(UserState.GUEST);
  const [activeFeature, setActiveFeature] = useState<AppFeature>(AppFeature.CHAT);
  const [showAuthModal, setShowAuthModal] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isKeySelected, setIsKeySelected] = useState<boolean>(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Guest User',
    email: '',
    language: 'English',
    preferences: {
      theme: 'dark',
      tone: 'friendly'
    }
  });

  useEffect(() => {
    const checkApiKey = async () => {
      // @ts-ignore
      if (window.aistudio) {
        // @ts-ignore
        const selected = await window.aistudio.hasSelectedApiKey();
        setIsKeySelected(selected);
      }
    };
    checkApiKey();
  }, []);

  const handleSelectKey = async () => {
    // @ts-ignore
    if (window.aistudio) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setIsKeySelected(true);
    }
  };

  const handleFeatureChange = (feature: AppFeature) => {
    if (feature === activeFeature) return;
    setIsTransitioning(true);
    // Short timeout to allow the exit state if we were doing more complex unmounting
    setTimeout(() => {
      setActiveFeature(feature);
      setIsTransitioning(false);
    }, 50);
  };

  const handleAuthComplete = (type: 'GUEST' | 'USER') => {
    const newState = type === 'USER' ? UserState.LOGGED_IN : UserState.GUEST;
    setUserState(newState);
    setShowAuthModal(false);
    
    if (type === 'USER') {
      setUserProfile(prev => ({ ...prev, name: 'Omniva User' }));
    } else {
      setUserProfile(prev => ({ ...prev, name: 'Guest User' }));
    }
  };

  const isPremium = userState === UserState.PREMIUM;

  if (!isKeySelected) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#050505] text-white p-6">
        <div className="glass p-12 rounded-[3.5rem] border-white/5 max-w-lg w-full text-center animate-fade-in-scale">
          <Logo size={80} hideText className="mx-auto mb-8 animate-pulse-soft" />
          <h1 className="text-3xl font-outfit font-extrabold mb-4 tracking-tight">API Setup Required</h1>
          <p className="text-white/40 mb-10 leading-relaxed text-sm">
            OMNIVA requires a high-performance API key to unlock world-class reasoning and advanced visual generation.
          </p>
          <div className="bg-white/[0.03] p-6 rounded-[2rem] mb-10 text-left border border-white/5">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-400 mb-3">Requirements</h4>
            <ul className="text-xs text-white/50 space-y-3 list-disc list-inside">
              <li>Active billing enabled on your project</li>
              <li>Valid Gemini 3 API access</li>
              <li>Learn more at <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-purple-400/80 underline hover:text-purple-300">Google AI Billing</a></li>
            </ul>
          </div>
          <AnimatedButton onClick={handleSelectKey} className="w-full py-4 text-sm tracking-widest uppercase">
            Initialize OMNIVA
          </AnimatedButton>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex flex-col bg-[#050505] overflow-hidden text-white selection:bg-purple-500/30">
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className={`absolute top-[-10%] left-[-10%] w-[60%] h-[60%] blur-[160px] rounded-full transition-colors duration-2000 ${isPremium ? 'bg-amber-500/20' : 'bg-indigo-600/20'}`}></div>
        <div className={`absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] blur-[160px] rounded-full transition-colors duration-2000 ${isPremium ? 'bg-cyan-600/20' : 'bg-rose-600/20'}`}></div>
      </div>

      <header className="sticky top-0 z-50 glass border-b border-white/[0.04] px-8 py-5 flex items-center justify-between backdrop-blur-3xl">
        <Logo size={36} className="cursor-pointer transition-transform hover:scale-105 active:scale-95" onClick={() => handleFeatureChange(AppFeature.CHAT)} />
        
        <div className="flex items-center gap-6">
          {!isPremium && userState !== UserState.GUEST && (
            <button 
              onClick={() => setShowUpgradeModal(true)} 
              className="glass py-2.5 px-6 rounded-full text-[10px] font-bold tracking-[0.1em] border-amber-500/20 text-amber-400/90 hover:bg-amber-400/5 hover:border-amber-500/40 transition-all uppercase"
            >
              Unlock PRO 💎
            </button>
          )}

          {userState === UserState.GUEST ? (
            <button onClick={() => setShowAuthModal(true)} className="text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white transition-all">Sign In</button>
          ) : (
            <button 
              onClick={() => handleFeatureChange(AppFeature.PROFILE)}
              className={`flex items-center gap-3 glass py-1.5 pl-1.5 pr-4 rounded-full border-white/[0.06] transition-all hover:bg-white/5 ${isPremium ? 'border-amber-500/20 bg-amber-500/5' : ''} ${activeFeature === AppFeature.PROFILE ? 'ring-1 ring-purple-500/50' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs overflow-hidden ${isPremium ? 'bg-gradient-to-tr from-amber-400 via-purple-500 to-rose-500' : 'premium-gradient'}`}>
                 <span className="font-bold">{userProfile.name.charAt(0)}</span>
              </div>
              <span className={`text-xs font-bold tracking-wide ${isPremium ? 'text-amber-200/90' : 'text-white/80'}`}>{isPremium ? 'OMNIVA PRO' : userProfile.name}</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex flex-col md:flex-row relative">
        <nav className="hidden md:flex flex-col gap-3 p-5 glass border-r border-white/[0.04] w-72 h-full z-20">
          {[
            { id: AppFeature.CHAT, label: 'Omni Chat', icon: '💬', desc: 'Neural Conversation' },
            { id: AppFeature.IMAGE_GEN, label: 'Visual Studio', icon: '🎨', desc: 'Generative Arts' },
            { id: AppFeature.MENTOR, label: 'AI Mentor', icon: '🎓', desc: 'Elite Learning' },
            { id: AppFeature.PROFILE, label: 'Intelligence', icon: '👤', desc: 'Agent Config' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => handleFeatureChange(f.id)}
              className={`flex items-center gap-5 px-6 py-5 rounded-[2rem] transition-all duration-500 border ${
                activeFeature === f.id 
                  ? (isPremium ? 'bg-white/[0.06] text-amber-100 border-amber-500/20 shadow-lg shadow-amber-500/5' : 'bg-white/[0.04] text-white border-white/10 shadow-lg') 
                  : 'text-white/40 border-transparent hover:text-white/70 hover:bg-white/[0.02]'
              }`}
            >
              <span className="text-2xl transition-transform duration-500 group-hover:scale-110">{f.icon}</span>
              <div className="text-left">
                <div className="font-bold text-sm leading-tight">{f.label}</div>
                <div className="text-[10px] opacity-40 uppercase tracking-widest mt-1">{f.desc}</div>
              </div>
              {f.id === AppFeature.MENTOR && !isPremium && <span className="ml-auto text-[7px] border border-white/20 px-1.5 py-0.5 rounded-full uppercase font-bold text-white/40">Pro</span>}
            </button>
          ))}
          
          <div className={`mt-auto p-8 rounded-[2.5rem] text-center border overflow-hidden relative group transition-all duration-700 ${isPremium ? 'bg-amber-500/[0.02] border-amber-500/10' : 'glass border-white/5'}`}>
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            {isPremium ? (
              <div className="relative z-10">
                <div className="text-[10px] font-black text-amber-500/80 uppercase tracking-[0.3em] mb-1">PRO Membership</div>
                <div className="text-[9px] text-white/30 uppercase tracking-widest">Priority Priority</div>
              </div>
            ) : (
              <div className="relative z-10">
                <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] mb-4">Limited Access</p>
                <AnimatedButton onClick={() => setShowUpgradeModal(true)} className="w-full text-[10px] py-3 tracking-widest uppercase !rounded-2xl">
                  Go Infinite
                </AnimatedButton>
              </div>
            )}
          </div>
        </nav>

        <div className="flex-1 overflow-y-auto relative z-10">
          <div className={`h-full transition-all duration-700 ${isTransitioning ? 'opacity-0 scale-[0.99] blur-sm' : 'opacity-100 scale-100 blur-0'} animate-feature`}>
            {activeFeature === AppFeature.CHAT && <ChatView userState={userState} userProfile={userProfile} onAuthRequired={() => setShowAuthModal(true)} />}
            {activeFeature === AppFeature.IMAGE_GEN && <ImageGenView userState={userState} onAuthRequired={() => setShowAuthModal(true)} />}
            {activeFeature === AppFeature.PROFILE && <ProfileView profile={userProfile} onSave={setUserProfile} />}
            {activeFeature === AppFeature.MENTOR && isPremium ? (
               <ChatView userState={userState} userProfile={userProfile} onAuthRequired={() => setShowAuthModal(true)} isMentorMode />
            ) : activeFeature === AppFeature.MENTOR ? (
              <div className="h-full flex flex-col items-center justify-center p-12 text-center animate-fade-in-scale">
                <div className="w-32 h-32 rounded-full glass border-amber-500/20 flex items-center justify-center text-6xl mb-10 shadow-2xl shadow-amber-500/5 animate-pulse-soft">💎</div>
                <h2 className="text-4xl font-outfit font-extrabold mb-4 tracking-tight">Mentor Mode</h2>
                <p className="text-white/40 max-w-sm mb-12 text-lg leading-relaxed font-light">
                  Experience personalized, world-class learning with the OMNIVA Intelligence layer. Exclusive for PRO members.
                </p>
                <AnimatedButton onClick={() => setShowUpgradeModal(true)} className="px-10 py-5 text-sm uppercase tracking-[0.2em]">Upgrade Membership</AnimatedButton>
              </div>
            ) : null}
          </div>
        </div>
      </main>

      {showAuthModal && <AuthModal onComplete={handleAuthComplete} />}
      {showUpgradeModal && <UpgradeModal onClose={() => setShowUpgradeModal(false)} onUpgrade={() => setUserState(UserState.PREMIUM)} />}
    </div>
  );
};

export default App;