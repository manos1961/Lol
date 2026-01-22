
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, ArrowDownCircle, ArrowUpCircle, Clock, Copy, ExternalLink, 
  Loader2, CheckCircle2, Wallet, Coins, ShieldAlert, Zap, ToggleLeft as ToggleOff, 
  ToggleRight as ToggleOn, Scale, AlertTriangle, User as UserIcon, TrendingUp
} from 'lucide-react';
import StatCard from '../components/StatCard';
import { useUser } from '../UserContext';
import { TransactionType, TransactionStatus } from '../types';
import { WITHDRAWAL_FEE_PERCENT } from '../constants';

const Admin = () => {
  const navigate = useNavigate();
  const { user, approveTransaction, rejectTransaction, toggleRole, autoPilotMode, toggleAutoPilot } = useUser();
  const [processingId, setProcessingId] = useState<string | null>(null);
  
  const pendingDeposits = user.transactions.filter(t => t.type === TransactionType.DEPOSIT && t.status === TransactionStatus.PENDING);
  const pendingWithdrawals = user.transactions.filter(t => t.type === TransactionType.WITHDRAWAL && t.status === TransactionStatus.PENDING);

  const totalIn = user.transactions.filter(t => t.type === TransactionType.DEPOSIT && t.status === TransactionStatus.COMPLETED).reduce((a, b) => a + b.amount, 0);
  const totalOut = user.transactions.filter(t => t.type === TransactionType.WITHDRAWAL && t.status === TransactionStatus.COMPLETED).reduce((a, b) => a + b.amount, 0);
  
  // تقدير رسوم السحب المحصلة
  const feesCollected = totalOut * (WITHDRAWAL_FEE_PERCENT / 100);

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleApprove = async (txId: string) => {
    setProcessingId(txId);
    await new Promise(r => setTimeout(r, 1500));
    approveTransaction(txId);
    setProcessingId(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-cairo pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-white mb-1 flex items-center gap-3">
            <ShieldCheck className="text-blue-500" />
            غرفة التحكم المالية
          </h1>
          <p className="text-slate-400 font-bold">إدارة السيولة، تأكيد الإيداعات، وإرسال السحوبات يدوياً.</p>
        </div>
        
        <div className="flex flex-wrap gap-4">
          <button onClick={toggleAutoPilot} className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black transition-all border ${autoPilotMode ? 'bg-emerald-600/10 text-emerald-500 border-emerald-500/20' : 'bg-slate-800 text-slate-500 border-white/5'}`}>
            <Zap size={20} className={autoPilotMode ? 'animate-pulse' : ''} />
            الطيار الآلي: {autoPilotMode ? 'نشط' : 'يدوي'}
            {autoPilotMode ? <ToggleOn size={24} /> : <ToggleOff size={24} />}
          </button>
          <button onClick={() => { toggleRole(); navigate('/dashboard'); }} className="flex items-center gap-2 bg-rose-600/10 text-rose-500 border border-rose-500/20 px-6 py-3 rounded-2xl font-black">
            <ShieldAlert size={20} /> الخروج من وضع الإدارة
          </button>
        </div>
      </header>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="إجمالي الإيداعات" value={`$${totalIn.toLocaleString()}`} icon={ArrowDownCircle} color="bg-emerald-500" />
        <StatCard label="إجمالي السحوبات" value={`$${totalOut.toLocaleString()}`} icon={ArrowUpCircle} color="bg-rose-500" />
        <StatCard label="صافي السيولة" value={`$${(totalIn - totalOut).toLocaleString()}`} icon={Scale} color="bg-blue-500" />
        <StatCard label="أرباح الرسوم (3%)" value={`$${feesCollected.toFixed(2)}`} icon={TrendingUp} color="bg-amber-500" />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* طلبات الإيداع */}
        <div className="glass rounded-[2.5rem] border border-white/5 overflow-hidden">
          <div className="p-6 bg-emerald-500/10 border-b border-emerald-500/20 flex justify-between items-center">
            <h3 className="font-black text-white">تأكيد استلام أموال</h3>
            <span className="bg-emerald-500 text-white px-3 py-1 rounded-full text-[10px] font-black">{pendingDeposits.length} عملية</span>
          </div>
          <div className="divide-y divide-white/5 max-h-[500px] overflow-y-auto custom-scrollbar">
            {pendingDeposits.map(tx => (
              <div key={tx.id} className="p-6 space-y-4 hover:bg-white/[0.01]">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-black text-white font-mono">${tx.amount}</span>
                  <span className="text-[10px] text-slate-500">{new Date(tx.date).toLocaleTimeString()}</span>
                </div>
                <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 flex items-center justify-between">
                   <p className="text-[10px] text-blue-400 font-mono truncate mr-2">{tx.txHash}</p>
                   <div className="flex gap-2">
                      <button onClick={() => copy(tx.txHash || '')} className="p-2 text-slate-400"><Copy size={14}/></button>
                      <button onClick={() => window.open(`https://tronscan.org/#/transaction/${tx.txHash}`, '_blank')} className="p-2 text-blue-500"><ExternalLink size={14}/></button>
                   </div>
                </div>
                <button onClick={() => handleApprove(tx.id)} className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black shadow-lg">أكدت الاستلام في Binance</button>
              </div>
            ))}
            {pendingDeposits.length === 0 && <div className="p-20 text-center text-slate-600 font-bold">لا توجد إيداعات معلقة</div>}
          </div>
        </div>

        {/* طلبات السحب */}
        <div className="glass rounded-[2.5rem] border border-white/5 overflow-hidden">
          <div className="p-6 bg-rose-500/10 border-b border-rose-500/20 flex justify-between items-center">
            <h3 className="font-black text-white">إرسال سحوبات يدوية</h3>
            <span className="bg-rose-500 text-white px-3 py-1 rounded-full text-[10px] font-black">{pendingWithdrawals.length} عملية</span>
          </div>
          <div className="divide-y divide-white/5 max-h-[500px] overflow-y-auto custom-scrollbar">
            {pendingWithdrawals.map(tx => {
              const netToPay = tx.amount * (1 - WITHDRAWAL_FEE_PERCENT / 100);
              const profitability = user.totalDeposits - user.totalEarnings;
              return (
                <div key={tx.id} className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                       <div className="flex items-center gap-2">
                          <span className="text-xl font-black text-rose-500 font-mono">${tx.amount}</span>
                          <span className="text-[10px] text-slate-500 font-bold">({WITHDRAWAL_FEE_PERCENT}% رسوم)</span>
                       </div>
                       <div className="bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-lg text-[10px] font-black mt-2 inline-block">
                          صافي المطلوب إرساله: ${netToPay.toFixed(2)}
                       </div>
                    </div>
                    <div className="text-right">
                       <p className="text-[9px] text-slate-500 font-bold uppercase">حالة العميل المادية:</p>
                       <p className={`text-xs font-black ${profitability > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {profitability > 0 ? `رابح منك $${profitability.toFixed(0)}` : `خسران منك $${Math.abs(profitability).toFixed(0)}`}
                       </p>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 space-y-2">
                    <div className="flex justify-between items-center">
                       <span className="text-[9px] text-slate-500 font-black">عنوان المحفظة (USDT TRC20):</span>
                       <button onClick={() => copy(tx.address || '')} className="text-[10px] text-blue-500 font-black">نسخ العنوان</button>
                    </div>
                    <p className="text-[10px] text-white font-mono break-all">{tx.address}</p>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => handleApprove(tx.id)} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg">أكدت الإرسال من Binance</button>
                    <button onClick={() => rejectTransaction(tx.id)} className="px-6 py-4 bg-rose-600/10 text-rose-500 rounded-2xl font-bold">رفض</button>
                  </div>
                </div>
              );
            })}
            {pendingWithdrawals.length === 0 && <div className="p-20 text-center text-slate-600 font-bold">لا توجد طلبات سحب</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
