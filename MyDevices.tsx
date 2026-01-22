
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Cpu, Zap, ArrowRight, ArrowLeft,
  CheckCircle2, Timer, Loader2,
  PlayCircle, Layers, Activity, PlusCircle
} from 'lucide-react';
import { useUser } from '../UserContext';
import { useLanguage } from '../LanguageContext';
import { UserPackage, DeviceStatus } from '../types';

const DeviceCard: React.FC<{ pkg: UserPackage }> = ({ pkg }) => {
  const navigate = useNavigate();
  const { activateCycle } = useUser();
  const { isRtl } = useLanguage();
  const [timeLeft, setTimeLeft] = useState("");
  const [progress, setProgress] = useState(0);
  const [showActivateModal, setShowActivateModal] = useState(false);
  const [activating, setActivating] = useState(false);

  useEffect(() => {
    if (pkg.status !== DeviceStatus.RUNNING || !pkg.expiryDate || !pkg.lastActivationDate) return;
    const interval = setInterval(() => {
      const now = Date.now();
      const total = pkg.expiryDate! - pkg.lastActivationDate!;
      const remaining = pkg.expiryDate! - now;
      if (remaining <= 0) {
        setTimeLeft(isRtl ? "مكتمل" : "Completed");
        setProgress(100);
        clearInterval(interval);
      } else {
        const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
        const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft(`${days}d ${hours}h ${mins}m`);
        setProgress(((total - remaining) / total) * 100);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [pkg, isRtl]);

  const handleStart = async (days: number, rate: number) => {
    setActivating(true);
    await new Promise(r => setTimeout(r, 2000));
    activateCycle(pkg.instanceId, days, rate);
    setActivating(false);
    setShowActivateModal(false);
  };

  return (
    <div 
      className={`glass rounded-3xl overflow-hidden border transition-all ${pkg.status === DeviceStatus.RUNNING ? 'border-blue-500/40 bg-blue-500/5' : 'border-white/5'}`}
      onClick={() => pkg.status === DeviceStatus.IDLE && setShowActivateModal(true)}
    >
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
             <div className={`p-3 rounded-2xl ${pkg.status === DeviceStatus.RUNNING ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-slate-800 text-slate-500'}`}>
                <Cpu size={24} />
             </div>
             <div>
                <h3 className="font-black text-white text-sm">{pkg.name}</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{pkg.instanceId}</p>
             </div>
          </div>
          {pkg.status === DeviceStatus.RUNNING && (
            <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full text-[9px] font-black border border-emerald-500/20">
              <Activity size={10} className="animate-bounce" /> ONLINE
            </div>
          )}
        </div>

        {pkg.status === DeviceStatus.RUNNING ? (
          <div className="space-y-4 animate-in fade-in">
             <div className="space-y-2">
                <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase">
                   <span>نسبة التعدين الحالية</span>
                   <span>{progress.toFixed(1)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-white/5 shadow-inner">
                   <div className="h-full bg-blue-600 transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="flex justify-center text-[10px] text-blue-400 font-black pt-1">
                   {timeLeft} متبقية على نهاية الدورة
                </div>
             </div>
          </div>
        ) : (
          <div className="py-10 flex flex-col items-center justify-center text-center space-y-4 border-2 border-dashed border-slate-800 rounded-2xl cursor-pointer hover:border-blue-500 transition-all group">
             <PlayCircle size={40} className="text-slate-700 group-hover:text-blue-500 transition-colors" />
             <div>
                <p className="text-xs text-white font-black">الجهاز جاهز للعمل</p>
                <p className="text-[10px] text-slate-500 font-bold">اضغط لتفعيل دورة التعدين</p>
             </div>
          </div>
        )}
      </div>

      {showActivateModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl animate-in fade-in" onClick={(e) => e.stopPropagation()}>
          <div className="glass w-full max-w-sm rounded-[2.5rem] p-8 space-y-6 text-center shadow-2xl animate-in zoom-in-95">
             <div className="w-20 h-20 bg-blue-600/10 rounded-3xl flex items-center justify-center mx-auto text-blue-500 mb-2 border border-blue-500/20">
                <Zap size={40} fill="currentColor" />
             </div>
             <h4 className="text-xl font-black text-white">تفعيل دورة التعدين</h4>
             <p className="text-sm text-slate-400 font-bold leading-relaxed">اختر مدة الدورة لبدء جني الأرباح. يتم توزيع الأرباح لحظياً في محفظتك.</p>
             <div className="grid gap-3">
                <button onClick={() => handleStart(3, 2.0)} className="w-full p-5 bg-slate-900 border border-white/5 rounded-2xl flex justify-between items-center hover:border-blue-500 transition-all active:scale-95 text-right">
                   <div><p className="font-black text-white text-sm">دورة 3 أيام</p><p className="text-[10px] text-emerald-400 font-black">2.0% ربح يومي</p></div>
                   <div className="p-2 bg-blue-600/10 text-blue-500 rounded-lg"><PlusCircle size={16} /></div>
                </button>
                <button onClick={() => handleStart(7, 2.5)} className="w-full p-5 bg-slate-900 border border-white/5 rounded-2xl flex justify-between items-center hover:border-blue-500 transition-all active:scale-95 text-right">
                   <div><p className="font-black text-white text-sm">دورة 7 أيام</p><p className="text-[10px] text-emerald-400 font-black">2.5% ربح يومي</p></div>
                   <div className="p-2 bg-blue-600/10 text-blue-500 rounded-lg"><PlusCircle size={16} /></div>
                </button>
                <button onClick={() => setShowActivateModal(false)} className="text-[10px] text-slate-500 font-black uppercase tracking-widest pt-4">إلغاء</button>
             </div>
             {activating && (
               <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center rounded-[2.5rem] z-20">
                  <Loader2 className="animate-spin text-blue-500 mb-2" size={32} />
                  <p className="text-[10px] font-black text-white tracking-widest uppercase">Initializing ASIC...</p>
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

const MyDevices = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { isRtl } = useLanguage();

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-cairo pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-3 glass rounded-2xl text-slate-400 hover:text-white transition-all">
            {isRtl ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
          </button>
          <div>
            <h1 className="text-3xl font-black text-white mb-1">أجهزتي</h1>
            <p className="text-slate-400 font-bold">إدارة المعدات المملوكة ومراقبة أداء التعدين.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 glass px-6 py-3 rounded-2xl border border-white/5">
           <Layers className="text-blue-500" size={20} />
           <span className="text-sm font-black text-white">{user.activePackages.length} أجهزة نشطة</span>
        </div>
      </header>

      {user.activePackages.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {user.activePackages.map((pkg) => <DeviceCard key={pkg.instanceId} pkg={pkg} />)}
        </div>
      ) : (
        <div className="glass p-20 rounded-[3rem] text-center border-dashed border-2 border-slate-800 opacity-50 flex flex-col items-center justify-center space-y-6">
           <Cpu size={64} className="text-slate-700" />
           <div className="space-y-2">
             <h3 className="text-2xl font-black text-white">لا تملك أي أجهزة حالياً</h3>
             <p className="text-slate-500 font-bold text-sm">توجه إلى المتجر لامتلاك أول جهاز تعدين خاص بك.</p>
           </div>
           <button onClick={() => navigate('/market')} className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black shadow-xl">الذهاب للمتجر</button>
        </div>
      )}
    </div>
  );
};

export default MyDevices;
