
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, Wallet, Cpu, Zap, LayoutGrid, ShieldCheck, ArrowRight, BarChart3, History, Users,
  ArrowDownCircle, ArrowUpCircle, Layers, ShoppingBag
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useUser } from '../UserContext';
import { useLanguage } from '../LanguageContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { t } = useLanguage();
  
  const activePkgs = user?.activePackages || [];
  const dailyProfit = activePkgs.reduce((acc, p) => acc + (p.dailyProfit || 0), 0);

  const chartData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => ({
      name: `Day ${i + 1}`,
      profit: (dailyProfit * (0.9 + Math.random() * 0.2)).toFixed(2)
    }));
  }, [dailyProfit]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12 font-cairo">
      {/* Header & Balance Section */}
      <div className="glass p-8 rounded-[2.5rem] border border-white/5 bg-gradient-to-br from-blue-600/10 to-transparent">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <p className="text-[10px] text-blue-400 font-black uppercase tracking-widest mb-1">الرصيد الإجمالي المتاح</p>
            <div className="flex items-baseline gap-2">
              <span className="text-blue-500 text-2xl font-black">$</span>
              <h2 className="text-5xl font-black text-white font-mono">{(user?.balance || 0).toFixed(2)}</h2>
            </div>
          </div>
          <div className="text-right">
             <span className="text-[10px] font-bold text-slate-400 block mb-1">الربح اليومي الحالي</span>
             <span className="text-emerald-400 font-black text-xl">+${dailyProfit.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Row 1: Deposit & Withdraw (Always side-by-side Rectangles) */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <button 
          onClick={() => navigate('/wallet', { state: { tab: 'deposit' } })}
          className="flex items-center gap-2 md:gap-4 p-3 md:p-5 glass rounded-2xl border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 transition-all active:scale-95 group overflow-hidden"
        >
          <div className="p-2 md:p-3 bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-500/20 group-hover:rotate-12 transition-transform shrink-0">
            <ArrowDownCircle size={20} className="md:w-6 md:h-6" />
          </div>
          <div className="text-right min-w-0">
            <span className="font-black text-white block text-xs md:text-base truncate">إيداع</span>
            <span className="hidden md:block text-[10px] text-emerald-500/70 font-bold uppercase tracking-widest">Deposit</span>
          </div>
        </button>
        <button 
          onClick={() => navigate('/wallet', { state: { tab: 'withdraw' } })}
          className="flex items-center gap-2 md:gap-4 p-3 md:p-5 glass rounded-2xl border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 transition-all active:scale-95 group overflow-hidden"
        >
          <div className="p-2 md:p-3 bg-rose-500 text-white rounded-xl shadow-lg shadow-rose-500/20 group-hover:rotate-12 transition-transform shrink-0">
            <ArrowUpCircle size={20} className="md:w-6 md:h-6" />
          </div>
          <div className="text-right min-w-0">
            <span className="font-black text-white block text-xs md:text-base truncate">سحب</span>
            <span className="hidden md:block text-[10px] text-rose-500/70 font-bold uppercase tracking-widest">Withdraw</span>
          </div>
        </button>
      </div>

      {/* Row 2: My Devices & Devices (Square Tiles) */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <button 
          onClick={() => navigate('/my-devices')}
          className="flex flex-col items-center justify-center p-6 glass rounded-[2rem] border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 transition-all active:scale-95 group"
        >
          <div className="p-4 bg-blue-600 text-white rounded-2xl mb-3 shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
            <Cpu size={24} />
          </div>
          <span className="font-black text-white text-sm">أجهزتي</span>
        </button>
        <button 
          onClick={() => navigate('/market')}
          className="flex flex-col items-center justify-center p-6 glass rounded-[2rem] border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 transition-all active:scale-95 group"
        >
          <div className="p-4 bg-amber-600 text-white rounded-2xl mb-3 shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform">
            <ShoppingBag size={24} />
          </div>
          <span className="font-black text-white text-sm">{t('common.market')}</span>
        </button>
      </div>

      {/* Row 3: History & Referrals (Square Tiles) */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <button 
          onClick={() => navigate('/transactions')}
          className="flex flex-col items-center justify-center p-6 glass rounded-[2rem] border border-white/10 bg-white/5 hover:bg-white/10 transition-all active:scale-95 group"
        >
          <div className="p-4 bg-slate-800 text-white rounded-2xl mb-3 shadow-lg shadow-black/20 group-hover:scale-110 transition-transform">
            <History size={24} />
          </div>
          <span className="font-black text-white text-sm">{t('common.transactions')}</span>
        </button>
        <button 
          onClick={() => navigate('/referrals')}
          className="flex flex-col items-center justify-center p-6 glass rounded-[2rem] border border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/10 transition-all active:scale-95 group"
        >
          <div className="p-4 bg-purple-600 text-white rounded-2xl mb-3 shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform">
            <Users size={24} />
          </div>
          <span className="font-black text-white text-sm">{t('common.referrals')}</span>
        </button>
      </div>

      {/* Analytics (Full Width) */}
      <div className="glass p-8 rounded-[2.5rem] border border-white/5 bg-slate-900/20">
         <div className="flex justify-between items-center mb-8">
            <h3 className="font-black text-white flex items-center gap-2"><BarChart3 size={20} className="text-blue-500"/> تحليل العوائد (أسبوعي)</h3>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Live Performance</span>
         </div>
         <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                  itemStyle={{ color: '#3b82f6', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="profit" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorProfit)" />
              </AreaChart>
            </ResponsiveContainer>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
