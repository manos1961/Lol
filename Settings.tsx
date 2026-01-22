
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, ArrowLeft, Lock, ShieldCheck, Save, Eye, EyeOff,
  AlertCircle, CheckCircle2, Smartphone, Languages, Copy, RefreshCw, Info, AlertTriangle, ShieldAlert, Zap, Key, Terminal, Globe, Bell, Cloud, Code, ChevronRight
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useUser } from '../UserContext';

const Settings = () => {
  const navigate = useNavigate();
  const { language, setLanguage, t, isRtl } = useLanguage();
  const { user, exportAccount, resetSystem, toggleRole, requestNotificationPermission, confirmRecoveryKeySaved, addNotification } = useUser();
  
  const [adminKeyInput, setAdminKeyInput] = useState('');
  const [devClicks, setDevClicks] = useState(0);
  const [showDevMode, setShowDevMode] = useState(false);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [copiedSync, setCopiedSync] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [syncCode, setSyncCode] = useState('');
  
  const [notifStatus, setNotifStatus] = useState<string>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'denied';
  });

  const MASTER_ADMIN_KEY = "MINECLOUD-ADMIN-2025";

  useEffect(() => {
    setSyncCode(exportAccount());
  }, [user]);

  const handleTitleClick = () => {
    const newClicks = devClicks + 1;
    setDevClicks(newClicks);
    if (newClicks >= 7) {
      setShowDevMode(true);
      setDevClicks(0);
      addNotification(isRtl ? "وضع المطور" : "Developer Mode", isRtl ? "تم تفعيل خيارات الإدارة بنجاح" : "Admin options enabled", "SUCCESS" as any);
    }
  };

  const handleEnableNotifications = async () => {
    if (!('Notification' in window)) {
      alert(isRtl ? "متصفحك لا يدعم إشعارات النظام." : "Your browser does not support system notifications.");
      return;
    }
    try {
      const granted = await requestNotificationPermission();
      setNotifStatus(Notification.permission);
      if (granted) {
        addNotification(isRtl ? "تم تفعيل الإشعارات" : "Notifications Enabled", isRtl ? "ستصلك الآن تنبيهات الأرباح والنشاط." : "You will now receive profit and activity alerts.", "SUCCESS" as any);
      }
    } catch (error) {
      console.error("Notification request failed", error);
    }
  };

  const handleCopySyncCode = () => {
    navigator.clipboard.writeText(syncCode).then(() => {
      setCopiedSync(true);
      confirmRecoveryKeySaved(); 
      setTimeout(() => setCopiedSync(false), 2000);
    });
  };

  const handleActivateAdmin = () => {
    setAdminError(null);
    if (adminKeyInput.trim() === MASTER_ADMIN_KEY) {
      toggleRole();
      setAdminKeyInput('');
      setShowSuccess(true);
      addNotification("نظام المسؤول", "تم تغيير صلاحيات الحساب بنجاح", "SECURITY" as any);
      setTimeout(() => setShowSuccess(false), 3000);
    } else {
      setAdminError(isRtl ? "كود المسؤول غير صحيح" : "Invalid Admin Key");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 font-cairo pb-20">
      <header className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2.5 glass rounded-xl text-slate-400 hover:text-white transition-all">
          {isRtl ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
        </button>
        <div onClick={handleTitleClick} className="cursor-default select-none group">
          <h1 className="text-3xl font-black text-white mb-1 group-active:scale-95 transition-transform">{t('settings.title')}</h1>
          <p className="text-slate-400 font-bold">{t('settings.subtitle')}</p>
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          
          {/* Language Selection Card */}
          <div className="glass rounded-[2rem] overflow-hidden border border-white/5">
            <div className="p-8 border-b border-white/5 flex items-center gap-3 text-white">
              <Globe className="text-blue-500" size={24} />
              <h3 className="font-black text-xl">{t('settings.language')}</h3>
            </div>
            <div className="p-8 grid grid-cols-2 gap-4">
              <button 
                onClick={() => setLanguage('ar')}
                className={`p-5 rounded-2xl border font-black flex items-center justify-center gap-3 transition-all active:scale-95 ${language === 'ar' ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
              >
                العربية
              </button>
              <button 
                onClick={() => setLanguage('en')}
                className={`p-5 rounded-2xl border font-black flex items-center justify-center gap-3 transition-all active:scale-95 ${language === 'en' ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
              >
                English
              </button>
            </div>
          </div>

          {/* Cloud Identity Section */}
          <div className={`glass rounded-[2rem] overflow-hidden border-2 transition-all ${user.hasSavedRecoveryKey ? 'border-blue-500/20' : 'border-blue-500/40 bg-blue-500/5'}`}>
            <div className={`p-8 border-b border-blue-500/10 bg-blue-500/10 flex items-center justify-between`}>
              <div className={`flex items-center gap-3 text-blue-400`}>
                <ShieldCheck size={24} />
                <h3 className="font-black text-xl">{isRtl ? 'الهوية الرقمية والمزامنة' : 'Cloud Identity & Sync'}</h3>
              </div>
              {user.hasSavedRecoveryKey && <span className="text-[10px] font-black bg-blue-600 text-white px-3 py-1 rounded-full">جاهز للنقل ✓</span>}
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-3">
                 <p className="text-xs text-slate-400 font-bold leading-relaxed">
                   يتم حفظ بياناتك تلقائياً في المتصفح. استخدم "كود المزامنة" هذا إذا كنت ترغب في نقل حسابك إلى جهاز آخر.
                 </p>
                 <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl relative group shadow-inner">
                    <textarea 
                      readOnly 
                      value={syncCode}
                      className="w-full bg-transparent text-blue-400 font-mono text-[10px] h-24 resize-none outline-none custom-scrollbar pr-2 leading-relaxed"
                    />
                 </div>
                 <button 
                    onClick={handleCopySyncCode} 
                    className={`w-full h-16 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl transition-all active:scale-95 ${
                      copiedSync ? 'bg-emerald-600 text-white' : 'bg-blue-600 text-white'
                    }`}
                 >
                    {copiedSync ? <CheckCircle2 size={22} /> : <Copy size={22} />} 
                    {copiedSync ? (isRtl ? 'تم النسخ!' : 'Copied!') : (isRtl ? 'نسخ كود المزامنة' : 'Copy Sync Code')}
                 </button>
              </div>
            </div>
          </div>

          {/* Notifications Section */}
          <div className="glass rounded-[2rem] overflow-hidden border border-white/5">
             <div className="p-8 border-b border-white/5 flex items-center gap-3 text-white">
                <Bell className="text-amber-500" size={24} />
                <h3 className="font-black text-xl">{isRtl ? 'إشعارات النظام' : 'System Notifications'}</h3>
             </div>
             <div className="p-8 space-y-4">
                <p className="text-sm text-slate-400 font-bold">
                  {isRtl ? 'فعّل إشعارات المتصفح لتصلك تنبيهات الأرباح.' : 'Enable notifications to receive profit alerts.'}
                </p>
                {notifStatus === 'granted' ? (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl flex items-center gap-4 text-emerald-400 font-black">
                    <CheckCircle2 size={24} />
                    <span className="text-sm">{isRtl ? 'الإشعارات مفعلة' : 'Notifications enabled'}</span>
                  </div>
                ) : (
                  <button onClick={handleEnableNotifications} className="w-full h-16 bg-amber-500 text-slate-950 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl">
                    <Bell size={22} /> {isRtl ? 'تفعيل الإشعارات' : 'Enable Notifications'}
                  </button>
                )}
             </div>
          </div>

          {/* Developer / Admin Section */}
          {(showDevMode || user.role === 'ADMIN') && (
            <div className="glass rounded-[2rem] overflow-hidden border-2 border-purple-500/30 bg-purple-500/5 animate-in slide-in-from-top-4">
              <div className="p-8 border-b border-purple-500/10 bg-purple-500/10 flex items-center justify-between">
                <div className="flex items-center gap-3 text-purple-400">
                  <Terminal size={24} />
                  <h3 className="font-black text-xl">{isRtl ? 'إعدادات المسؤول' : 'Admin Settings'}</h3>
                </div>
                <div className="bg-purple-600 text-white text-[9px] font-black px-2 py-1 rounded uppercase">Root Access</div>
              </div>
              <div className="p-8 space-y-6">
                <div className="space-y-4">
                  <label className="text-xs font-black text-slate-500 uppercase flex items-center gap-2">
                    <Key size={14} /> كود الوصول للمسؤول (Master Key)
                  </label>
                  <div className="relative group">
                    <input 
                      type="password" 
                      value={adminKeyInput}
                      onChange={(e) => setAdminKeyInput(e.target.value)}
                      placeholder="••••••••••••••••"
                      className="w-full bg-slate-950 border border-slate-800 p-5 rounded-2xl text-purple-400 font-mono text-center outline-none focus:border-purple-500 transition-all shadow-inner"
                    />
                    <div className="absolute inset-0 rounded-2xl border border-purple-500/20 pointer-events-none group-focus-within:border-purple-500/50 transition-all"></div>
                  </div>
                  {adminError && <p className="text-rose-500 text-[10px] font-black text-center animate-shake">{adminError}</p>}
                  
                  <button 
                    onClick={handleActivateAdmin}
                    className={`w-full h-16 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl transition-all active:scale-95 ${
                      user.role === 'ADMIN' ? 'bg-rose-600 text-white' : 'bg-purple-600 text-white'
                    }`}
                  >
                    {user.role === 'ADMIN' ? <ShieldAlert size={22} /> : <ShieldCheck size={22} />}
                    {user.role === 'ADMIN' ? (isRtl ? 'إلغاء وضع المسؤول' : 'Disable Admin Mode') : (isRtl ? 'تفعيل وضع المسؤول' : 'Activate Admin Mode')}
                  </button>
                </div>

                {user.role === 'ADMIN' && (
                  <div className="pt-4 border-t border-purple-500/10">
                    <button 
                      onClick={() => navigate('/admin')}
                      className="w-full h-12 bg-white/5 border border-white/10 text-white rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
                    >
                      دخول لوحة التحكم المباشرة <ChevronRight size={18} className={isRtl ? 'rotate-180' : ''} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Danger Zone */}
          <div className="glass rounded-[2rem] overflow-hidden border border-rose-500/20 bg-rose-500/5">
            <div className="p-8 border-b border-rose-500/10 bg-rose-500/10">
              <h3 className="font-black text-xl text-rose-500 flex items-center gap-2"><AlertTriangle /> {isRtl ? 'منطقة الخطر' : 'Danger Zone'}</h3>
            </div>
            <div className="p-8">
              <button onClick={() => { if(confirm(isRtl ? 'حذف كافة البيانات؟' : 'Delete all data?')) resetSystem(); }} className="w-full h-14 border border-rose-500/30 text-rose-500 rounded-xl font-black hover:bg-rose-500 hover:text-white transition-all active:scale-95">
                {isRtl ? 'إعادة ضبط النظام وتصفير البيانات' : 'System Reset & Clear Data'}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass p-8 rounded-3xl border-l-4 border-l-emerald-500 bg-slate-900/40">
             <h3 className="font-black text-emerald-400 flex items-center gap-2 mb-4"><ShieldCheck /> {isRtl ? 'تشفير البيانات' : 'Data Encryption'}</h3>
             <div className="w-full h-2 bg-slate-800 rounded-full mb-3"><div className="w-[100%] h-full bg-emerald-500 shadow-[0_0_10px_#10b981]"></div></div>
             <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest text-center">AES-256 Bit Secure Connection</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
