import { useState } from 'react';
import { Globe, Bot, Lock, Palette, RefreshCw, Save } from 'lucide-react';

const AdminSettingsTab = ({ settings, onUpdateSetting, onSaveSettings, settingsSaving }) => {
  const [activeSettingsSection, setActiveSettingsSection] = useState('general');

  return (
    <div className="max-w-5xl mx-auto space-y-8 md:space-y-12 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl md:text-3xl font-display font-bold text-text">System Settings</h3>
          <p className="text-text3 mt-1 text-sm md:text-base">Configure platform behavior, AI parameters and security</p>
        </div>
        <button onClick={onSaveSettings} disabled={settingsSaving} className="self-start sm:self-auto flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20 disabled:opacity-60 text-sm md:text-base">
          <Save className="w-4 h-4 md:w-5 md:h-5" /> {settingsSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-12">
        <div className="space-y-2">
          {['general', 'ai', 'security', 'appearance', 'gamification'].map(section => (
            <button key={section} onClick={() => { setActiveSettingsSection(section); document.getElementById(`settings-${section}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-left ${
                activeSettingsSection === section ? 'bg-bg2 border border-border text-purple-600 font-bold shadow-sm' : 'text-text2 hover:bg-bg2'
              }`}>
              {section === 'general' && <Globe className="w-5 h-5" />}
              {section === 'ai' && <Bot className="w-5 h-5" />}
              {section === 'security' && <Lock className="w-5 h-5" />}
              {section === 'appearance' && <Palette className="w-5 h-5" />}
              {section === 'gamification' && <RefreshCw className="w-5 h-5" />}
              {section === 'general' && 'General Configuration'}
              {section === 'ai' && 'AI Neural Engine'}
              {section === 'security' && 'Security & Access'}
              {section === 'appearance' && 'Visual Branding'}
              {section === 'gamification' && 'Gamification'}
            </button>
          ))}
        </div>

        <div className="md:col-span-2 space-y-10">
          <section id="settings-general" className="space-y-6">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <Globe className="w-5 h-5 text-purple-600" />
              <h4 className="text-xl font-display font-bold text-text">General Configuration</h4>
            </div>
            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-text2">Platform Name</label>
                <input type="text" value={settings.general?.platform_name || ''} onChange={e => onUpdateSetting('general', 'platform_name', e.target.value)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-text2">Support Contact Email</label>
                <input type="email" value={settings.general?.support_email || ''} onChange={e => onUpdateSetting('general', 'support_email', e.target.value)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
              </div>
              <div className="flex items-center justify-between p-4 bg-purple-500/5 border border-purple-500/10 rounded-2xl">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-text">Maintenance Mode</p>
                  <p className="text-xs text-text3">Disable public access for scheduled updates</p>
                </div>
                <div onClick={() => onUpdateSetting('general', 'maintenance_mode', !settings.general?.maintenance_mode)} className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${settings.general?.maintenance_mode ? 'bg-purple-600' : 'bg-border'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.general?.maintenance_mode ? 'left-7' : 'left-1'}`} />
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-purple-500/5 border border-purple-500/10 rounded-2xl">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-text">Open Registration</p>
                  <p className="text-xs text-text3">Allow new users to sign up</p>
                </div>
                <div onClick={() => onUpdateSetting('general', 'registration_open', !settings.general?.registration_open)} className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${settings.general?.registration_open ? 'bg-green-600' : 'bg-border'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.general?.registration_open ? 'left-7' : 'left-1'}`} />
                </div>
              </div>
            </div>
          </section>

          <section id="settings-ai" className="space-y-6">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <Bot className="w-5 h-5 text-blue-600" />
              <h4 className="text-xl font-display font-bold text-text">AI Neural Engine</h4>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-text2">Default Provider</label>
                <select value={settings.ai?.provider || 'qwen'} onChange={e => onUpdateSetting('ai', 'provider', e.target.value)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all appearance-none">
                  <option value="qwen">Qwen (DashScope)</option>
                  <option value="groq">Groq</option>
                  <option value="openrouter">OpenRouter</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-text2">Default LLM Model</label>
                <select value={settings.ai?.model || 'qwen-plus'} onChange={e => onUpdateSetting('ai', 'model', e.target.value)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all appearance-none">
                  {settings.ai?.provider === 'qwen' ? (
                    <>
                      <option value="qwen-plus">Qwen Plus</option>
                      <option value="qwen-turbo">Qwen Turbo</option>
                      <option value="qwen-max">Qwen Max</option>
                    </>
                  ) : settings.ai?.provider === 'openrouter' ? (
                    <>
                      <option value="openrouter/free">OpenRouter Free</option>
                      <option value="anthropic/claude-3.5-haiku">Claude 3.5 Haiku</option>
                      <option value="anthropic/claude-3.5-sonnet">Claude 3.5 Sonnet</option>
                      <option value="google/gemini-2.0-flash-001">Gemini 2.0 Flash</option>
                      <option value="mistralai/mistral-7b-instruct">Mistral 7B</option>
                    </>
                  ) : (
                    <>
                      <option value="llama-3.3-70b-versatile">Llama 3.3 70B (Groq)</option>
                      <option value="llama-3.1-8b-instant">Llama 3.1 8B (Groq)</option>
                      <option value="mixtral-8x7b-32768">Mixtral 8x7B (Groq)</option>
                      <option value="gemma2-9b-it">Gemma 2 9B (Groq)</option>
                    </>
                  )}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-text2">Max Tokens</label>
                <input type="number" value={settings.ai?.max_tokens || 4096} onChange={e => onUpdateSetting('ai', 'max_tokens', parseInt(e.target.value) || 4096)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-text2">Creativity (Temperature)</label>
                  <span className="text-xs font-mono font-bold text-blue-600 bg-blue-500/10 px-2 py-1 rounded-lg">{settings.ai?.temperature || 0.7}</span>
                </div>
                <input type="range" min="0" max="2" step="0.1" value={settings.ai?.temperature || 0.7} onChange={e => onUpdateSetting('ai', 'temperature', parseFloat(e.target.value))} className="w-full accent-blue-600" />
                <div className="flex justify-between text-[10px] text-text3 font-bold uppercase tracking-wider">
                  <span>Focused (0)</span>
                  <span>Balanced (1)</span>
                  <span>Creative (2)</span>
                </div>
              </div>
            </div>
          </section>

          <section id="settings-security" className="space-y-6">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <Lock className="w-5 h-5 text-red-600" />
              <h4 className="text-xl font-display font-bold text-text">Security & Access</h4>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-text2">Blocked Email Domains (one per line)</label>
                <textarea rows={4} value={(settings.security?.blocked_email_domains || []).join('\n')} onChange={e => onUpdateSetting('security', 'blocked_email_domains', e.target.value.split('\n').filter(d => d.trim()))} placeholder="spam.com&#10;tempmail.com" className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all resize-none" />
              </div>
            </div>
          </section>

          <section id="settings-gamification" className="space-y-6">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <RefreshCw className="w-5 h-5 text-orange-600" />
              <h4 className="text-xl font-display font-bold text-text">Gamification</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-text2">XP Per Page Read</label>
                <input type="number" value={settings.gamification?.xp_per_page || 5} onChange={e => onUpdateSetting('gamification', 'xp_per_page', parseInt(e.target.value) || 5)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-text2">Daily XP Cap</label>
                <input type="number" value={settings.gamification?.daily_xp_cap || 500} onChange={e => onUpdateSetting('gamification', 'daily_xp_cap', parseInt(e.target.value) || 500)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-text2">Streak Bonus (3-6 days, x.xx)</label>
                <input type="number" step="0.1" value={settings.gamification?.streak_bonus_3day || 1.2} onChange={e => onUpdateSetting('gamification', 'streak_bonus_3day', parseFloat(e.target.value) || 1.2)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-text2">Streak Bonus (7+ days, x.xx)</label>
                <input type="number" step="0.1" value={settings.gamification?.streak_bonus_7day || 1.5} onChange={e => onUpdateSetting('gamification', 'streak_bonus_7day', parseFloat(e.target.value) || 1.5)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-bold text-text2">Quiz XP Reward Tiers (comma-separated, attempt 1,2,3,4+)</label>
                <input type="text" value={(settings.gamification?.quiz_xp_tiers || [25,15,10,5]).join(',')} onChange={e => onUpdateSetting('gamification', 'quiz_xp_tiers', e.target.value.split(',').map(n => parseInt(n.trim()) || 0))} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
              </div>
            </div>
          </section>

          <section id="settings-appearance" className="space-y-6">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <Palette className="w-5 h-5 text-pink-600" />
              <h4 className="text-xl font-display font-bold text-text">Visual Branding</h4>
            </div>
            <div className="bg-bg2/50 border border-border/50 rounded-2xl p-8 text-center space-y-3">
              <Palette className="w-8 h-8 text-text3 mx-auto" />
              <p className="text-text2 font-medium">This feature will be available in future updates</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminSettingsTab;
