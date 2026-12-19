/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, Menu as MenuIcon, X, Phone, MapPin, Clock, Star, 
  ChevronRight, ArrowRight, Play, ExternalLink, Check, Plus, Minus, 
  Trash2, MessageCircle, Info, Sparkles, Award, Flame, Heart, RotateCcw, 
  Home, Utensils, Tag, Image as ImageIcon, BookOpen, Compass, Shield, Lock, Save, Edit3, ArrowLeft, LogOut
} from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  category: string;
}

type Page = 'home' | 'menu' | 'deals' | 'story' | 'gallery' | 'contact' | 'admin';

// Signature letter-by-letter typing & hover pop component
function SignatureText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`inline-flex flex-wrap ${className}`}>
      {text.split('').map((char, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.04, delay: index * 0.03 }}
          whileHover={{ y: -6, scale: 1.12, color: '#D92732' }}
          className="inline-block cursor-default transition-colors duration-200 font-['Outfit'] font-black"
          style={{ whiteSpace: char === ' ' ? 'pre' : 'normal' }}
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      ))}
    </span>
  );
}

export default function App() {
  const [introStage, setIntroStage] = useState<'logo' | 'video' | 'complete'>('logo');
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [selectedFoodModal, setSelectedFoodModal] = useState<any | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [customerForm, setCustomerForm] = useState({ name: '', phone: '', address: '', note: '' });
  const [scrolled, setScrolled] = useState(false);
  
  // Backend State & Full-Screen Admin CMS
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminLoggedIn, setAdminLoggedIn] = useState(() => {
    return sessionStorage.getItem('vip_admin_auth') === 'true';
  });
  const [adminTab, setAdminTab] = useState<'menu' | 'deals' | 'orders'>('menu');
  const [editingItem, setEditingItem] = useState<any | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    // Fetch initial data from backend API
    fetch('/api/menu').then(res => res.json()).then(data => setMenuItems(data)).catch(() => {});
    fetch('/api/deals').then(res => res.json()).then(data => setDeals(data)).catch(() => {});
    fetch('/api/orders').then(res => res.json()).then(data => setOrders(data)).catch(() => {});

    const timer = setTimeout(() => {
      setIntroStage('video');
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleVideoEnded = () => {
    setIntroStage('complete');
  };

  const skipIntro = () => {
    setIntroStage('complete');
  };

  const replayIntro = () => {
    setIntroStage('logo');
    setTimeout(() => {
      setIntroStage('video');
    }, 2000);
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const galleryImages = [
    { title: 'Storefront Entrance', image: '/assets/aistudio/unnamed__1__eae5571b.jpg' },
    { title: 'Signature Burger', image: '/src/assets/images/food_signature_burger_1797661713035.jpg' },
    { title: 'Wood-fired Pizza', image: '/src/assets/images/food_supreme_pizza_1797661713979.jpg' },
    { title: 'Feast Platter', image: '/src/assets/images/food_family_feast_deal_1797661713515.jpg' },
    { title: 'Kitchen & Vibe', image: '/src/assets/images/mustafa_hanif_story_1797661714867.jpg' },
    { title: 'Neon Dining Atmosphere', image: '/src/assets/images/hero_vip_burger_feast_1797661713027.jpg' }
  ];

  const reviews = [
    {
      name: 'Hamza Ali',
      role: 'Food Blogger',
      comment: 'VIP Setup serves the absolute best smash burgers in town! The brioche bun and juicy patty combination is out of this world.',
      rating: 5,
      date: 'Yesterday'
    },
    {
      name: 'Ayesha Khan',
      role: 'Local Guide',
      comment: 'Loved the vibrant red and yellow energy of the place. The pizza crust was perfectly crispy and cheese was exceptionally fresh.',
      rating: 5,
      date: '3 days ago'
    },
    {
      name: 'Bilal Ahmed',
      role: 'Regular Customer',
      comment: 'Mustafa Hanif really created something special here. Great food, wonderful vibes, and top-notch hospitality!',
      rating: 5,
      date: '1 week ago'
    }
  ];

  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1, image: item.image, category: item.category || 'Special' }];
    });
    setCartOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  };

  const totalCartPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredMenu = activeCategory === 'ALL' 
    ? menuItems 
    : menuItems.filter(i => i.category === activeCategory);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerForm.name || !customerForm.phone || !customerForm.address) {
      alert('Please fill in your name, phone, and delivery address.');
      return;
    }

    const orderPayload = {
      name: customerForm.name,
      phone: customerForm.phone,
      address: customerForm.address,
      items: cart,
      total: totalCartPrice
    };

    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setOrders(prev => [data.order, ...prev]);
        }
      })
      .catch(() => {});

    setOrderSuccess(true);
    setTimeout(() => {
      setCart([]);
    }, 500);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: adminPasswordInput })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setAdminLoggedIn(true);
          sessionStorage.setItem('vip_admin_auth', 'true');
          setCurrentPage('admin');
        } else {
          alert('Incorrect Password! Hint: webstudio295');
        }
      })
      .catch(() => {
        alert('Server login error');
      });
  };

  const handleAdminLogout = () => {
    setAdminLoggedIn(false);
    sessionStorage.removeItem('vip_admin_auth');
    setCurrentPage('home');
  };

  const saveMenuItem = (item: any) => {
    fetch('/api/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setMenuItems([...data.menu]);
          setEditingItem(null);
          alert('Menu item saved successfully!');
        }
      });
  };

  const deleteMenuItem = (id: string) => {
    if (confirm('Are you sure you want to delete this menu item?')) {
      fetch(`/api/menu/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setMenuItems([...data.menu]);
          }
        });
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#202020] font-sans selection:bg-[#FFC629] selection:text-[#202020]">
      
      {/* CINEMATIC INTRO ANIMATION OVERLAY */}
      <AnimatePresence>
        {introStage !== 'complete' && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[100] bg-[#202020] flex flex-col items-center justify-center overflow-hidden"
          >
            <button 
              onClick={skipIntro}
              className="absolute top-6 right-6 z-30 px-5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-full backdrop-blur transition-all border border-white/20"
            >
              Skip Intro ➔
            </button>

            {introStage === 'logo' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.05, filter: 'blur(8px)' }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="text-center space-y-4 px-4"
              >
                <div className="w-32 h-32 mx-auto drop-shadow-2xl">
                  <img 
                    src="/assets/aistudio/7cc771ea-4cdf-47f9-8257-20bf7378b9fc_7e504d2d.png" 
                    alt="VIP Setup Logo" 
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h1 className="text-4xl sm:text-6xl font-black text-white font-['Outfit'] tracking-tight">
                    VIP <span className="text-[#D92732]">SETUP</span>
                  </h1>
                  <p className="text-[#FFC629] text-sm sm:text-base font-bold uppercase tracking-widest mt-2">
                    Mustafa Hanif Brand · Good Food. Great Vibes.
                  </p>
                </div>
              </motion.div>
            )}

            {introStage === 'video' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.92, rotateX: 5 }}
                animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                style={{ perspective: 1000 }}
                className="absolute inset-0 w-full h-full flex items-center justify-center bg-black overflow-hidden"
              >
                <video 
                  ref={videoRef}
                  src="/assets/aistudio/WhatsApp_Video_2026-12-19_at_00.15.12_5777c5b6.mp4"
                  autoPlay
                  playsInline
                  muted
                  preload="auto"
                  onEnded={handleVideoEnded}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none"></div>
                <div className="absolute bottom-10 inset-x-0 text-center pointer-events-none z-20">
                  <div className="inline-flex items-center gap-2 bg-black/70 backdrop-blur-md py-3 px-8 rounded-full border border-white/20 shadow-2xl">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#FFC629] animate-ping"></div>
                    <span className="text-white text-sm font-bold tracking-wider">Entering VIP Setup... Doors Closing...</span>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP NOTIFICATION BAR */}
      <div className="bg-[#D92732] text-white text-xs sm:text-sm py-2 px-4 text-center font-medium flex items-center justify-between px-6">
        <div className="hidden sm:block"></div>
        <div className="flex items-center gap-2 mx-auto">
          <Sparkles className="w-4 h-4 text-[#FFC629] animate-pulse" />
          <span>Use code <strong>VIP100</strong> for free delivery on orders over PKR 2,000!</span>
        </div>
        <button 
          onClick={() => setCurrentPage('admin')}
          className="text-xs bg-black/30 hover:bg-black/50 text-[#FFC629] px-3 py-1 rounded-full font-bold flex items-center gap-1 transition-colors"
        >
          <Shield className="w-3.5 h-3.5" />
          Admin Portal
        </button>
      </div>

      {/* NAVBAR */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-md shadow-md py-3' : 'bg-white py-4'} border-b border-red-100`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          
          <button onClick={() => setCurrentPage('home')} className="flex items-center gap-3 group text-left">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden shadow-md transform group-hover:scale-105 transition-transform bg-neutral-900">
              <img 
                src="/assets/aistudio/7cc771ea-4cdf-47f9-8257-20bf7378b9fc_7e504d2d.png" 
                alt="VIP Setup Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              {/* Highlighted area 1: Navbar Brand Title with Signature typing & hover effect */}
              <span className="text-xl sm:text-2xl font-black tracking-tight text-[#202020] block leading-none font-['Outfit']">
                <SignatureText text="VIP SETUP" />
              </span>
              <span className="text-[10px] uppercase tracking-widest text-neutral-500 font-semibold block mt-0.5">
                Mustafa Hanif Brand
              </span>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-neutral-700">
            <button onClick={() => setCurrentPage('home')} className={`hover:text-[#D92732] transition-colors pb-1 border-b-2 ${currentPage === 'home' ? 'border-[#D92732] text-[#D92732]' : 'border-transparent'}`}>HOME</button>
            <button onClick={() => setCurrentPage('story')} className={`hover:text-[#D92732] transition-colors pb-1 border-b-2 ${currentPage === 'story' ? 'border-[#D92732] text-[#D92732]' : 'border-transparent'}`}>OUR STORY</button>
            <button onClick={() => setCurrentPage('menu')} className={`hover:text-[#D92732] transition-colors pb-1 border-b-2 ${currentPage === 'menu' ? 'border-[#D92732] text-[#D92732]' : 'border-transparent'}`}>MENU</button>
            <button onClick={() => setCurrentPage('deals')} className={`hover:text-[#D92732] transition-colors pb-1 border-b-2 ${currentPage === 'deals' ? 'border-[#D92732] text-[#D92732]' : 'border-transparent'}`}>SPECIAL DEALS</button>
            <button onClick={() => setCurrentPage('gallery')} className={`hover:text-[#D92732] transition-colors pb-1 border-b-2 ${currentPage === 'gallery' ? 'border-[#D92732] text-[#D92732]' : 'border-transparent'}`}>GALLERY</button>
            <button onClick={() => setCurrentPage('contact')} className={`hover:text-[#D92732] transition-colors pb-1 border-b-2 ${currentPage === 'contact' ? 'border-[#D92732] text-[#D92732]' : 'border-transparent'}`}>CONTACT</button>
          </nav>

          <div className="flex items-center gap-3">
            <button 
              onClick={replayIntro}
              title="Replay Entrance Animation"
              className="p-2.5 rounded-xl bg-neutral-100 hover:bg-[#FFC629]/20 text-neutral-700 transition-colors hidden sm:flex items-center gap-1.5 text-xs font-bold"
            >
              <RotateCcw className="w-4 h-4 text-[#D92732]" />
              <span>Intro</span>
            </button>

            <button 
              onClick={() => setCartOpen(true)}
              className="relative p-2.5 rounded-xl bg-neutral-100 hover:bg-[#FFC629]/20 text-[#202020] transition-colors flex items-center gap-2"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 text-[#D92732]" />
              <span className="hidden sm:inline font-bold text-sm">Cart</span>
              {totalCartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#D92732] text-white font-bold text-xs w-5 h-5 rounded-full flex items-center justify-center shadow">
                  {totalCartCount}
                </span>
              )}
            </button>

            <button 
              onClick={() => setCurrentPage('menu')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#D92732] hover:bg-[#b51e27] text-white font-bold text-sm shadow-lg shadow-red-600/20 transform hover:-translate-y-0.5 transition-all"
            >
              ORDER NOW
            </button>

            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-neutral-100 text-[#202020]"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-b border-neutral-200 px-6 py-6 space-y-4 shadow-xl"
            >
              <button onClick={() => { setCurrentPage('home'); setMobileMenuOpen(false); }} className="block text-lg font-bold text-neutral-800 text-left w-full">HOME</button>
              <button onClick={() => { setCurrentPage('story'); setMobileMenuOpen(false); }} className="block text-lg font-bold text-neutral-800 text-left w-full">OUR STORY</button>
              <button onClick={() => { setCurrentPage('menu'); setMobileMenuOpen(false); }} className="block text-lg font-bold text-neutral-800 text-left w-full">MENU</button>
              <button onClick={() => { setCurrentPage('deals'); setMobileMenuOpen(false); }} className="block text-lg font-bold text-neutral-800 text-left w-full">SPECIAL DEALS</button>
              <button onClick={() => { setCurrentPage('gallery'); setMobileMenuOpen(false); }} className="block text-lg font-bold text-neutral-800 text-left w-full">GALLERY</button>
              <button onClick={() => { setCurrentPage('contact'); setMobileMenuOpen(false); }} className="block text-lg font-bold text-neutral-800 text-left w-full">CONTACT</button>
              <div className="pt-2 flex gap-3">
                <button onClick={() => { setMobileMenuOpen(false); replayIntro(); }} className="w-1/2 py-3 bg-neutral-100 text-neutral-800 font-bold rounded-xl text-sm">Replay Intro</button>
                <button onClick={() => { setCurrentPage('menu'); setMobileMenuOpen(false); }} className="w-1/2 text-center py-3 bg-[#D92732] text-white font-bold rounded-xl shadow">ORDER NOW</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* PAGE ROUTER */}
      <main>
        <AnimatePresence mode="wait">
          
          {currentPage === 'home' && (
            <motion.div key="home" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.4 }}>
              <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32 bg-gradient-to-b from-white to-[#FFF9F0]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-7 space-y-6">
                      <div className="inline-flex items-center gap-2 bg-[#FFC629]/20 border border-[#FFC629] px-4 py-1.5 rounded-full text-xs font-bold text-neutral-800 uppercase tracking-wider">
                        <Flame className="w-4 h-4 text-[#D92732]" />
                        THE VIP FOOD EXPERIENCE
                      </div>

                      {/* Highlighted area 2: Main Hero Heading with Signature typing & hover effect */}
                      <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-[#202020] font-['Outfit'] leading-[1.05]">
                        <SignatureText text="WELCOME TO" /><br />
                        <span className="text-[#D92732]">
                          <SignatureText text="VIP SETUP" />
                        </span>
                      </h1>

                      <h2 className="text-xl sm:text-2xl font-bold text-neutral-700 font-['Outfit']">
                        GOOD FOOD. GREAT VIBES. VIP EXPERIENCE.
                      </h2>
                      <p className="text-base sm:text-lg text-neutral-600 max-w-xl leading-relaxed">
                        Discover delicious flavors, unforgettable moments and a dining experience worth coming back for. Crafted with passion by Mustafa Hanif and team.
                      </p>
                      <div className="flex flex-wrap gap-4 pt-4">
                        <button onClick={() => setCurrentPage('menu')} className="px-8 py-4 bg-[#D92732] hover:bg-[#b51e27] text-white font-bold rounded-2xl shadow-xl shadow-red-600/25 flex items-center gap-3">
                          EXPLORE MENU
                          <ArrowRight className="w-5 h-5 text-[#FFC629]" />
                        </button>
                        <button onClick={() => setCurrentPage('deals')} className="px-8 py-4 bg-[#FFC629] hover:bg-[#f5bc20] text-[#202020] font-bold rounded-2xl shadow-lg flex items-center gap-3">
                          SPECIAL DEALS
                          <Tag className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="lg:col-span-5 relative">
                      <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-white border-4 border-white">
                        <img src="/src/assets/images/hero_vip_burger_feast_1797661713027.jpg" alt="VIP Setup Burger Feast" className="w-full h-[400px] sm:h-[480px] object-cover" referrerPolicy="no-referrer" />
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-6 text-white">
                          <span className="bg-[#FFC629] text-[#202020] text-xs font-black px-3 py-1 rounded-full uppercase">Signature Creation</span>
                          <h3 className="text-2xl font-black font-['Outfit'] mt-2">The Ultimate VIP Smash Burger</h3>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* FEATURED MENU */}
              <section className="py-20 bg-[#FFF9F0]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex justify-between items-end mb-12">
                    <div>
                      <span className="bg-[#D92732] text-white text-xs font-bold uppercase px-4 py-1.5 rounded-full">POPULAR PICKS</span>
                      <h2 className="text-3xl sm:text-4xl font-black text-[#202020] font-['Outfit'] mt-3">FEATURED FLAVORS</h2>
                    </div>
                    <button onClick={() => setCurrentPage('menu')} className="px-6 py-3 bg-white border border-neutral-300 font-bold rounded-xl text-sm flex items-center gap-2">
                      View Full Menu <ArrowRight className="w-4 h-4 text-[#D92732]" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {menuItems.slice(0, 3).map((item) => (
                      <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-lg border border-neutral-200 flex flex-col group">
                        <div className="relative h-52 overflow-hidden">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                          <span className="absolute bottom-3 right-3 bg-white/90 backdrop-blur text-[#D92732] font-black text-sm px-3 py-1 rounded-lg">PKR {item.price.toLocaleString()}</span>
                        </div>
                        <div className="p-6 flex flex-col flex-grow justify-between space-y-4">
                          <div>
                            <span className="text-xs font-semibold uppercase text-neutral-400">{item.category}</span>
                            <h3 className="text-xl font-bold text-[#202020] font-['Outfit'] mt-1">{item.name}</h3>
                            <p className="text-neutral-600 text-sm mt-2 line-clamp-2">{item.description}</p>
                          </div>
                          <button onClick={() => addToCart(item)} className="w-full py-3 bg-[#D92732] hover:bg-[#b51e27] text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-2">
                            <Plus className="w-4 h-4 text-[#FFC629]" /> Add to Cart
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {currentPage === 'menu' && (
            <motion.div key="menu" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.4 }} className="py-12 bg-[#FFF9F0] min-h-screen">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
                  <span className="bg-[#D92732] text-white text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full">COMPLETE CATALOG</span>
                  <h1 className="text-4xl sm:text-6xl font-black text-[#202020] font-['Outfit']">VIP SETUP MENU</h1>
                  <p className="text-neutral-600 text-base">Explore our signature smash burgers, wood-fired pizzas, fast food platters, and refreshing drinks.</p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
                    {['ALL', 'BURGERS', 'PIZZA', 'FAST FOOD', 'SIDES', 'DRINKS'].map((category) => (
                      <button key={category} onClick={() => setActiveCategory(category)} className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${activeCategory === category ? 'bg-[#D92732] text-white shadow-md' : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'}`}>
                        {category}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {filteredMenu.map((item) => (
                    <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-lg border border-neutral-200 flex flex-col group">
                      <div className="relative h-48 overflow-hidden bg-neutral-100">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                        {item.badge && <span className="absolute top-3 left-3 bg-[#FFC629] text-[#202020] text-xs font-black px-2.5 py-1 rounded-md">{item.badge}</span>}
                        <span className="absolute bottom-3 right-3 bg-white/90 backdrop-blur text-[#D92732] font-black text-sm px-3 py-1 rounded-lg">PKR {item.price.toLocaleString()}</span>
                      </div>
                      <div className="p-6 flex flex-col flex-grow justify-between space-y-4">
                        <div>
                          <span className="text-xs font-semibold uppercase text-neutral-400">{item.category}</span>
                          <h3 className="text-xl font-bold text-[#202020] font-['Outfit'] mt-1">{item.name}</h3>
                          <p className="text-neutral-600 text-sm mt-2 line-clamp-2">{item.description}</p>
                        </div>
                        <div className="pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
                          <button onClick={() => setSelectedFoodModal(item)} className="text-xs font-bold text-neutral-600 hover:text-[#D92732]">View Details</button>
                          <button onClick={() => addToCart(item)} className="px-4 py-2 bg-[#D92732] hover:bg-[#b51e27] text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5">
                            <Plus className="w-4 h-4 text-[#FFC629]" /> Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {currentPage === 'deals' && (
            <motion.div key="deals" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.4 }} className="py-16 bg-[#D92732] text-white min-h-screen relative overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
                  <span className="bg-[#FFC629] text-[#202020] text-xs font-black uppercase px-4 py-1.5 rounded-full">LIMITED TIME OFFERS</span>
                  <h1 className="text-4xl sm:text-6xl font-black font-['Outfit']">SPECIAL DEALS</h1>
                  <p className="text-red-100 text-base">Share the joy with our specially curated family and friends combo deals at unbeatable prices.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {deals.map((deal) => (
                    <div key={deal.id} className="bg-white text-[#202020] rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between border-4 border-[#FFC629]">
                      <div className="relative h-56 overflow-hidden">
                        <img src={deal.image} alt={deal.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <span className="absolute top-4 left-4 bg-[#D92732] text-white text-xs font-black px-3 py-1.5 rounded-full">{deal.badge}</span>
                      </div>
                      <div className="p-6 flex flex-col flex-grow justify-between space-y-4">
                        <div>
                          <h3 className="text-2xl font-black font-['Outfit'] text-[#202020]">{deal.title}</h3>
                          <p className="text-neutral-600 text-sm mt-2">{deal.description}</p>
                        </div>
                        <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
                          <div>
                            <span className="text-xs text-neutral-400 line-through block">PKR {deal.originalPrice.toLocaleString()}</span>
                            <span className="text-xl font-black text-[#D92732] font-['Outfit']">PKR {deal.price.toLocaleString()}</span>
                          </div>
                          <button onClick={() => addToCart(deal)} className="px-5 py-2.5 bg-[#D92732] hover:bg-[#b51e27] text-white font-bold text-sm rounded-xl shadow-lg flex items-center gap-2">
                            <ShoppingBag className="w-4 h-4 text-[#FFC629]" /> Grab Deal
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {currentPage === 'story' && (
            <motion.div key="story" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.4 }} className="py-16 bg-white min-h-screen">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  <div className="lg:col-span-6 space-y-6">
                    <span className="bg-[#FFC629]/25 text-[#202020] px-3.5 py-1 rounded-lg text-xs font-bold uppercase">THE CREATOR BEHIND THE BRAND</span>
                    <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-[#202020] font-['Outfit']">THE STORY BEHIND <br /><span className="text-[#D92732]">VIP SETUP</span></h1>
                    <p className="text-neutral-600 text-lg leading-relaxed">Founded with a vision to deliver exceptional food and unparalleled customer experiences, <strong>VIP SETUP</strong> is proud to be associated with Pakistan's leading content creator and personality, <strong>Mustafa Hanif</strong>.</p>
                    <div>
                      <a href="https://www.youtube.com/@MustafaHanif" target="_blank" rel="noopener noreferrer" className="px-6 py-3.5 bg-neutral-900 hover:bg-neutral-800 text-white font-bold rounded-xl shadow inline-flex items-center gap-3">
                        <Play className="w-5 h-5 text-[#FFC629] fill-[#FFC629]" /> Watch Mustafa Hanif on YouTube <ExternalLink className="w-4 h-4 text-neutral-400" />
                      </a>
                    </div>
                  </div>
                  <div className="lg:col-span-6">
                    <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-[#FFC629]">
                      <img src="/src/assets/images/mustafa_hanif_story_1797661714867.jpg" alt="Mustafa Hanif VIP Setup Kitchen" className="w-full h-[420px] object-cover" referrerPolicy="no-referrer" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentPage === 'gallery' && (
            <motion.div key="gallery" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.4 }} className="py-16 bg-[#FFF9F0] min-h-screen">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
                  <span className="bg-[#D92732] text-white text-xs font-bold uppercase px-4 py-1.5 rounded-full">VISUAL EXPERIENCE</span>
                  <h1 className="text-4xl sm:text-6xl font-black font-['Outfit'] text-[#202020]">VIP SETUP GALLERY</h1>
                  <p className="text-neutral-600 text-base">Click any image to view in full-screen mode.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {galleryImages.map((item, index) => (
                    <div key={index} onClick={() => setLightboxImage(item.image)} className="relative h-80 rounded-2xl overflow-hidden shadow-lg group cursor-pointer bg-neutral-200">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                        <div>
                          <span className="text-xs font-bold text-[#FFC629] uppercase">VIP SETUP</span>
                          <h4 className="text-lg font-bold text-white font-['Outfit']">{item.title}</h4>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {currentPage === 'contact' && (
            <motion.div key="contact" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.4 }} className="py-16 bg-[#FFF9F0] min-h-screen">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  <div className="lg:col-span-6 space-y-6">
                    <span className="bg-[#D92732] text-white text-xs font-bold uppercase px-4 py-1.5 rounded-full">VISIT US</span>
                    <h1 className="text-4xl sm:text-6xl font-black text-[#202020] font-['Outfit']">FIND YOUR <br /><span className="text-[#D92732]">VIP SETUP</span></h1>
                    <p className="text-neutral-600 text-base leading-relaxed">Come experience the vibrant red storefront, great food, and warm hospitality in person. We are open 7 days a week!</p>
                    <div className="space-y-4 pt-2">
                      <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                        <MapPin className="w-6 h-6 text-[#D92732] shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-bold text-[#202020] font-['Outfit']">Restaurant Location</h4>
                          <p className="text-sm text-neutral-600 mt-1">Main Commercial Boulevard, VIP Setup Block, Lahore, Pakistan</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                        <Clock className="w-6 h-6 text-[#D92732] shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-bold text-[#202020] font-['Outfit']">Opening Hours</h4>
                          <p className="text-sm text-neutral-600 mt-1">Monday – Sunday: 1:00 PM – 3:00 AM</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                        <Phone className="w-6 h-6 text-[#D92732] shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-bold text-[#202020] font-['Outfit']">Contact & Reservations</h4>
                          <p className="text-sm text-neutral-600 mt-1">0306-2626261</p>
                        </div>
                      </div>
                    </div>
                    <div className="pt-4 flex flex-wrap gap-4">
                      <a href="https://wa.me/923062626261" target="_blank" rel="noopener noreferrer" className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow flex items-center gap-2">
                        <MessageCircle className="w-5 h-5 fill-white" /> Chat on WhatsApp
                      </a>
                    </div>
                  </div>
                  <div className="lg:col-span-6">
                    <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white">
                      <img src="/assets/aistudio/unnamed__1__eae5571b.jpg" alt="VIP Setup Exterior" className="w-full h-[480px] object-cover" referrerPolicy="no-referrer" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ==================== FULL-SCREEN ADMIN PORTAL ==================== */}
          {currentPage === 'admin' && (
            <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen bg-neutral-900 text-white flex flex-col">
              {/* Admin Header */}
              <div className="bg-[#202020] border-b border-neutral-800 px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#D92732] rounded-xl flex items-center justify-center">
                    <Shield className="w-6 h-6 text-[#FFC629]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold font-['Outfit']">VIP Setup Full-Screen Admin Dashboard</h2>
                    <span className="text-xs text-neutral-400">Secure Backend Management System</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <button onClick={() => setCurrentPage('home')} className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-xl text-xs font-bold flex items-center gap-1.5 text-neutral-200">
                    <ArrowLeft className="w-4 h-4" /> Back to Website
                  </button>
                  {adminLoggedIn && (
                    <button onClick={handleAdminLogout} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-xl text-xs font-bold flex items-center gap-1.5 text-white">
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  )}
                </div>
              </div>

              {!adminLoggedIn ? (
                <div className="flex-grow flex items-center justify-center p-6">
                  <div className="w-full max-w-md bg-neutral-800 p-8 rounded-3xl border border-neutral-700 shadow-2xl space-y-6 text-center">
                    <div className="w-16 h-16 bg-[#D92732]/20 text-[#D92732] rounded-2xl flex items-center justify-center mx-auto border border-[#D92732]/30">
                      <Lock className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black font-['Outfit']">Admin Portal Access</h3>
                      <p className="text-sm text-neutral-400 mt-1">Enter your password to unlock full backend control.</p>
                    </div>
                    <form onSubmit={handleAdminLogin} className="space-y-4">
                      <input 
                        type="password" 
                        required
                        placeholder="Enter Admin Password"
                        value={adminPasswordInput}
                        onChange={e => setAdminPasswordInput(e.target.value)}
                        className="w-full px-4 py-3.5 bg-neutral-900 rounded-xl border border-neutral-700 text-center text-white font-bold tracking-widest focus:outline-none focus:border-[#D92732]"
                      />
                      <button type="submit" className="w-full py-4 bg-[#D92732] hover:bg-[#b51e27] text-white font-bold rounded-xl shadow-lg transition-colors">
                        Login to Backend
                      </button>
                    </form>
                    <p className="text-xs text-neutral-500">Required password: <code className="bg-neutral-900 px-2 py-0.5 rounded text-[#FFC629] font-mono">webstudio295</code></p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col flex-grow overflow-hidden">
                  <div className="flex border-b border-neutral-800 bg-[#262626] px-8 pt-4 gap-4">
                    <button onClick={() => setAdminTab('menu')} className={`pb-3 font-bold text-sm border-b-2 px-4 ${adminTab === 'menu' ? 'border-[#FFC629] text-[#FFC629]' : 'border-transparent text-neutral-400'}`}>
                      Manage Menu ({menuItems.length})
                    </button>
                    <button onClick={() => setAdminTab('orders')} className={`pb-3 font-bold text-sm border-b-2 px-4 ${adminTab === 'orders' ? 'border-[#FFC629] text-[#FFC629]' : 'border-transparent text-neutral-400'}`}>
                      Customer Orders ({orders.length})
                    </button>
                    <button onClick={() => setAdminTab('deals')} className={`pb-3 font-bold text-sm border-b-2 px-4 ${adminTab === 'deals' ? 'border-[#FFC629] text-[#FFC629]' : 'border-transparent text-neutral-400'}`}>
                      Special Deals ({deals.length})
                    </button>
                  </div>

                  <div className="p-8 overflow-y-auto flex-grow space-y-6 bg-neutral-900">
                    {adminTab === 'menu' && (
                      <div className="max-w-5xl mx-auto space-y-6">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-xl font-['Outfit']">Restaurant Menu Catalog</h4>
                          <button onClick={() => setEditingItem({ id: 'm_' + Date.now(), name: '', category: 'BURGERS', price: 1000, description: '', image: '/src/assets/images/food_signature_burger_1797661713035.jpg' })} className="px-5 py-2.5 bg-[#D92732] hover:bg-[#b51e27] text-white text-xs font-bold rounded-xl flex items-center gap-2">
                            <Plus className="w-4 h-4" /> Add New Dish
                          </button>
                        </div>

                        {editingItem && (
                          <div className="p-6 rounded-2xl bg-neutral-800 border border-neutral-700 space-y-4">
                            <h5 className="font-bold text-sm text-[#FFC629]">Edit / Add Menu Dish</h5>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <input type="text" placeholder="Dish Name" value={editingItem.name} onChange={e => setEditingItem({ ...editingItem, name: e.target.value })} className="px-4 py-3 bg-neutral-900 rounded-xl border border-neutral-700 text-sm text-white" />
                              <select value={editingItem.category} onChange={e => setEditingItem({ ...editingItem, category: e.target.value })} className="px-4 py-3 bg-neutral-900 rounded-xl border border-neutral-700 text-sm text-white">
                                {['BURGERS', 'PIZZA', 'FAST FOOD', 'SIDES', 'DRINKS'].map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                              <input type="number" placeholder="Price (PKR)" value={editingItem.price} onChange={e => setEditingItem({ ...editingItem, price: Number(e.target.value) })} className="px-4 py-3 bg-neutral-900 rounded-xl border border-neutral-700 text-sm text-white" />
                              <input type="text" placeholder="Badge (e.g. Best Seller)" value={editingItem.badge || ''} onChange={e => setEditingItem({ ...editingItem, badge: e.target.value })} className="px-4 py-3 bg-neutral-900 rounded-xl border border-neutral-700 text-sm text-white" />
                            </div>
                            <textarea placeholder="Description" rows={2} value={editingItem.description} onChange={e => setEditingItem({ ...editingItem, description: e.target.value })} className="w-full px-4 py-3 bg-neutral-900 rounded-xl border border-neutral-700 text-sm text-white"></textarea>
                            <div className="flex justify-end gap-3">
                              <button onClick={() => setEditingItem(null)} className="px-5 py-2.5 bg-neutral-700 text-white text-xs font-bold rounded-xl">Cancel</button>
                              <button onClick={() => saveMenuItem(editingItem)} className="px-6 py-2.5 bg-[#D92732] text-white text-xs font-bold rounded-xl flex items-center gap-2"><Save className="w-4 h-4" /> Save Dish</button>
                            </div>
                          </div>
                        )}

                        <div className="space-y-3">
                          {menuItems.map(item => (
                            <div key={item.id} className="flex items-center justify-between p-4 rounded-2xl border border-neutral-800 bg-neutral-800 shadow-sm">
                              <div className="flex items-center gap-4">
                                <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover" referrerPolicy="no-referrer" />
                                <div>
                                  <h5 className="font-bold text-sm text-white">{item.name}</h5>
                                  <span className="text-xs text-neutral-400">{item.category} · PKR {item.price.toLocaleString()}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button onClick={() => setEditingItem(item)} className="p-2.5 bg-neutral-700 hover:bg-neutral-600 rounded-xl text-white"><Edit3 className="w-4 h-4" /></button>
                                <button onClick={() => deleteMenuItem(item.id)} className="p-2.5 bg-red-950 hover:bg-red-900 rounded-xl text-red-400"><Trash2 className="w-4 h-4" /></button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {adminTab === 'orders' && (
                      <div className="max-w-5xl mx-auto space-y-6">
                        <h4 className="font-bold text-xl font-['Outfit']">Customer Orders ({orders.length})</h4>
                        {orders.length === 0 ? (
                          <p className="text-sm text-neutral-500 py-12 text-center">No orders received yet.</p>
                        ) : (
                          <div className="space-y-4">
                            {orders.map(order => (
                              <div key={order.id} className="p-6 rounded-2xl border border-neutral-800 bg-neutral-800 shadow-lg space-y-3">
                                <div className="flex justify-between items-center">
                                  <span className="font-bold text-sm text-[#FFC629]">{order.id}</span>
                                  <span className="text-xs bg-emerald-950 text-emerald-400 font-bold px-3 py-1 rounded-full">{order.status}</span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-300">
                                  <p><strong>Customer:</strong> {order.name} ({order.phone})</p>
                                  <p><strong>Address:</strong> {order.address}</p>
                                  <p><strong>Date:</strong> {order.date}</p>
                                  <p><strong>Total:</strong> PKR {order.total.toLocaleString()}</p>
                                </div>
                                <div className="pt-3 border-t border-neutral-700">
                                  <span className="text-xs font-bold text-neutral-400 block mb-2">Ordered Items:</span>
                                  <div className="flex flex-wrap gap-2">
                                    {order.items?.map((it: any, idx: number) => (
                                      <span key={idx} className="text-xs bg-neutral-900 text-neutral-200 px-3 py-1.5 rounded-lg border border-neutral-700">
                                        {it.name} (x{it.quantity})
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {adminTab === 'deals' && (
                      <div className="max-w-5xl mx-auto space-y-6">
                        <h4 className="font-bold text-xl font-['Outfit']">Special Deals Management</h4>
                        <div className="space-y-3">
                          {deals.map(deal => (
                            <div key={deal.id} className="flex items-center justify-between p-4 rounded-2xl border border-neutral-800 bg-neutral-800 shadow-sm">
                              <div className="flex items-center gap-4">
                                <img src={deal.image} alt={deal.title} className="w-14 h-14 rounded-xl object-cover" referrerPolicy="no-referrer" />
                                <div>
                                  <h5 className="font-bold text-sm text-white">{deal.title}</h5>
                                  <span className="text-xs text-[#FFC629] font-bold">PKR {deal.price.toLocaleString()}</span>
                                </div>
                              </div>
                              <span className="text-xs bg-amber-950 text-amber-400 font-bold px-3 py-1 rounded-full">{deal.badge}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER */}
      {currentPage !== 'admin' && (
        <footer className="bg-[#202020] text-white pt-16 pb-12 border-t-4 border-[#FFC629]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-neutral-800">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center overflow-hidden bg-neutral-900 shadow">
                    <img src="/assets/aistudio/7cc771ea-4cdf-47f9-8257-20bf7378b9fc_7e504d2d.png" alt="Logo" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                  </div>
                  <span className="text-2xl font-black font-['Outfit'] tracking-tight">VIP <span className="text-[#D92732]">SETUP</span></span>
                </div>
                <p className="text-neutral-400 text-sm leading-relaxed max-w-sm">Good food. Great vibes. VIP experience. Associated with Mustafa Hanif.</p>
              </div>
              <div>
                <h4 className="font-bold text-[#FFC629] font-['Outfit'] mb-4 text-base">Quick Pages</h4>
                <ul className="space-y-2.5 text-sm text-neutral-400">
                  <li><button onClick={() => setCurrentPage('home')} className="hover:text-white">Home</button></li>
                  <li><button onClick={() => setCurrentPage('story')} className="hover:text-white">Our Story</button></li>
                  <li><button onClick={() => setCurrentPage('menu')} className="hover:text-white">Menu</button></li>
                  <li><button onClick={() => setCurrentPage('deals')} className="hover:text-white">Special Deals</button></li>
                  <li><button onClick={() => setCurrentPage('gallery')} className="hover:text-white">Gallery</button></li>
                  <li><button onClick={() => setCurrentPage('contact')} className="hover:text-white">Contact</button></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-[#FFC629] font-['Outfit'] mb-4 text-base">Admin Portal</h4>
                <button onClick={() => setCurrentPage('admin')} className="px-4 py-2.5 bg-[#D92732] text-white font-bold rounded-xl text-xs flex items-center gap-2">
                  <Shield className="w-4 h-4" /> Open Admin CMS
                </button>
              </div>
              <div>
                <h4 className="font-bold text-[#FFC629] font-['Outfit'] mb-4 text-base">Opening Hours</h4>
                <p className="text-sm text-neutral-400">Monday - Sunday <br /><strong className="text-white">1:00 PM – 3:00 AM</strong></p>
              </div>
            </div>
            <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500">
              <p>© {new Date().getFullYear()} VIP SETUP. All rights reserved.</p>
            </div>
          </div>
        </footer>
      )}

      {/* CART DRAWER */}
      <AnimatePresence>
        {cartOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"></motion.div>
            <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
              <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
                <div className="p-6 bg-[#202020] text-white flex items-center justify-between border-b border-neutral-800">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-[#FFC629]" />
                    <h3 className="font-bold text-lg font-['Outfit']">Your VIP Order ({totalCartCount})</h3>
                  </div>
                  <button onClick={() => setCartOpen(false)} className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white"><X className="w-6 h-6" /></button>
                </div>
                <div className="flex-grow overflow-y-auto p-6 space-y-4">
                  {cart.length === 0 ? (
                    <div className="text-center py-20 space-y-4">
                      <ShoppingBag className="w-16 h-16 text-neutral-300 mx-auto" />
                      <p className="text-neutral-500 font-medium">Your cart is currently empty.</p>
                      <button onClick={() => { setCartOpen(false); setCurrentPage('menu'); }} className="px-6 py-2.5 bg-[#D92732] text-white font-bold rounded-xl text-sm">Explore Menu</button>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 p-4 rounded-2xl bg-[#FFF9F0] border border-neutral-200">
                        <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover" referrerPolicy="no-referrer" />
                        <div className="flex-grow">
                          <h4 className="font-bold text-sm text-[#202020] font-['Outfit']">{item.name}</h4>
                          <span className="text-xs text-[#D92732] font-bold">PKR {item.price.toLocaleString()}</span>
                          <div className="flex items-center gap-3 mt-2">
                            <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 bg-white border border-neutral-300 rounded-md flex items-center justify-center font-bold text-xs">-</button>
                            <span className="text-xs font-bold">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 bg-white border border-neutral-300 rounded-md flex items-center justify-center font-bold text-xs">+</button>
                          </div>
                        </div>
                        <button onClick={() => updateQuantity(item.id, -item.quantity)} className="text-neutral-400 hover:text-[#D92732] p-2"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))
                  )}
                </div>
                {cart.length > 0 && (
                  <div className="p-6 bg-neutral-50 border-t border-neutral-200 space-y-4">
                    <div className="flex items-center justify-between text-base">
                      <span className="text-neutral-600">Subtotal:</span>
                      <span className="font-black text-[#202020] font-['Outfit']">PKR {totalCartPrice.toLocaleString()}</span>
                    </div>
                    <div className="pt-2 border-t border-neutral-200 flex items-center justify-between text-lg">
                      <span className="font-bold text-[#202020]">Total:</span>
                      <span className="font-black text-[#D92732] font-['Outfit']">PKR {totalCartPrice.toLocaleString()}</span>
                    </div>
                    <button onClick={() => { setCartOpen(false); setCheckoutModalOpen(true); }} className="w-full py-4 bg-[#D92732] hover:bg-[#b51e27] text-white font-bold rounded-xl shadow-lg text-base flex items-center justify-center gap-2">
                      Proceed to Checkout <ArrowRight className="w-5 h-5 text-[#FFC629]" />
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* CHECKOUT MODAL */}
      <AnimatePresence>
        {checkoutModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCheckoutModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"></motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden z-10 p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
                <h3 className="text-xl font-black font-['Outfit'] text-[#202020]">Complete Your VIP Order</h3>
                <button onClick={() => setCheckoutModalOpen(false)} className="p-1 rounded-lg hover:bg-neutral-100"><X className="w-6 h-6" /></button>
              </div>
              {orderSuccess ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
                  <h4 className="text-2xl font-black font-['Outfit'] text-[#202020]">Order Placed Successfully!</h4>
                  <p className="text-neutral-600 text-sm max-w-sm mx-auto">Thank you, <strong>{customerForm.name}</strong>! Your order has been sent to the VIP Setup backend admin.</p>
                  <button onClick={() => { setOrderSuccess(false); setCheckoutModalOpen(false); setCustomerForm({ name: '', phone: '', address: '', note: '' }); }} className="px-6 py-3 bg-[#D92732] text-white font-bold rounded-xl text-sm">Back to Home</button>
                </div>
              ) : (
                <form onSubmit={handleCheckoutSubmit} className="space-y-4 pt-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1">Full Name</label>
                    <input type="text" required placeholder="e.g. Ali Khan" value={customerForm.name} onChange={e => setCustomerForm({ ...customerForm, name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:outline-none focus:border-[#D92732]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1">Phone Number</label>
                    <input type="tel" required placeholder="e.g. 0300-1234567" value={customerForm.phone} onChange={e => setCustomerForm({ ...customerForm, phone: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:outline-none focus:border-[#D92732]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1">Delivery Address</label>
                    <textarea required rows={3} placeholder="House #, Street, Area, City" value={customerForm.address} onChange={e => setCustomerForm({ ...customerForm, address: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:outline-none focus:border-[#D92732]"></textarea>
                  </div>
                  <button type="submit" className="w-full py-4 bg-[#D92732] hover:bg-[#b51e27] text-white font-bold rounded-xl shadow-lg text-base">
                    Confirm & Place Order (PKR {totalCartPrice.toLocaleString()})
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FOOD DETAILS MODAL */}
      <AnimatePresence>
        {selectedFoodModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedFoodModal(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"></motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden z-10">
              <div className="relative h-64">
                <img src={selectedFoodModal.image} alt={selectedFoodModal.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <button onClick={() => setSelectedFoodModal(null)} className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="bg-[#FFC629] text-[#202020] text-xs font-bold px-3 py-1 rounded-full uppercase">{selectedFoodModal.category}</span>
                  <span className="text-xl font-black text-[#D92732] font-['Outfit']">PKR {selectedFoodModal.price.toLocaleString()}</span>
                </div>
                <h3 className="text-2xl font-black font-['Outfit'] text-[#202020]">{selectedFoodModal.name}</h3>
                <p className="text-neutral-600 text-sm leading-relaxed">{selectedFoodModal.description}</p>
                <div className="pt-4 flex items-center justify-end gap-3">
                  <button onClick={() => setSelectedFoodModal(null)} className="px-5 py-2.5 bg-neutral-100 text-neutral-700 font-bold text-sm rounded-xl">Close</button>
                  <button onClick={() => { addToCart(selectedFoodModal); setSelectedFoodModal(null); }} className="px-6 py-2.5 bg-[#D92732] hover:bg-[#b51e27] text-white font-bold text-sm rounded-xl shadow flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#FFC629]" /> Add to Cart
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightboxImage(null)} className="absolute inset-0 bg-black/80 backdrop-blur-md"></motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative max-w-4xl w-full z-10">
              <button onClick={() => setLightboxImage(null)} className="absolute -top-12 right-0 text-white hover:text-[#FFC629] p-2"><X className="w-8 h-8" /></button>
              <img src={lightboxImage} alt="Fullscreen View" className="w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl" referrerPolicy="no-referrer" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
