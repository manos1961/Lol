
import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, MessageSquare, Loader2, Sparkles, User, Minimize2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { useUser } from '../UserContext';
import { useLanguage } from '../LanguageContext';
import { MINIMUM_WITHDRAWAL_AMOUNT } from '../constants';

const AIChatBot = () => {
  const { user } = useUser();
  const { isRtl } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ id: string, text: string, sender: 'user' | 'bot' }[]>([
    { id: '1', text: 'أهلاً بك في MineCloud! أنا مساعدك الذكي، كيف يمكنني مساعدتك في رحلة التعدين اليوم؟', sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');
    setMessages(prev => [...prev, { id: Date.now().toString(), text: userText, sender: 'user' }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userText,
        config: {
          systemInstruction: `أنت مساعد ذكي لمنصة MineCloud. 
          رصيد المستخدم الحالي هو $${user.balance.toFixed(2)}. 
          عدد أجهزته هو ${user.activePackages.length}. 
          أجب دائماً باللغة العربية وبأسلوب احترافي ومشجع. 
          أخبر المستخدم أن الحد الأدنى للسحب هو $${MINIMUM_WITHDRAWAL_AMOUNT} حالياً لضمان استقرار السيولة في الشبكة.
          الإيداع الأدنى 10$. نحن نستخدم USDT-TRC20.
          أنت الآن في محادثة منبثقة سريعة، اجعل إجاباتك مختصرة ومفيدة.`
        }
      });

      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: response.text || 'لم أفهم ذلك، هل يمكنك التوضيح؟', sender: 'bot' }]);
    } catch (error) {
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: 'عذراً، واجهت مشكلة في الاتصال. يرجى المحاولة لاحقاً.', sender: 'bot' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`fixed bottom-6 ${isRtl ? 'left-6' : 'right-6'} z-[150] font-cairo`}>
      {/* Floating Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 bg-blue-600 hover:bg-blue-500 text-white rounded-full shadow-[0_0_30px_rgba(37,99,235,0.4)] flex items-center justify-center transition-all hover:scale-110 active:scale-90 group relative"
        >
          <div className="absolute inset-0 rounded-full border-2 border-blue-400/50 animate-ping opacity-20"></div>
          <Bot size={30} className="group-hover:rotate-12 transition-transform" />
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-4 border-slate-950"></div>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="glass w-[350px] md:w-[400px] h-[550px] rounded-[2.5rem] border border-blue-500/20 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300">
          {/* Header */}
          <div className="p-6 bg-blue-600 flex items-center justify-between text-white shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                <Bot size={24} />
              </div>
              <div>
                <h3 className="font-black text-sm">MineCloud Bot</h3>
                <div className="flex items-center gap-1 text-[9px] font-bold opacity-80 uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
                  متصل الآن
                </div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
              <Minimize2 size={20} />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-slate-950/20">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-[85%] p-4 rounded-2xl flex gap-3 ${
                  msg.sender === 'user' 
                  ? 'bg-slate-900 text-slate-200 border border-white/5 rounded-tr-none' 
                  : 'bg-blue-600/10 text-blue-400 border border-blue-500/20 rounded-tl-none'
                }`}>
                  <div className="shrink-0">
                    {msg.sender === 'user' ? <User size={14} className="mt-1" /> : <Sparkles size={14} className="mt-1 text-blue-400" />}
                  </div>
                  <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-end">
                <div className="bg-blue-600/5 text-blue-400/50 p-4 rounded-2xl rounded-tl-none flex items-center gap-2 border border-blue-500/10">
                  <Loader2 size={16} className="animate-spin" />
                  <span className="text-xs font-bold">يفكر الروبوت...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <form onSubmit={handleSendMessage} className="p-5 bg-slate-900/50 border-t border-white/5 flex gap-3">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب سؤالك هنا..." 
              className="flex-1 bg-slate-950 border border-slate-800 p-3.5 px-5 rounded-2xl text-white outline-none focus:border-blue-500 transition-all text-sm font-medium"
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isLoading}
              className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg hover:bg-blue-500 active:scale-90 transition-all disabled:opacity-50"
            >
              <Send size={20} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AIChatBot;
