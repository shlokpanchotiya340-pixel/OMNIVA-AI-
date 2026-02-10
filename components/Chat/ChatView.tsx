import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, UserState, UserProfile, Conversation } from '../../types';
import { generateChatResponse, generateSystemPrompt } from '../../services/geminiService';
import AnimatedButton from '../UI/AnimatedButton';

interface ChatViewProps {
  userState: UserState;
  userProfile: UserProfile;
  onAuthRequired: () => void;
  isMentorMode?: boolean;
}

const STORAGE_KEY = 'omniva_conversations';

const ChatView: React.FC<ChatViewProps> = ({ userState, userProfile, onAuthRequired, isMentorMode = false }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isPremium = userState === UserState.PREMIUM;

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const revived = parsed.map((c: any) => ({
          ...c,
          messages: c.messages.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp)
          }))
        }));
        setConversations(revived);
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  useEffect(() => {
    if (conversations.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    }
  }, [conversations]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [activeConversationId, conversations, isLoading]);

  const activeConversation = conversations.find(c => c.id === activeConversationId);
  const messages = activeConversation?.messages || [];

  const startNewChat = () => {
    setActiveConversationId(null);
    setShowHistory(false);
  };

  const deleteConversation = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = conversations.filter(c => c.id !== id);
    setConversations(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    if (activeConversationId === id) {
      setActiveConversationId(null);
    }
  };

  const handleFeedback = (messageId: string, type: 'positive' | 'negative') => {
    if (!activeConversationId) return;

    setConversations(prev => prev.map(conv => {
      if (conv.id !== activeConversationId) return conv;
      return {
        ...conv,
        messages: conv.messages.map(msg => {
          if (msg.id !== messageId) return msg;
          const newFeedback = msg.feedback === type ? null : type;
          return { ...msg, feedback: newFeedback };
        })
      };
    }));
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    if (!isPremium) {
      const limit = userState === UserState.GUEST ? 5 : 50;
      const totalUserMsgs = conversations.reduce((acc, conv) => 
        acc + conv.messages.filter(m => m.role === 'user').length, 0);
      
      if (totalUserMsgs >= limit) {
        onAuthRequired();
        return;
      }
    }

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    let currentConvId = activeConversationId;
    let currentMessages = [...messages, userMsg];

    if (!currentConvId) {
      currentConvId = Date.now().toString();
      const newConv: Conversation = {
        id: currentConvId,
        title: input.slice(0, 30) + (input.length > 30 ? '...' : ''),
        messages: [userMsg],
        lastUpdated: Date.now()
      };
      setConversations(prev => [newConv, ...prev]);
      setActiveConversationId(currentConvId);
    } else {
      setConversations(prev => prev.map(c => 
        c.id === currentConvId 
          ? { ...c, messages: [...c.messages, userMsg], lastUpdated: Date.now() } 
          : c
      ));
    }

    setInput('');
    setIsLoading(true);

    try {
      const history = currentMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const systemPrompt = generateSystemPrompt(userProfile, userState, isMentorMode ? 'mentor' : 'chat');
      const { text, grounding } = await generateChatResponse(input, history, systemPrompt, isPremium, useSearch);

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: text || "Request failed.",
        timestamp: new Date(),
        grounding,
        feedback: null
      };

      setConversations(prev => prev.map(c => 
        c.id === currentConvId 
          ? { ...c, messages: [...c.messages, aiMsg], lastUpdated: Date.now() } 
          : c
      ));
    } catch (error: any) {
      console.error(error);
      if (error?.message?.includes("Requested entity was not found.") && window.aistudio) {
        await window.aistudio.openSelectKey();
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full relative overflow-hidden bg-[#070707]">
      {/* History Sidebar */}
      <div className={`absolute md:relative z-40 h-full glass border-r border-white/[0.04] transition-all duration-700 cubic-bezier(0.16, 1, 0.3, 1) flex flex-col ${
        showHistory ? 'w-80 translate-x-0' : 'w-0 -translate-x-full md:translate-x-0 md:w-0'
      }`}>
        <div className="p-8 flex items-center justify-between border-b border-white/[0.04]">
          <h3 className="font-outfit font-extrabold text-sm uppercase tracking-[0.2em] text-white/50">Journal</h3>
          <button onClick={() => setShowHistory(false)} className="md:hidden text-white/20 hover:text-white transition-colors text-xl">✕</button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          <button 
            onClick={startNewChat}
            className="w-full py-4 px-6 rounded-[1.5rem] border border-dashed border-white/10 text-white/40 hover:text-white hover:border-white/20 transition-all text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3"
          >
            <span>+</span> New Session
          </button>
          
          {conversations.map(conv => (
            <div 
              key={conv.id}
              onClick={() => { setActiveConversationId(conv.id); setShowHistory(false); }}
              className={`group relative p-5 rounded-[1.8rem] cursor-pointer transition-all duration-500 border ${
                activeConversationId === conv.id 
                  ? 'bg-white/[0.05] border-white/10 text-white shadow-xl' 
                  : 'bg-transparent border-transparent text-white/40 hover:bg-white/[0.02] hover:text-white/60'
              }`}
            >
              <div className="text-xs font-bold truncate pr-8 leading-tight">{conv.title}</div>
              <div className="text-[9px] opacity-30 mt-2 font-black uppercase tracking-widest">
                {new Date(conv.lastUpdated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </div>
              <button 
                onClick={(e) => deleteConversation(e, conv.id)}
                className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-2 hover:text-rose-400 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-black/40">
        <header className="px-8 py-5 flex items-center gap-5 border-b border-white/[0.04]">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="w-10 h-10 flex items-center justify-center hover:bg-white/5 rounded-2xl transition-all text-lg group"
          >
            <span className="group-hover:scale-110 transition-transform">📜</span>
          </button>
          <div className="flex-1">
            <h2 className="font-outfit font-extrabold text-sm tracking-widest uppercase">{activeConversation?.title || (isMentorMode ? 'AI Mentor' : 'Neural Core')}</h2>
            <div className="flex items-center gap-2 mt-1">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-[9px] text-white/20 uppercase font-black tracking-widest">
                 {activeConversationId ? `${messages.length} Units Synthesized` : 'Ready for Input'}
               </span>
            </div>
          </div>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-10 p-8 pb-40">
          {!activeConversationId && (
            <div className="h-full flex flex-col items-center justify-center text-center animate-fade-in-scale">
              <div className="w-28 h-28 mb-10 relative">
                <div className="absolute inset-0 premium-gradient rounded-[2.5rem] blur-3xl opacity-10 animate-pulse-soft"></div>
                <div className="w-full h-full glass rounded-[2.5rem] flex items-center justify-center text-5xl relative z-10 border-white/10">
                  {isMentorMode ? '🎓' : '✨'}
                </div>
              </div>
              <h2 className="text-4xl font-outfit font-extrabold mb-4 tracking-tight">
                {isMentorMode ? `Neural Mentor` : `Omniva Core`}
              </h2>
              <p className="text-white/30 max-w-sm text-base font-light leading-relaxed">
                Elite intelligence layer optimized for ${userProfile.preferences.tone} interaction. Language: ${userProfile.language}.
              </p>
              {!isPremium && (
                <div className="mt-10 glass px-6 py-2.5 rounded-full border-amber-500/10 text-amber-500/60 text-[9px] font-black uppercase tracking-[0.3em] shadow-inner">
                  Standard Intelligence Mode
                </div>
              )}
            </div>
          )}

          {messages.map((msg, index) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group animate-slide-up`} style={{ animationDelay: `${index * 0.05}s` }}>
              <div className={`max-w-[85%] rounded-[2.5rem] px-8 py-6 shadow-2xl relative transition-all duration-500 ${
                msg.role === 'user' ? 'premium-gradient text-white border border-white/10' : 'glass border-white/10'
              }`}>
                <div className="whitespace-pre-wrap leading-[1.8] text-sm md:text-base font-light tracking-wide">{msg.text}</div>
                
                {msg.grounding && msg.grounding.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-white/[0.06] flex flex-wrap gap-3">
                    {msg.grounding.map((chunk: any, i: number) => chunk.web && (
                      <a 
                        key={i}
                        href={chunk.web.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[9px] font-bold uppercase tracking-widest bg-white/[0.04] hover:bg-white/[0.1] transition-all px-4 py-2 rounded-full flex items-center gap-2 border border-white/[0.06]"
                      >
                        <span className="opacity-40">SOURCE:</span> {chunk.web.title || 'EXTERNAL'}
                      </a>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between mt-5 gap-6 border-t border-white/[0.06] pt-4">
                  <div className="flex items-center gap-2">
                    {msg.role === 'model' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleFeedback(msg.id, 'positive')}
                          className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all duration-500 ${msg.feedback === 'positive' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'hover:bg-white/5 text-white/20'}`}
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 10h4.757c1.246 0 2.254 1.008 2.254 2.254 0 .59-.234 1.15-.65 1.56l-3.32 3.32a3.18 3.18 0 01-2.25 1.066H9v-8.5l3.293-3.293a1 1 0 011.414 1.414l-1.5 1.5V10zM9 19H5a2 2 0 01-2-2v-5a2 2 0 012-2h4v9z" /></svg>
                        </button>
                        <button
                          onClick={() => handleFeedback(msg.id, 'negative')}
                          className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all duration-500 ${msg.feedback === 'negative' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'hover:bg-white/5 text-white/20'}`}
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 14H5.243c-1.246 0-2.254-1.008-2.254-2.254 0-.59.234-1.15.65-1.56l3.32-3.32a3.18 3.18 0 012.25-1.066H15v8.5l-3.293 3.293a1 1 0 01-1.414-1.414l1.5-1.5V14zM15 5h4a2 2 0 012 2v5a2 2 0 01-2 2h-4V5z" /></svg>
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="text-[9px] font-black tracking-widest opacity-20 uppercase">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="glass rounded-[1.5rem] px-6 py-4 flex items-center gap-3 border-white/10 shadow-xl">
                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-duration:0.6s]"></div>
                <div className="w-1.5 h-1.5 bg-pink-500 rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.4s]"></div>
                <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] ml-2">Neural Synthesis...</span>
              </div>
            </div>
          )}
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 bg-gradient-to-t from-[#050505] via-[#050505]/95 to-transparent z-10">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-5 ml-6">
               {isPremium && (
                 <button 
                   onClick={() => setUseSearch(!useSearch)}
                   className={`flex items-center gap-3 px-5 py-2 rounded-full text-[9px] font-black tracking-[0.2em] uppercase transition-all duration-700 border ${
                     useSearch ? 'bg-purple-500/10 border-purple-500/40 text-purple-300 shadow-lg shadow-purple-500/5' : 'bg-white/[0.03] border-white/[0.06] text-white/30'
                   }`}
                 >
                   <span className={useSearch ? 'animate-pulse' : ''}>🌐</span>
                   Web Synthesis {useSearch ? 'Online' : 'Offline'}
                 </button>
               )}
            </div>
            <div className="glass p-2.5 rounded-[2.5rem] border-white/10 shadow-2xl flex items-end gap-3 focus-within:border-purple-500/30 focus-within:ring-4 focus-within:ring-purple-500/5 transition-all duration-500">
              <textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder={`Query the Neural Core...`}
                className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-white/20 resize-none py-4 px-6 min-h-[56px] max-h-40 text-sm md:text-base font-light tracking-wide"
                rows={1}
              />
              <AnimatedButton onClick={handleSend} disabled={!input.trim() || isLoading} className="w-14 h-14 !px-0 rounded-[1.5rem] shrink-0">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
                  <path d="M22 2L11 13M22 2L15 22L11 13M11 13L2 9L22 2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </AnimatedButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatView;