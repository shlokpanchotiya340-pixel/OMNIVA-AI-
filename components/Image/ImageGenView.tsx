
import React, { useState } from 'react';
import { UserState } from '../../types';
import { generateImage, editImage } from '../../services/geminiService';
import AnimatedButton from '../UI/AnimatedButton';

interface ImageGenViewProps {
  userState: UserState;
  onAuthRequired: () => void;
}

const ImageGenView: React.FC<ImageGenViewProps> = ({ userState, onAuthRequired }) => {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mode, setMode] = useState<'generate' | 'edit'>('generate');
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [quality, setQuality] = useState<'1K' | '4K'>('1K');

  const isPremium = userState === UserState.PREMIUM;

  const handleAction = async () => {
    if (!prompt.trim() || isGenerating) return;
    
    if (userState === UserState.GUEST) {
      onAuthRequired();
      return;
    }

    setIsGenerating(true);
    try {
      let imageUrl;
      if (mode === 'generate') {
        imageUrl = await generateImage(prompt, "1:1", quality, isPremium);
      } else if (mode === 'edit' && baseImage) {
        imageUrl = await editImage(baseImage, prompt);
      }
      setResult(imageUrl || null);
    } catch (error: any) {
      console.error(error);
      // Fix: Reset API key selection state if requested entity was not found
      if (error?.message?.includes("Requested entity was not found.") && window.aistudio) {
        await window.aistudio.openSelectKey();
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setBaseImage(ev.target?.result as string);
        setMode('edit');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pt-8 px-4 h-full flex flex-col pb-32">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-outfit font-bold">Image Studio</h2>
          <p className="text-white/40">Create or transform visuals with AI precision.</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex gap-2 glass p-1 rounded-2xl border-white/10">
            <button 
              onClick={() => setMode('generate')}
              className={`px-4 py-2 rounded-xl text-sm transition-all ${mode === 'generate' ? 'premium-gradient text-white' : 'text-white/40 hover:text-white'}`}
            >
              Generate
            </button>
            <button 
              onClick={() => setMode('edit')}
              className={`px-4 py-2 rounded-xl text-sm transition-all ${mode === 'edit' ? 'premium-gradient text-white' : 'text-white/40 hover:text-white'}`}
            >
              Edit
            </button>
          </div>
          {isPremium && mode === 'generate' && (
             <div className="flex gap-2 glass p-1 rounded-2xl border-white/10">
               <button 
                onClick={() => setQuality('1K')}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest uppercase transition-all ${quality === '1K' ? 'bg-white/20 text-white' : 'text-white/40'}`}
               >1K Standard</button>
               <button 
                onClick={() => setQuality('4K')}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest uppercase transition-all ${quality === '4K' ? 'premium-gradient text-white' : 'text-white/40'}`}
               >4K Ultra Pro</button>
             </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          {mode === 'edit' && (
            <div className="glass rounded-3xl p-6 border-white/10 text-center">
              {baseImage ? (
                <div className="relative group">
                  <img src={baseImage} className="w-full h-48 object-cover rounded-xl border border-white/10" alt="Base" />
                  <button 
                    onClick={() => setBaseImage(null)}
                    className="absolute top-2 right-2 p-2 bg-black/50 backdrop-blur rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full glass border-white/20 flex items-center justify-center mb-4 text-2xl">📸</div>
                  <p className="text-white/60 mb-4">Upload a photo to edit</p>
                  <label className="cursor-pointer premium-gradient px-6 py-2 rounded-full font-semibold">
                    Choose Photo
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </label>
                </div>
              )}
            </div>
          )}

          <div className="glass rounded-3xl p-6 border-white/10 relative">
            {isPremium && <div className="absolute -top-3 left-6 premium-gradient px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest">Unlimited Pro Power</div>}
            <h3 className="font-semibold mb-4 text-white/80">
              {mode === 'generate' ? 'Describe your masterpiece' : 'What should I change?'}
            </h3>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mode === 'generate' ? "A cyberpunk cat in a floating neon forest, 8k resolution..." : "Remove the background and add a rainy city street..."}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 focus:outline-none focus:border-purple-500 transition-colors h-40 resize-none mb-6"
            />
            <AnimatedButton 
              onClick={handleAction} 
              disabled={isGenerating || (mode === 'edit' && !baseImage) || !prompt.trim()}
              className="w-full"
            >
              {isGenerating ? 'Processing magic...' : mode === 'generate' ? (quality === '4K' ? 'Create 4K Ultra Visual' : 'Create Visual') : 'Apply Changes'}
            </AnimatedButton>
          </div>
        </div>

        <div className="glass rounded-[2.5rem] border-white/10 overflow-hidden relative min-h-[400px] flex items-center justify-center bg-black/40">
          {result ? (
            <div className="animate-fade-in-scale w-full h-full flex flex-col">
              <img src={result} className="w-full h-full object-contain" alt="Result" />
              <div className="absolute bottom-6 left-6 right-6 flex gap-3">
                <AnimatedButton variant="secondary" className="flex-1" onClick={() => {
                  const link = document.createElement('a');
                  link.href = result;
                  link.download = `omniva-ai-${Date.now()}.png`;
                  link.click();
                }}>Download</AnimatedButton>
                <AnimatedButton variant="outline" className="flex-1" onClick={() => setResult(null)}>New</AnimatedButton>
              </div>
            </div>
          ) : isGenerating ? (
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-t-purple-500 border-white/10 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-white/40 font-medium">OMNIVA is painting...</p>
              {quality === '4K' && <p className="text-[10px] text-purple-400 mt-2 uppercase tracking-widest">Processing Pro 4K resolution</p>}
            </div>
          ) : (
            <div className="text-center p-8">
              <div className="text-6xl mb-6 opacity-20">🎨</div>
              <p className="text-white/20 font-medium">Your creation will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageGenView;
