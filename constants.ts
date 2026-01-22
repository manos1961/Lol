
import { MiningPackage, User, MiningPool } from './types';

// رابط المنصة
export const PLATFORM_DOMAIN = "www.minecloud-pro.com"; 
export const PLATFORM_DNS = "minecloud-pro.com";

// عنوان محفظة الإيداع (USDT TRC20)
export const ADMIN_WALLET_ADDRESS = "TXLsHureixQs123XNcyzSWZ8edH6yTxS67";

// الحد الأدنى للإيداع
export const MINIMUM_DEPOSIT_AMOUNT = 10;

// الحد الأدنى للسحب
export const MINIMUM_WITHDRAWAL_AMOUNT = 10;

// رسوم السحب (نسبة مئوية لتغطية رسوم الشبكة وأرباح إضافية)
export const WITHDRAWAL_FEE_PERCENT = 3;

export const MINING_PACKAGES: MiningPackage[] = [
  {
    id: 'pkg-1',
    name: 'Antminer S9 - الإصدار الكلاسيكي',
    price: 10,
    durationDays: 15,
    dailyProfitPercent: 2.0,
    hashrate: '14 TH/s',
    icon: 'https://j.top4top.io/p_3669iibh30.jpg'
  },
  {
    id: 'pkg-2',
    name: 'Whatsminer M30S - الفئة المتوسطة',
    price: 30,
    durationDays: 30,
    dailyProfitPercent: 2.0,
    hashrate: '88 TH/s',
    icon: 'https://g.top4top.io/p_3669m1wfm0.jpg'
  },
  {
    id: 'pkg-3',
    name: 'GPU Rig - مصفوفة RTX 3090',
    price: 75,
    durationDays: 45,
    dailyProfitPercent: 2.0,
    hashrate: '1.2 GH/s',
    icon: 'https://i.top4top.io/p_3669ok5s40.jpg'
  },
  {
    id: 'pkg-4',
    name: 'Antminer S19 Pro - التعدين الاحترافي',
    price: 150,
    durationDays: 60,
    dailyProfitPercent: 2.0,
    hashrate: '110 TH/s',
    icon: 'https://j.top4top.io/p_3669iibh30.jpg'
  },
  {
    id: 'pkg-5',
    name: 'Mining Farm - وحدة تعدين مجمعة',
    price: 300,
    durationDays: 90,
    dailyProfitPercent: 2.0,
    hashrate: '500 TH/s',
    icon: 'https://j.top4top.io/p_36694c6wc0.jpg'
  },
  {
    id: 'pkg-6',
    name: 'Enterprise DC - مركز بيانات مؤسسي',
    price: 500,
    durationDays: 120,
    dailyProfitPercent: 2.0,
    hashrate: '2.5 PH/s',
    icon: 'https://b.top4top.io/p_3669h1s150.jpeg'
  },
  {
    id: 'pkg-7',
    name: 'Bitmain Antminer L7 - العملاق المتقدم',
    price: 750,
    durationDays: 150,
    dailyProfitPercent: 2.0,
    hashrate: '9.5 GH/s',
    icon: 'https://g.top4top.io/p_3673zdc0y0.png'
  },
  {
    id: 'pkg-8',
    name: 'Immersion Mining Rack - القوة القصوى',
    price: 1000,
    durationDays: 180,
    dailyProfitPercent: 2.0,
    hashrate: '18 PH/s',
    icon: 'https://h.top4top.io/p_36734o1sf0.jpeg'
  }
];

// Fix: Adding MOCK_POOLS required by the Pools view to resolve missing member error
export const MOCK_POOLS: MiningPool[] = [
  {
    id: 'pool-1',
    name: 'حوض النخبة العربي',
    description: 'حوض مخصص للمعدنين العرب المحترفين مع توزيع أرباح عادل وتقارير شفافة.',
    totalHashrate: '12.5 PH/s',
    membersCount: 1250,
    minEntryHashrate: 100,
    dailyPoolProfit: 450,
    tags: ['نخبة', 'مستقر', 'عربي']
  },
  {
    id: 'pool-2',
    name: 'Crypto Gladiators',
    description: 'Global mining pool for aggressive miners focusing on high-difficulty algorithms.',
    totalHashrate: '8.2 PH/s',
    membersCount: 850,
    minEntryHashrate: 50,
    dailyPoolProfit: 280,
    tags: ['Global', 'High Performance']
  }
];

export const INITIAL_USER: User = {
  id: 'u-001',
  email: 'user@example.com',
  balance: 0.00,
  totalDeposits: 0.00,
  totalEarnings: 0.00,
  referralCode: 'MINE-' + Math.floor(100 + Math.random() * 900),
  referralCount: 0,
  referralEarnings: 0.00,
  role: 'USER',
  activePackages: [],
  transactions: [],
  notifications: [],
  lastProfitUpdate: Date.now(),
  hasSeenOnboarding: false,
  hasClaimedWelcomeGift: false,
  hasSavedRecoveryKey: false
};
