
import React, { useState, useLayoutEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Wallet, Users, Settings as SettingsIcon, LogOut, Menu, X, ShieldAlert,
  History, Headset, Languages, Cpu, UsersRound, ChevronRight, Bell, Trash2, CheckSquare, 
  Info, Shield, ShieldCheck, Globe, Cloud, Wifi, Layers
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useUser } from '../UserContext';
import NotificationToast from './NotificationToast';

interface LayoutProps {
  children?: React.ReactNode;
  userRole: 'USER' | 'ADMIN';
}

const Layout: React.FC<LayoutProps> = ({ children, userRole }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const { t, isRtl, language, setLanguage } = useLanguage();
  const { user, logout } = useUser();
  const location = useLocation();
  const navigate = useNavigate();
  const mainContentRef = useRef<HTMLElement>(null);

  const unreadCount = user.notifications.filter(n => !n.isRead).length;

  useLayoutEffect(() => {
    if (mainContentRef.current) mainContentRef.current.scrollTop = 0;
  }, [location.pathname]);

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  };

  const menuSections = [
    { title: isRtl ? "عام" : "General", items: [
      { name: t('common.dashboard'), path: '/dashboard', icon: LayoutDashboard, role: 'USER' },
      { name: t('common.market'), path: '/market', icon: Layers, role: 'USER' },
    ]},
    { title: isRtl ? "مركز التعدين" : "Mining Hub", items: [
      { name: t('common.myDevices'), path: '/my-devices', icon: Cpu, role: 'USER' },
    ]},
    { title: isRtl ? "المحفظة والحساب" : "Account & Wallet", items: [
      { name: t('common.wallet'), path: '/wallet', icon: Wallet, role: 'USER' },
      { name: t('common.transactions'), path: '/transactions', icon: History, role: 'USER' },
      { name: t('common.referrals'), path: '/referrals', icon: Users, role: 'USER' },
      { name: t('common.notifications'), path: '/notifications', icon: Bell, role: 'USER', badge: unreadCount },
    ]},
    { title: isRtl ? "الإدارة" : "Administration", items: [
      { name: "لوحة المسؤول", path: '/admin', icon: ShieldCheck, role: 'ADMIN' },
    ]},
    { title: isRtl ? "الدعم والقانوني" : "Support & Legal", items: [
      { name: t('common.support'), path: '/support', icon: Headset, role: 'USER' },
      { name: isRtl ? "من نحن" : "About Us", path: '/about', icon: Info, role: 'USER' },
      { name: isRtl ? "سياسة الخصوصية" : "Privacy Policy", path: '/privacy', icon: Shield, role: 'USER' },
      { name: t('common.settings'), path: '/settings', icon: SettingsIcon, role: 'USER' },
    ]}
  ];

  const handleLogout = () => { logout(); navigate('/auth', { replace: true }); };

  return (
    <div className={`min-h-screen bg-slate-950 flex flex-col md:flex-row overflow-hidden ${isRtl ? 'text-right' : 'text-left'} font-cairo`}>
      <NotificationToast />

      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-5 glass border-b border-white/5 sticky top-0 z-[60]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20">M</div>
          <span className="font-black text-xl tracking-tight text-white">MineCloud</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Notification Mobile */}
          <button 
             onClick={() => navigate('/notifications')} 
             className="relative p-2 text-slate-400 hover:text-white transition-all mr-1"
           >
             <Bell size={24} />
             {unreadCount > 0 && (
               <span className="absolute top-1 right-1 w-5 h-5 bg-rose-600 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-slate-950">
                 {unreadCount}
               </span>
             )}
           </button>
          
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 bg-slate-900 rounded-lg text-white">
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Desktop TopBar */}
      <div className="hidden md:flex fixed top-0 left-0 right-0 h-20 z-40 items-center justify-end px-12 pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
           {/* Connection Badge */}
           <div className="flex items-center gap-3 px-4 py-2.5 glass rounded-2xl border border-emerald-500/20 bg-emerald-500/5">
              <div className="relative">
                <Wifi size={14} className="text-emerald-500" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              </div>
              <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">
                {isRtl ? 'متصل بالسيرفر الرئيسي' : 'Connected to Mainnet'}
              </span>
           </div>

           {/* Language Toggle */}
           <button 
             onClick={toggleLanguage} 
             className="flex items-center gap-2 px-4 py-2.5 glass rounded-2xl text-slate-400 hover:text-blue-400 transition-all border border-white/5 font-black text-xs"
             title="Switch Language"
           >
             <Globe size={18} />
             {language === 'ar' ? 'English' : 'العربية'}
           </button>

           <button 
             onClick={() => navigate('/notifications')} 
             className="relative p-2.5 glass rounded-2xl text-slate-400 hover:text-white transition-all border border-white/5"
           >
             <Bell size={22} />
             {unreadCount > 0 && (
               <span className="absolute -top-1 -right-1 w-6 h-6 bg-rose-600 text-white text-[11px] font-black rounded-full flex items-center justify-center border-[3px] border-slate-950 animate-bounce">
                 {unreadCount}
               </span>
             )}
           </button>
        </div>
      </div>

      {isSidebarOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed inset-y-0 z-50 md:relative md:z-auto w-72 glass border-l border-white/5 transform transition-all duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : (isRtl ? 'translate-x-full' : '-translate-x-full') + ' md:translate-x-0'}`}>
        <div className="h-full flex flex-col p-6">
          <div className="hidden md:flex items-center gap-4 mb-10 px-2">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-2xl shadow-blue-600/30">M</div>
            <div>
              <span className="font-black text-2xl text-white block leading-none">MineCloud</span>
              <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mt-1 block">Virtual Mining</span>
            </div>
          </div>
          <nav className="flex-1 space-y-8 overflow-y-auto custom-scrollbar pr-1">
            {menuSections.map((section, idx) => {
              if (section.title === (isRtl ? "الإدارة" : "Administration") && user.role !== 'ADMIN') return null;
              
              return (
                <div key={idx} className="space-y-3">
                  <h5 className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{section.title}</h5>
                  <div className="space-y-1.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname === item.path;
                      
                      if (item.role === 'ADMIN' && user.role !== 'ADMIN') return null;

                      return (
                        <Link key={item.path} to={item.path} className={`flex items-center gap-3.5 p-4 rounded-2xl transition-all relative group ${isActive ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20 font-black' : 'text-slate-400 hover:bg-slate-900 hover:text-white font-semibold'}`} onClick={() => setSidebarOpen(false)}>
                          <div className={`p-1.5 rounded-lg transition-colors ${isActive ? 'bg-white/20' : 'bg-transparent'}`}><Icon size={20} className={`${isActive ? 'text-white' : 'text-slate-500 group-hover:text-blue-400'}`} /></div>
                          <span className="text-sm">{item.name}</span>
                          {(item as any).badge > 0 && (
                            <span className="absolute right-auto left-4 md:left-auto md:right-4 bg-rose-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                              {(item as any).badge}
                            </span>
                          )}
                          {isActive && <div className={`absolute ${isRtl ? 'left-4' : 'right-4'} opacity-50`}><ChevronRight size={16} className={isRtl ? 'rotate-180' : ''} /></div>}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
          <div className="mt-auto pt-6 border-t border-slate-800 space-y-3">
            {/* Quick Language Toggle in Sidebar for Mobile */}
            <button 
              onClick={toggleLanguage} 
              className="md:hidden flex items-center gap-3 p-3.5 w-full rounded-2xl text-blue-400 hover:bg-blue-600/10 transition-all font-bold"
            >
              <div className="p-1.5 bg-blue-600/10 rounded-lg"><Globe size={18} /></div>
              <span className="text-sm">{language === 'ar' ? 'Switch to English' : 'التحويل للعربية'}</span>
            </button>
            
            <button onClick={handleLogout} className="flex items-center gap-3 p-3.5 w-full rounded-2xl text-rose-500 hover:bg-rose-500/10 transition-all group">
              <div className="p-1.5 bg-rose-500/10 rounded-lg group-hover:bg-rose-500 group-hover:text-white transition-colors"><LogOut size={18} /></div>
              <span className="text-sm font-bold">{t('common.logout')}</span>
            </button>
          </div>
        </div>
      </aside>

      <main ref={mainContentRef} className="flex-1 overflow-y-auto h-screen custom-scrollbar relative">
        <div className="max-w-7xl mx-auto p-6 md:p-10 pb-24 md:pt-20">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
