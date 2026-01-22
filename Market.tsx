
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MINING_PACKAGES } from '../constants';
import { 
  Zap, ShoppingBag, Loader2, CheckCircle2, AlertCircle, RefreshCcw, ArrowRight, ArrowLeft, PlusCircle
} from 'lucide-react';
import { MiningPackage } from '../types';
import { useUser } from '../UserContext';
import { useLanguage } from '../LanguageContext';

const Market = () => {
  const navigate = useNavigate();
  const { user, purchaseDevice, upgradeDevice, claimWelcomeGift, isSyncing } = useUser();
  const { t, isRtl } = useLanguage();
  
  const [selectedPkg, setSelectedPkg] = useState<MiningPackage | null>(null);
  const [upgradeFromId, setUpgradeFromId] = useState<string | null>(null);
  const [isUpgradeMode, setIsUpgradeMode] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAction = (pkg: MiningPackage) => {
    const upgradeableDevice = [...user.activePackages]
      .filter(p => {
        if (p.instanceId.startsWith('GIFT-')) return false; 
        const basePkg = MINING_PACKAGES.find(mp => mp.id === p.packageId);
        return basePkg && basePkg.price < pkg.price;
      })
      .sort((a, b) => b.priceAtPurchase - a.priceAtPurchase)[0];

    setSelectedPkg(pkg);
    if (upgradeableDevice) {
      setUpgradeFromId(upgradeableDevice.instanceId);
      setIsUpgradeMode(false); 
    } else {
      setUpgradeFromId(null);
      setIsUpgradeMode(false);
    }
    
    setError(null);
    setShowConfirmModal(true);
  };

  const handleClaimGift = async () => {
    const success = await claimWelcomeGift();
    if (success) {
      setShowSuccessModal(true);
    }
  };

  const confirmAction = async () => {
    if (!selectedPkg) return;
    setError(null);

    let success = false;
    if (isUpgradeMode && upgradeFromId) {
      success = await upgradeDevice(upgradeFromId, selectedPkg);
    } else {
      success = await purchaseDevice(selectedPkg);
    }

    if (success) {
      setShowConfirmModal(false);
      setShowSuccessModal(true);
    } else {
      setError(t('market.insufficient'));
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 font-cairo">
      <header className="flex items-center gap-4 mb-2">
        <button onClick={() => navigate(-1)} className="p-2.5 glass rounded-xl text-slate-400 hover:text-white transition-all border border-white/5">
          {isRtl ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
        </button>
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">مركز الأجهزة</h1>
          <p className="text-slate-500 font-medium text-[10px] mt-0.5 uppercase tracking-widest">Mining Hardware Center</p>
        </div>
      </header>

      {/* Grid: 2 columns to match the screenshot style */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 pb-10 max-w-4xl mx-auto">
        {MINING_PACKAGES.map((pkg) => {
          const ownedCount = user.activePackages.filter(p => p.packageId === pkg.id).length;

          return (
            <div 
              key={pkg.id} 
              onClick={() => handleAction(pkg)}
              className="group cursor-pointer flex flex-col bg-[#1e1e1e] rounded-2xl overflow-hidden transition-all active:scale-95 border border-white/[0.03] hover:border-blue-500/30"
            >
              {/* Image Area - Dark background */}
              <div className="relative w-full aspect-square bg-black flex items-center justify-center overflow-hidden">
                <img 
                  src={pkg.icon} 
                  alt={pkg.name} 
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                />
                
                {/* Badge if owned */}
                {ownedCount > 0 && (
                  <div className="absolute top-2 right-2 bg-blue-600/90 text-white text-[8px] font-black px-2 py-0.5 rounded-md backdrop-blur-sm">
                    {ownedCount} أجهزة
                  </div>
                )}
                
                {/* Hashrate overlay top left */}
                <div className="absolute top-2 left-2 bg-black/60 text-slate-400 text-[8px] font-bold px-2 py-0.5 rounded-md border border-white/5">
                   {pkg.hashrate}
                </div>
              </div>

              {/* Text Area - Purely for Info */}
              <div className="p-4 flex flex-col items-center text-center space-y-1 bg-[#1e1e1e]">
                <h3 className="text-white font-bold text-sm md:text-base tracking-wide uppercase truncate w-full">
                  {pkg.name.split('-')[0].trim()}
                </h3>
                
                {/* Price indicator */}
                <div className="pt-2">
                   <span className="text-white/40 text-[9px] font-black block uppercase tracking-tighter">سعر الشراء</span>
                   <span className="text-blue-400 font-black text-sm">${pkg.price}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Purchase Modal */}
      {showConfirmModal && selectedPkg && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl animate-in fade-in">
          <div className="glass w-full max-w-sm rounded-[2.5rem] p-1 shadow-2xl animate-in zoom-in-95">
            <div className="bg-slate-950/80 rounded-[2.4rem] p-8 relative">
              <h3 className="text-xl font-black text-white mb-1 text-center">تأكيد العملية</h3>
              <p className="text-slate-500 text-center font-bold text-xs mb-6">تأكيد شراء {selectedPkg.name}</p>
              
              <div className="p-5 bg-slate-900/60 rounded-2xl space-y-3 mb-6 border border-white/5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-bold">السعر:</span>
                  <span className="text-white font-black">${selectedPkg.price}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-slate-800">
                  <span className="text-white font-bold text-sm">الإجمالي:</span>
                  <span className="text-blue-400 font-black text-xl font-mono">${selectedPkg.price}</span>
                </div>
              </div>

              {error && <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl text-rose-400 text-[10px] font-bold flex items-center gap-2 mb-4 animate-shake"><AlertCircle size={14} /> {error}</div>}
              
              <div className="flex gap-3">
                <button disabled={isSyncing} onClick={() => setShowConfirmModal(false)} className="flex-1 h-12 bg-slate-900 text-slate-500 rounded-xl font-bold text-xs">إلغاء</button>
                <button disabled={isSyncing} onClick={confirmAction} className="flex-1 h-12 bg-blue-600 text-white rounded-xl font-black text-xs shadow-xl transition-all">
                  {isSyncing ? <Loader2 className="animate-spin" /> : 'تأكيد'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-2xl animate-in fade-in">
          <div className="glass w-full max-w-xs rounded-[2.5rem] p-8 text-center animate-in zoom-in-95">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-xl font-black text-white mb-2">تم بنجاح!</h3>
            <p className="text-slate-500 mb-8 font-medium text-xs">الجهاز الآن جاهز في صفحة "أجهزتي".</p>
            <button onClick={() => navigate('/my-devices')} className="w-full h-12 bg-emerald-600 text-white rounded-xl font-black text-sm">ابدأ التعدين الآن</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Market;
