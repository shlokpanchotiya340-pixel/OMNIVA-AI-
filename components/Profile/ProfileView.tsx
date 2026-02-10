
import React, { useState } from 'react';
import { UserProfile } from '../../types';
import AnimatedButton from '../UI/AnimatedButton';

interface ProfileViewProps {
  profile: UserProfile;
  onSave: (updatedProfile: UserProfile) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ profile, onSave }) => {
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto pt-12 px-6 h-full animate-fade-in-scale">
      <div className="text-center mb-10">
        <div className="w-20 h-20 mx-auto mb-6 premium-gradient rounded-[2rem] flex items-center justify-center text-3xl shadow-2xl shadow-purple-500/20">
          👤
        </div>
        <h2 className="text-3xl font-outfit font-bold">Personalize OMNIVA</h2>
        <p className="text-white/40 mt-2">Tailor your super-agent's behavior and identity.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass p-8 md:p-10 rounded-[3rem] border-white/10 space-y-8 relative overflow-hidden">
        {isSaved && (
          <div className="absolute top-0 left-0 right-0 bg-green-500/20 text-green-400 py-2 text-center text-xs font-bold uppercase tracking-widest animate-slide-up">
            Preferences Synchronized Successfully
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">Agent's Name for You</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all font-medium"
              placeholder="e.g. Alex"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">Preferred Language</label>
            <select 
              value={formData.language}
              onChange={(e) => setFormData({ ...formData, language: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all font-medium appearance-none"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
              <option value="German">German</option>
              <option value="Japanese">Japanese</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">Response Tone</label>
          <div className="grid grid-cols-3 gap-3">
            {(['friendly', 'professional', 'technical'] as const).map((tone) => (
              <button
                key={tone}
                type="button"
                onClick={() => setFormData({ ...formData, preferences: { ...formData.preferences, tone } })}
                className={`py-4 rounded-2xl text-xs font-bold uppercase tracking-widest border transition-all ${
                  formData.preferences.tone === tone 
                    ? 'premium-gradient border-transparent text-white shadow-lg' 
                    : 'bg-white/5 border-white/10 text-white/40 hover:border-white/20'
                }`}
              >
                {tone}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4">
          <AnimatedButton type="submit" className="w-full py-4 text-sm tracking-widest uppercase">
            Save Intelligence Profile
          </AnimatedButton>
        </div>
      </form>

      <div className="mt-8 p-6 glass border-white/10 rounded-3xl flex items-center gap-4">
        <div className="text-2xl">🧠</div>
        <p className="text-xs text-white/40 leading-relaxed">
          These settings directly influence OMNIVA's neural response patterns. Changes are applied instantly to all modules.
        </p>
      </div>
    </div>
  );
};

export default ProfileView;
