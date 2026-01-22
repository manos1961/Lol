
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { INITIAL_USER } from './constants';
import { User, MiningPackage, UserPackage, Transaction, TransactionType, TransactionStatus, DeviceStatus, AppNotification, NotificationType } from './types';

interface UserContextType {
  user: User;
  isAuthenticated: boolean;
  isSyncing: boolean;
  latestNotification: AppNotification | null;
  login: (email: string, password?: string) => Promise<{ success: boolean, error?: string }>;
  register: (email: string, password?: string) => Promise<{ success: boolean, error?: string }>;
  resetPassword: (email: string, newPassword: string) => Promise<{ success: boolean, error?: string }>;
  checkEmailExists: (email: string) => Promise<{ exists: boolean }>;
  logout: () => void;
  purchaseDevice: (pkg: MiningPackage) => Promise<boolean>;
  upgradeDevice: (instanceId: string, targetPkg: MiningPackage) => Promise<boolean>;
  claimWelcomeGift: () => Promise<boolean>; 
  activateCycle: (instanceId: string, days: number, rate: number, autoRenew?: boolean) => Promise<boolean>;
  toggleAutoRenew: (instanceId: string) => void;
  depositFunds: (amount: number, method: 'crypto', txHash?: string) => Promise<void>;
  withdrawFunds: (amount: number, address: string) => Promise<boolean>;
  approveTransaction: (txId: string) => void;
  rejectTransaction: (txId: string) => void;
  addNotification: (title: string, message: string, type: NotificationType) => void;
  markNotificationsAsRead: () => void;
  clearNotifications: () => void;
  completeOnboarding: () => void;
  confirmRecoveryKeySaved: () => void;
  importAccount: (code: string) => boolean;
  exportAccount: () => string;
  totalEarningsPerSecond: number;
  resetSystem: () => void;
  toggleRole: () => void;
  autoPilotMode: boolean;
  toggleAutoPilot: () => void;
  requestNotificationPermission: () => Promise<boolean>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const STORE_KEY = 'minecloud_secure_vault_v5';
const AUTH_KEY = 'minecloud_active_session';

const apiDelay = () => new Promise(resolve => setTimeout(resolve, 800));

export const UserProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => !!localStorage.getItem(AUTH_KEY));
  const [isSyncing, setIsSyncing] = useState(false);
  const [autoPilotMode, setAutoPilotMode] = useState(false);
  const [latestNotification, setLatestNotification] = useState<AppNotification | null>(null);
  
  const [user, setUser] = useState<User>(() => {
    try {
      const session = localStorage.getItem(AUTH_KEY);
      const storage = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      if (session && storage[session]) {
        return { ...INITIAL_USER, ...storage[session] };
      }
    } catch (e) {}
    return { ...INITIAL_USER };
  });

  const userRef = useRef(user);
  useEffect(() => { userRef.current = user; }, [user]);

  const saveToDisk = useCallback((data: User) => {
    if (!data.email) return;
    try {
      const email = data.email.trim().toLowerCase();
      const storage = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      storage[email] = { ...data, lastProfitUpdate: Date.now() };
      localStorage.setItem(STORE_KEY, JSON.stringify(storage));
    } catch (e) {}
  }, []);

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) return false;
    const permission = await Notification.requestPermission();
    return permission === "granted";
  };

  const addNotification = useCallback((title: string, message: string, type: NotificationType) => {
    const newNotif: AppNotification = {
      id: `NOT-${Date.now()}`,
      title, message, type,
      date: new Date().toISOString(),
      isRead: false
    };
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body: message });
    }
    setLatestNotification(newNotif);
    setUser(prev => {
      const next = { ...prev, notifications: [newNotif, ...prev.notifications].slice(0, 50) };
      saveToDisk(next);
      return next;
    });
    setTimeout(() => setLatestNotification(prev => prev?.id === newNotif.id ? null : prev), 5000);
  }, [saveToDisk]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const engine = setInterval(() => {
      const now = Date.now();
      setUser(prev => {
        let hasChanges = false;
        let newBalance = prev.balance;
        let newTotalEarned = prev.totalEarnings;
        
        const elapsedSeconds = (now - prev.lastProfitUpdate) / 1000;
        if (elapsedSeconds < 1) return prev;

        const updatedPkgs = (prev.activePackages || []).map(pkg => {
          if (pkg.status === DeviceStatus.RUNNING && pkg.expiryDate) {
            hasChanges = true;
            let pps = pkg.instanceId.startsWith('GIFT-') 
              ? (5 / 86400) 
              : ((pkg.priceAtPurchase * (pkg.currentDailyRate || 0) / 100) / 86400);

            if (now >= pkg.expiryDate) {
              addNotification("دورة مكتملة", `انتهى تشغيل ${pkg.name}.`, NotificationType.SUCCESS);
              if (pkg.instanceId.startsWith('GIFT-')) return null;
              return { ...pkg, status: DeviceStatus.IDLE, expiryDate: undefined };
            }
            newBalance += pps * elapsedSeconds;
            newTotalEarned += pps * elapsedSeconds;
          }
          return pkg;
        }).filter(p => p !== null) as UserPackage[];

        if (hasChanges) {
          const next = { ...prev, balance: newBalance, totalEarnings: newTotalEarned, activePackages: updatedPkgs, lastProfitUpdate: now };
          saveToDisk(next);
          return next;
        }
        return { ...prev, lastProfitUpdate: now };
      });
    }, 1000);
    return () => clearInterval(engine);
  }, [isAuthenticated, saveToDisk, addNotification]);

  const login = async (email: string, pass?: string) => {
    setIsSyncing(true); await apiDelay();
    const e = email.trim().toLowerCase();
    const storage = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    
    if (!storage[e]) { 
      setIsSyncing(false); 
      return { success: false, error: 'هذا الحساب غير موجود، يرجى التسجيل أولاً' }; 
    }
    
    if (pass && storage[e].password && storage[e].password !== pass) { 
      setIsSyncing(false); 
      return { success: false, error: 'كلمة المرور غير صحيحة، حاول مجدداً' }; 
    }
    
    localStorage.setItem(AUTH_KEY, e);
    setUser({ ...INITIAL_USER, ...storage[e] });
    setIsAuthenticated(true); setIsSyncing(false);
    return { success: true };
  };

  const register = async (email: string, pass?: string) => {
    setIsSyncing(true); await apiDelay();
    const e = email.trim().toLowerCase();
    const storage = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    
    if (storage[e]) { 
      setIsSyncing(false); 
      return { success: false, error: 'هذا الحساب موجود بالفعل، قم بتسجيل الدخول' }; 
    }
    
    const newUser: User = { ...INITIAL_USER, email: e, password: pass, id: `USR-${Date.now()}`, referralCode: 'MINE-' + Math.floor(100 + Math.random() * 900) };
    storage[e] = newUser;
    localStorage.setItem(STORE_KEY, JSON.stringify(storage));
    setIsSyncing(false);
    return await login(e, pass);
  };

  const checkEmailExists = async (email: string) => {
    const e = email.trim().toLowerCase();
    const storage = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return { exists: !!storage[e] };
  };

  const logout = () => { localStorage.removeItem(AUTH_KEY); setIsAuthenticated(false); setUser({ ...INITIAL_USER }); };
  
  // FIX: Explicitly cast the new role and return object to satisfy User interface
  const toggleRole = () => setUser(p => { 
    const newRole: 'USER' | 'ADMIN' = p.role === 'ADMIN' ? 'USER' : 'ADMIN';
    const next: User = { ...p, role: newRole }; 
    saveToDisk(next); 
    return next; 
  });

  const completeOnboarding = () => setUser(p => { const n = { ...p, hasSeenOnboarding: true }; saveToDisk(n); return n; });
  const resetSystem = () => { localStorage.clear(); window.location.reload(); };

  const purchaseDevice = async (pkg: MiningPackage) => {
    setIsSyncing(true); await apiDelay();
    if (userRef.current.balance < pkg.price) { setIsSyncing(false); return false; }
    const tx = { id: `PUR-${Date.now()}`, amount: pkg.price, type: TransactionType.PURCHASE, status: TransactionStatus.COMPLETED, date: new Date().toISOString(), currency: 'USDT' };
    const newPkg = { instanceId: `DEV-${Date.now()}`, packageId: pkg.id, name: pkg.name, priceAtPurchase: pkg.price, status: DeviceStatus.IDLE, purchaseDate: Date.now(), isClaimed: false, icon: pkg.icon, dailyProfit: 0 };
    const next = { ...userRef.current, balance: userRef.current.balance - pkg.price, activePackages: [newPkg, ...userRef.current.activePackages], transactions: [tx, ...userRef.current.transactions] };
    setUser(next); saveToDisk(next); setIsSyncing(false);
    return true;
  };

  const claimWelcomeGift = async () => {
    if (user.hasClaimedWelcomeGift) return false;
    setIsSyncing(true); await apiDelay();
    const now = Date.now();
    const expiry = now + (24 * 60 * 60 * 1000);
    const giftPkg: UserPackage = {
      instanceId: `GIFT-${now}`,
      packageId: 'pkg-gift',
      name: 'Turbo S9 Trial (هدية)',
      priceAtPurchase: 0,
      status: DeviceStatus.RUNNING,
      purchaseDate: now,
      lastActivationDate: now,
      expiryDate: expiry,
      currentDurationDays: 1,
      currentDailyRate: 500,
      isClaimed: true,
      icon: 'https://j.top4top.io/p_3669iibh30.jpg',
      dailyProfit: 5
    };
    setUser(prev => {
      const next = { ...prev, hasClaimedWelcomeGift: true, activePackages: [giftPkg, ...prev.activePackages] };
      saveToDisk(next);
      return next;
    });
    addNotification("هدية مستلمة", "تم تفعيل جهاز التعدين المجاني الخاص بك بنجاح!", NotificationType.SUCCESS);
    setIsSyncing(false);
    return true;
  };

  return (
    <UserContext.Provider value={{ 
      user, isAuthenticated, isSyncing, latestNotification, login, register, resetPassword: async()=>({success:true}), checkEmailExists, logout, purchaseDevice, upgradeDevice: async()=>true, claimWelcomeGift, activateCycle: async (instanceId, days, rate, autoRenew) => {
        setIsSyncing(true); await apiDelay();
        setUser(prev => {
          const now = Date.now();
          const expiry = now + (days * 24 * 60 * 60 * 1000);
          const next = { ...prev, activePackages: prev.activePackages.map(pkg => pkg.instanceId === instanceId ? { ...pkg, status: DeviceStatus.RUNNING, lastActivationDate: now, expiryDate: expiry, currentDurationDays: days, currentDailyRate: rate, autoRenew: autoRenew ?? (pkg as any).autoRenew } : pkg) };
          saveToDisk(next); return next;
        });
        setIsSyncing(false); return true;
      }, toggleAutoRenew: (id) => setUser(p => ({ ...p, activePackages: p.activePackages.map(x => x.instanceId === id ? { ...x, autoRenew: !(x as any).autoRenew } : x) })),
      depositFunds: async(a, m, h) => { const tx = { id: `DEP-${Date.now()}`, amount: a, type: TransactionType.DEPOSIT, status: TransactionStatus.PENDING, date: new Date().toISOString(), currency: 'USDT', txHash: h }; setUser(p => { const n = {...p, transactions: [tx, ...p.transactions]}; saveToDisk(n); return n; }); },
      withdrawFunds: async(a, ad) => { if(user.balance < a) return false; const tx = { id: `WIT-${Date.now()}`, amount: a, type: TransactionType.WITHDRAWAL, status: TransactionStatus.PENDING, date: new Date().toISOString(), currency: 'USDT', address: ad }; setUser(p => { const n = {...p, balance: p.balance - a, transactions: [tx, ...p.transactions]}; saveToDisk(n); return n; }); return true; },
      approveTransaction: (id) => { setUser(p => { const tx = p.transactions.find(t=>t.id===id); if(!tx) return p; let bal = p.balance; if(tx.type===TransactionType.DEPOSIT) bal+=tx.amount; const n = {...p, balance: bal, transactions: p.transactions.map(t=>t.id===id?{...t, status: TransactionStatus.COMPLETED}:t)}; saveToDisk(n); return n; }); },
      rejectTransaction: (id) => { setUser(p => { const tx = p.transactions.find(t=>t.id===id); if(!tx) return p; let bal = p.balance; if(tx.type===TransactionType.WITHDRAWAL) bal+=tx.amount; const n = {...p, balance: bal, transactions: p.transactions.map(t=>t.id===id?{...t, status: TransactionStatus.REJECTED}:t)}; saveToDisk(n); return n; }); },
      addNotification, markNotificationsAsRead: ()=>setUser(p => ({ ...p, notifications: p.notifications.map(x=>({...x, isRead:true})) })), clearNotifications: ()=>setUser(p=>({...p, notifications:[]})),
      completeOnboarding, confirmRecoveryKeySaved: () => setUser(p => { const n = { ...p, hasSavedRecoveryKey: true }; saveToDisk(n); return n; }), importAccount: (code) => {
        try {
          const decoded = decodeURIComponent(escape(atob(code)));
          const parsedUser = JSON.parse(decoded) as User;
          if (parsedUser.email && parsedUser.id) {
            const storage = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
            storage[parsedUser.email.toLowerCase()] = parsedUser;
            localStorage.setItem(STORE_KEY, JSON.stringify(storage));
            localStorage.setItem(AUTH_KEY, parsedUser.email.toLowerCase());
            setUser(parsedUser); setIsAuthenticated(true); return true;
          }
        } catch (e) {}
        return false;
      }, exportAccount: () => {
        try {
          const data = JSON.stringify(userRef.current);
          return btoa(unescape(encodeURIComponent(data)));
        } catch (e) { return ''; }
      }, totalEarningsPerSecond: 0, resetSystem, toggleRole, autoPilotMode, toggleAutoPilot: ()=>setAutoPilotMode(!autoPilotMode), requestNotificationPermission
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within UserProvider');
  return context;
};
