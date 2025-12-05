
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import { Commodity, AIAnalysis, Trend, UserProfile, NewsItem } from './types';
import { getCommodityAnalysis, getGlobalMarketNews } from './services/geminiService';
import { fetchMarketData, getInitialData } from './services/marketDataService';
import { AdUnit } from './components/AdUnit';
import { PriceChart } from './components/PriceChart';
import { ArrowUpRight, ArrowDownRight, Menu, X, BarChart2, Search, Star, Lock, User, LogOut, CheckSquare, ChevronRight, Gem, Globe, Clock, Activity, MessageSquare, Send, RefreshCw, Wifi, WifiOff, Heart, QrCode } from 'lucide-react';

// --- ANALYTICS ENGINE ---

const trackEvent = (eventName: string, properties: Record<string, any> = {}) => {
  const timestamp = Date.now();
  console.log(`%c[KPI TRACKER] ${eventName}`, 'color: #D4A523; font-weight: bold;', { ...properties, timestamp });
};

// --- COMPONENTS ---

const DonationModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-fade-in">
      <div className="relative w-full max-w-sm bg-obsidian border border-gold-500 rounded-sm shadow-2xl shadow-gold-500/10 overflow-hidden text-center">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white">
          <X size={20} />
        </button>
        
        <div className="p-8">
           <Heart className="w-12 h-12 text-rose-500 mx-auto mb-4 animate-pulse" fill="currentColor" />
           <h2 className="text-2xl font-display text-gold-gradient uppercase tracking-widest mb-2">Become a Patron</h2>
           <p className="text-slate-400 text-xs leading-relaxed mb-6">
             Aurum operates on a zero-ad-revenue model for data accuracy. Your contribution keeps our scrapers running and servers online.
           </p>

           <div className="bg-white p-4 rounded-lg inline-block mb-6">
             <QrCode className="w-32 h-32 text-black" />
           </div>
           
           <div className="space-y-2">
             <div className="bg-charcoal border border-slate-800 p-3 rounded-sm flex justify-between items-center cursor-pointer hover:border-gold-500/50 transition-colors">
               <span className="text-xs text-white uppercase tracking-widest">UPI ID</span>
               <span className="text-xs text-gold-500 font-mono">aurum@upi</span>
             </div>
             <div className="bg-charcoal border border-slate-800 p-3 rounded-sm flex justify-between items-center cursor-pointer hover:border-gold-500/50 transition-colors">
               <span className="text-xs text-white uppercase tracking-widest">BTC</span>
               <span className="text-xs text-gold-500 font-mono">bc1qxy2...</span>
             </div>
           </div>

           <p className="text-[9px] text-slate-600 mt-6">
             * Donations are non-refundable and do not guarantee additional features.
           </p>
        </div>
      </div>
    </div>
  );
};

const LoginModal: React.FC<{ onClose: () => void; onLogin: (u: UserProfile) => void }> = ({ onClose, onLogin }) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    // Simulate Payment/Auth Delay
    setTimeout(() => {
      trackEvent('PREMIUM_UPGRADE', { type: 'signup', email: formData.email });
      onLogin({ ...formData, company: 'Premium Member', favorites: [], isPremium: true });
      onClose();
      setIsProcessing(false);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-fade-in">
      <div className="relative w-full max-w-md bg-obsidian border border-gold-500 rounded-sm shadow-2xl shadow-gold-500/10 overflow-hidden">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white">
          <X size={20} />
        </button>
        
        <div className="p-8">
          <div className="text-center mb-8">
            <Gem className="w-12 h-12 text-gold-500 mx-auto mb-4" strokeWidth={1} />
            <h2 className="text-3xl font-display text-gold-gradient uppercase tracking-widest">Aurum Premium</h2>
            <p className="text-slate-500 text-xs mt-2 uppercase tracking-[0.2em]">Unlock News Feed & Real-Time Alerts</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-4">
              {['Full Name', 'Email Address', 'Mobile Number'].map((label, idx) => (
                <div key={label}>
                  <label className="block text-[10px] text-gold-600 uppercase tracking-widest mb-1.5">{label}</label>
                  <input 
                    required
                    type={label.includes('Email') ? 'email' : label.includes('Mobile') ? 'tel' : 'text'}
                    className="w-full bg-charcoal border border-slate-800 rounded-sm p-3 text-sm text-white focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500/50 transition-all placeholder:text-slate-700"
                    placeholder={`Enter your ${label.toLowerCase()}`}
                    value={Object.values(formData)[idx]}
                    onChange={e => setFormData({...formData, [Object.keys(formData)[idx]]: e.target.value})}
                  />
                </div>
              ))}
            </div>

            <div className="bg-gold-500/5 border border-gold-500/20 p-4 rounded-sm">
               <div className="flex justify-between items-center mb-2">
                 <span className="text-xs text-white font-bold">Annual Membership</span>
                 <span className="text-xl text-gold-500 font-display">₹999<span className="text-xs text-slate-500">/yr</span></span>
               </div>
               <p className="text-[10px] text-slate-500">Includes AI Analysis, Global News Feed, and Ad-Free experience.</p>
            </div>

            <button type="submit" disabled={isProcessing} className="w-full bg-gradient-to-r from-gold-600 via-gold-500 to-gold-600 text-obsidian font-bold py-4 rounded-sm mt-4 hover:brightness-110 transition-all uppercase tracking-[0.2em] text-xs shadow-lg shadow-gold-500/20 flex justify-center items-center gap-2">
              {isProcessing ? <RefreshCw className="animate-spin w-4 h-4" /> : <Lock className="w-3 h-3" />}
              {isProcessing ? 'Processing Payment...' : 'Secure & Subscribe'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const Header: React.FC<{ 
  user: UserProfile | null, 
  onLoginClick: () => void, 
  onLogout: () => void,
  onDonateClick: () => void,
  isRefreshing: boolean
}> = ({ user, onLoginClick, onLogout, onDonateClick, isRefreshing }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-obsidian/80 backdrop-blur-xl border-b border-gold-500/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 flex items-center justify-center">
               <div className="absolute inset-0 bg-gold-500 rotate-45 opacity-20 group-hover:rotate-90 transition-transform duration-700"></div>
               <div className="absolute inset-1 bg-obsidian rotate-45 z-10"></div>
               <span className="relative z-20 font-serif font-bold text-xl text-gold-500">Au</span>
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-display font-bold text-white tracking-widest group-hover:text-gold-200 transition-colors">
                AURUM
              </h1>
            </div>
          </Link>
          
          <div className="hidden lg:flex items-center gap-2 px-4 py-1 bg-slate-900/50 rounded-full border border-slate-800">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
             <span className="text-[10px] uppercase tracking-widest text-slate-400">
                Data Stream Active
             </span>
             {isRefreshing && <RefreshCw size={10} className="ml-2 animate-spin text-gold-500" />}
          </div>
          
          <nav className="hidden md:flex items-center space-x-10">
            <Link to="/" className="text-xs font-bold text-gold-100 hover:text-gold-400 transition-colors uppercase tracking-[0.2em]">Markets</Link>
            <Link to="/news" className="text-xs font-bold text-slate-500 hover:text-gold-400 transition-colors uppercase tracking-[0.2em]">
               News <Lock size={10} className="inline mb-0.5 ml-0.5" />
            </Link>
            <button onClick={onDonateClick} className="text-xs font-bold text-rose-500 hover:text-rose-400 transition-colors uppercase tracking-[0.2em] flex items-center gap-1">
               <Heart size={10} fill="currentColor" /> Donate
            </button>
            
            {user ? (
              <div className="flex items-center space-x-6 pl-6 border-l border-slate-800">
                <div className="flex flex-col items-end">
                  <span className="text-xs text-gold-400 font-serif italic">Premium Member</span>
                </div>
                <button onClick={onLogout} className="text-slate-500 hover:text-rose-500 transition-colors">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button 
                onClick={onLoginClick}
                className="flex items-center space-x-2 bg-gold-500/10 hover:bg-gold-500/20 border border-gold-500/30 text-gold-400 px-6 py-2 rounded-sm transition-all text-[10px] font-bold uppercase tracking-[0.2em]"
              >
                <span>Upgrade</span>
              </button>
            )}
          </nav>

          <div className="flex items-center gap-4 md:hidden">
             {isRefreshing && <RefreshCw size={14} className="animate-spin text-gold-500" />}
             <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gold-400">
              {isMenuOpen ? <X /> : <Menu />}
             </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-obsidian border-b border-gold-500/20 p-6 animate-fade-in">
          <nav className="flex flex-col space-y-6">
            <Link to="/" className="text-gold-100 text-sm uppercase tracking-widest" onClick={() => setIsMenuOpen(false)}>Markets</Link>
            <Link to="/news" className="text-slate-400 text-sm uppercase tracking-widest" onClick={() => setIsMenuOpen(false)}>News (Locked)</Link>
            <button onClick={() => { onDonateClick(); setIsMenuOpen(false); }} className="text-left text-rose-500 text-sm uppercase tracking-widest">Donate</button>
            {user ? (
              <button onClick={() => { onLogout(); setIsMenuOpen(false); }} className="text-left text-rose-500 text-sm uppercase tracking-widest">Sign Out</button>
            ) : (
              <button onClick={() => { onLoginClick(); setIsMenuOpen(false); }} className="text-left text-gold-400 text-sm uppercase tracking-widest">Upgrade to Premium</button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

const CommodityCard: React.FC<{ 
  commodity: Commodity, 
  user: UserProfile | null, 
  onToggleFavorite: (id: string) => void 
}> = ({ commodity, user, onToggleFavorite }) => {
  const isUp = commodity.change >= 0;
  const isFavorite = user?.favorites.includes(commodity.id);
  const navigate = useNavigate();
  const hasPrice = commodity.price > 0;

  const handleCardClick = () => {
    trackEvent('COMMODITY_CLICK', { id: commodity.id, symbol: commodity.symbol });
    navigate(`/commodity/${commodity.id}`);
  };
  
  return (
    <div 
      onClick={handleCardClick}
      className={`glass-panel rounded-sm p-5 transition-all duration-500 hover:border-gold-500/40 relative overflow-hidden group cursor-pointer flex flex-col justify-between h-[160px] md:h-[200px] w-full min-w-[160px] md:min-w-0 ${isFavorite ? 'shadow-[0_0_20px_rgba(198,146,20,0.15)] border-gold-500/40' : ''}`}
    >
      <div className="flex justify-between items-start z-10">
        <div>
          <span className="text-[10px] text-slate-500 uppercase tracking-widest block mb-1">{commodity.category}</span>
          <h3 className="text-gold-100 font-serif text-lg tracking-wide group-hover:text-gold-400 transition-colors">{commodity.symbol}</h3>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(commodity.id);
          }}
          className={`p-1.5 rounded-full transition-all ${
            isFavorite ? 'text-gold-500 bg-gold-500/10' : 'text-slate-700 hover:text-gold-400'
          }`}
        >
          <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="z-10">
        <div className="text-2xl md:text-3xl font-bold text-white tracking-tight font-sans">
          {hasPrice ? (
            <>
               <span className="text-base align-top text-slate-500 mr-1">₹</span>
               {commodity.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </>
          ) : (
            <span className="text-sm text-slate-600 font-mono">LOADING...</span>
          )}
        </div>
        
        {hasPrice && (
          <div className="flex justify-between items-end mt-2">
              <div className={`flex items-center text-xs font-mono ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isUp ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
              {Math.abs(commodity.change).toFixed(2)}
              </div>
          </div>
        )}
      </div>
    </div>
  );
};

// --- VIEWS ---

const NewsFeed: React.FC<{ user: UserProfile | null, onUpgrade: () => void }> = ({ user, onUpgrade }) => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const isLocked = !user?.isPremium;

  useEffect(() => {
    trackEvent('PAGE_VIEW', { page: 'News' });
    if (!isLocked) {
      getGlobalMarketNews().then(items => setNews(items));
    }
  }, [isLocked]);

  return (
    <div className="animate-fade-in pb-24 relative">
      <div className="mb-12 border-b border-slate-800 pb-6">
        <h2 className="text-4xl font-display text-white mb-2">Global Intel</h2>
        <p className="text-xs text-gold-500 uppercase tracking-widest">Premium Market Analysis</p>
      </div>

      {isLocked ? (
        <div className="relative">
          {/* Paywall Overlay */}
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-obsidian/60 backdrop-blur-sm p-4 text-center">
             <Lock className="w-12 h-12 text-gold-500 mb-4" />
             <h3 className="text-2xl font-display text-white mb-2">Subscriber Only</h3>
             <p className="text-slate-400 text-xs mb-6 max-w-xs">Real-time news feeds and AI analysis are reserved for our premium members.</p>
             <button onClick={onUpgrade} className="bg-gold-500 text-black px-8 py-3 font-bold uppercase tracking-widest text-xs hover:bg-gold-400">
               Unlock Access
             </button>
          </div>
          
          {/* Dummy blurred content */}
          <div className="opacity-30 pointer-events-none filter blur-sm">
             {[1, 2, 3].map(i => (
                <div key={i} className="mb-8 border-l border-slate-800 pl-6">
                   <div className="h-4 w-32 bg-slate-800 mb-2"></div>
                   <div className="h-6 w-full max-w-lg bg-slate-700 mb-2"></div>
                   <div className="h-3 w-64 bg-slate-800"></div>
                </div>
             ))}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
           {news.length === 0 ? <div className="text-slate-500">Loading intel...</div> : news.map((item, idx) => (
             <div key={idx} className="border-l border-gold-500/50 pl-6 py-2">
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="block hover:opacity-80">
                  <span className="text-[10px] text-gold-500 uppercase tracking-widest">{item.source}</span>
                  <h3 className="text-lg text-white font-serif mt-1">{item.title}</h3>
                </a>
             </div>
           ))}
        </div>
      )}
    </div>
  );
}

const Dashboard: React.FC<{ 
  commodities: Commodity[]; 
  user: UserProfile | null; 
  onToggleFavorite: (id: string) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}> = ({ commodities, user, onToggleFavorite, onRefresh, isRefreshing }) => {
  
  // Disclaimer Banner
  const disclaimer = (
    <div className="bg-rose-950/20 border border-rose-900/50 p-3 mb-6 rounded-sm text-center">
      <p className="text-[9px] text-rose-400 uppercase tracking-widest">
        Disclaimer: Real Data provided via web scraping. Delays may occur. Not for trading advice.
      </p>
    </div>
  );

  return (
    <div className="animate-fade-in pb-24 min-h-[80vh]">
      {disclaimer}
      
      <div className="text-center py-6 md:py-12">
        <h2 className="text-4xl md:text-6xl font-display text-gold-gradient mb-4">Market Pulse</h2>
        <button onClick={onRefresh} disabled={isRefreshing} className="text-[10px] text-slate-500 uppercase tracking-[0.2em] hover:text-white transition-colors flex items-center justify-center gap-2 mx-auto">
          {isRefreshing ? <RefreshCw className="animate-spin w-3 h-3" /> : <RefreshCw className="w-3 h-3" />}
          {isRefreshing ? 'Syncing Real Data...' : 'Tap to Sync'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {commodities.map(commodity => (
          <CommodityCard key={commodity.id} commodity={commodity} user={user} onToggleFavorite={onToggleFavorite} />
        ))}
      </div>
      
      <div className="py-8">
        <AdUnit format="banner" />
      </div>
    </div>
  );
};

// --- MAIN APP ---

const App: React.FC = () => {
  const [commodities, setCommodities] = useState<Commodity[]>(getInitialData());
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    trackEvent('APP_LAUNCHED');
    handleRefresh(); // Fetch real data on launch
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const updated = await fetchMarketData(commodities, true);
    setCommodities(updated);
    setIsRefreshing(false);
  };

  const handleToggleFavorite = (id: string) => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    setUser(prev => {
      if (!prev) return null;
      const isFav = prev.favorites.includes(id);
      return {
        ...prev,
        favorites: isFav ? prev.favorites.filter(fid => fid !== id) : [...prev.favorites, id]
      };
    });
  };

  return (
    <HashRouter>
      <div className="min-h-screen bg-obsidian text-slate-200 font-sans selection:bg-gold-500/30 selection:text-white relative overflow-x-hidden">
        
        <Header 
          user={user} 
          onLoginClick={() => setShowLoginModal(true)} 
          onLogout={() => setUser(null)}
          onDonateClick={() => setShowDonationModal(true)}
          isRefreshing={isRefreshing}
        />
        
        <main className="max-w-7xl mx-auto md:px-6 lg:px-8 py-6 px-4">
          <Routes>
            <Route path="/" element={
              <Dashboard 
                commodities={commodities} 
                user={user} 
                onToggleFavorite={handleToggleFavorite} 
                onRefresh={handleRefresh}
                isRefreshing={isRefreshing}
              />
            } />
            <Route path="/news" element={<NewsFeed user={user} onUpgrade={() => setShowLoginModal(true)} />} />
            {/* Commodity Detail Route would go here */}
          </Routes>
        </main>

        <footer className="bg-black border-t border-slate-900 py-16 mb-[70px]">
          <div className="max-w-7xl mx-auto px-4 text-center">
             <div className="flex justify-center mb-6 opacity-30">
               <span className="font-serif font-bold text-4xl text-gold-500">Au</span>
             </div>
            <p className="text-[9px] text-slate-600 font-mono max-w-md mx-auto">
              AURUM FINANCIAL TECHNOLOGIES LTD. <br/>
              Data is scraped from public sources. We do not guarantee accuracy. Use at your own risk.
            </p>
          </div>
        </footer>

        <AdUnit format="bottom-sticky" />

        {showLoginModal && (
          <LoginModal onClose={() => setShowLoginModal(false)} onLogin={setUser} />
        )}
        
        {showDonationModal && (
          <DonationModal onClose={() => setShowDonationModal(false)} />
        )}
      </div>
    </HashRouter>
  );
};

export default App;
