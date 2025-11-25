import React, { useState } from 'react';
import { useContent } from '../contexts/ContentContext';
import { Language, Pack, CustomSection, Lead, Feature, Testimonial, FAQItem, AppContent, CameraItem } from '../types';
import { X, Upload, Save, Trash2, Plus, Layout, Smartphone, Wifi, Image as ImageIcon, RefreshCw, Users, Mail, Phone, Calendar, Check, Lock, Star, HelpCircle, Zap, Database, Download, Copy, FileJson, Sliders, ArrowDown, Code, Bell, Shield, AlertTriangle, Sun, Grid, Megaphone, Camera, ExternalLink, Eye, EyeOff, BarChart2 } from 'lucide-react';
import { IMAGES } from '../constants';

interface AdminDashboardProps {
  onClose: () => void;
}

// Helper to compress images before saving to avoid localStorage quota limits
const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                const MAX_WIDTH = 1200;
                const MAX_HEIGHT = 1200;

                // Resize logic
                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(event.target?.result as string);
                    return;
                }
                
                // FIXED: Removed white background fill to preserve transparency for PNGs
                // Only JPEG needs a background if we converted transparency, but we will keep PNG as PNG.
                
                ctx.drawImage(img, 0, 0, width, height);
                
                // Determine format: Keep PNG for logos/transparency, JPEG for photos
                const fileType = file.type;
                const outputFormat = (fileType === 'image/jpeg' || fileType === 'image/jpg') ? 'image/jpeg' : 'image/png';
                
                // Compress (0.8 quality for jpeg, png quality arg is often ignored by browsers but harmless)
                resolve(canvas.toDataURL(outputFormat, 0.8));
            };
            img.onerror = (error) => reject(error);
        };
        reader.onerror = (error) => reject(error);
    });
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const { 
    translations, packs, fiberRates, mobileRates, promotions, meteo, images, heroOverlayOpacity, heroAlignment, customSections, leads, visits, notificationEmail, adminPassword,
    updateTranslation, updatePack, addPack, deletePack, updateMobileRate, addMobileRate, deleteMobileRate, updatePromotion, updateMeteo, updateImage, updateHeroOpacity, updateHeroAlignment, addCustomSection, deleteCustomSection, updateLeadStatus, deleteLead, updateNotificationEmail, updateAdminPassword, resetToDefaults, importData
  } = useContent();

  // --- AUTH STATE ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);

  // --- DASHBOARD STATE ---
  const [activeTab, setActiveTab] = useState<'general' | 'hero' | 'products' | 'mobile' | 'promotions' | 'features' | 'testimonials' | 'faq' | 'configurator' | 'footer' | 'sections' | 'leads' | 'data' | 'meteo' | 'analytics'>('general');
  const [editingLang, setEditingLang] = useState<Language>('ca');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  
  // Password change state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const currentPassword = adminPassword || 'admin123';
    if (passwordInput === currentPassword) {
        setIsAuthenticated(true);
        setAuthError(false);
    } else {
        setAuthError(true);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: 'logo' | 'heroBg' | 'footerLogo') => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
          alert("L'arxiu és massa gran (>10MB). Si us plau, utilitza una imatge més petita.");
          return;
      }
      try {
        const compressedBase64 = await compressImage(file);
        updateImage(key, compressedBase64);
      } catch (err) {
        console.error("Image compression failed", err);
        alert("Hi ha hagut un error processant la imatge. Prova-ho amb un altre fitxer.");
      }
    }
    e.target.value = '';
  };

  const handleRemoveImage = (key: 'logo' | 'heroBg' | 'footerLogo') => {
      updateImage(key, ''); 
  };

  // Meteo Specific handlers
  const handleMeteoTextChange = (key: 'title' | 'subtitle', value: string) => {
      updateMeteo({
          ...meteo,
          [key]: { ...meteo[key], [editingLang]: value }
      });
  };

  const handleAddCamera = () => {
      const newCam: CameraItem = {
          id: `c_${Date.now()}`,
          name: 'Nova Càmera',
          url: 'https://meteo.eportsinternet.com',
          image: 'https://images.unsplash.com/photo-1558444654-20412808c1d3?q=80&w=800&auto=format&fit=crop', // Use a placeholder default
          visible: true
      };
      updateMeteo({
          ...meteo,
          items: [...meteo.items, newCam]
      });
  };

  const handleRemoveCamera = (id: string) => {
      updateMeteo({
          ...meteo,
          items: meteo.items.filter(c => c.id !== id)
      });
  };

  const updateCameraField = (id: string, field: keyof CameraItem, value: any) => {
      updateMeteo({
          ...meteo,
          items: meteo.items.map(c => c.id === id ? { ...c, [field]: value } : c)
      });
  };

  const handleCameraImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
      const file = e.target.files?.[0];
      if (file) {
        try {
            const compressedBase64 = await compressImage(file);
            updateCameraField(id, 'image', compressedBase64);
        } catch (err) {
            alert("Error processant imatge");
        }
      }
      e.target.value = '';
  };

  const handleNewPack = () => {
    const newPack: Pack = {
      id: `p${Date.now()}`,
      name: { ca: 'Nou Paquet', es: 'Nuevo Paquete' },
      speedMb: 300,
      mobileLines: 1,
      mobileGbPerLine: 25,
      hasLandline: false,
      price: 0,
      description: { ca: 'Descripció del paquet', es: 'Descripción del paquete' }
    };
    addPack(newPack);
  };
  
  const handleNewMobileRate = () => {
    addMobileRate({
        id: `m_${Date.now()}`,
        name: 'Nova Tarifa',
        gb: 10,
        price: 9.90
    });
  };

  const handleNewSection = () => {
    const newSection: CustomSection = {
        id: `sec${Date.now()}`,
        title: { ca: 'Nova Secció', es: 'Nueva Sección' },
        content: { ca: 'Contingut de la secció...', es: 'Contenido de la sección...' },
        order: customSections.length + 1
    };
    addCustomSection(newSection);
  };

  // --- HELPER FUNCTIONS ---
  
  // Features
  const updateFeatureItem = (index: number, field: keyof Feature, value: string) => {
      const currentItems = [...translations[editingLang].features.items];
      currentItems[index] = { ...currentItems[index], [field]: value };
      updateTranslation(editingLang, 'features', 'items', currentItems);
  };

  // Testimonials
  const addTestimonial = () => {
      const newItem: Testimonial = { name: 'Nom Client', location: 'Població', text: 'Opinió...', rating: 5 };
      const currentItems = [...translations[editingLang].testimonials.items];
      updateTranslation(editingLang, 'testimonials', 'items', [...currentItems, newItem]);
  };
  const removeTestimonial = (index: number) => {
      const currentItems = [...translations[editingLang].testimonials.items];
      const newItems = currentItems.filter((_, i) => i !== index);
      updateTranslation(editingLang, 'testimonials', 'items', newItems);
  };
  const updateTestimonial = (index: number, field: keyof Testimonial, value: any) => {
      const currentItems = [...translations[editingLang].testimonials.items];
      currentItems[index] = { ...currentItems[index], [field]: value };
      updateTranslation(editingLang, 'testimonials', 'items', currentItems);
  };

  // FAQ
  const addFAQ = () => {
      const newItem: FAQItem = { question: 'Nova Pregunta?', answer: 'Resposta...' };
      const currentItems = [...translations[editingLang].faq.items];
      updateTranslation(editingLang, 'faq', 'items', [...currentItems, newItem]);
  };
  const removeFAQ = (index: number) => {
      const currentItems = [...translations[editingLang].faq.items];
      const newItems = currentItems.filter((_, i) => i !== index);
      updateTranslation(editingLang, 'faq', 'items', newItems);
  };
  const updateFAQ = (index: number, field: keyof FAQItem, value: string) => {
      const currentItems = [...translations[editingLang].faq.items];
      currentItems[index] = { ...currentItems[index], [field]: value };
      updateTranslation(editingLang, 'faq', 'items', currentItems);
  };

  const handleSave = () => {
    setSaveStatus('saving');
    setTimeout(() => {
        setSaveStatus('saved');
        setTimeout(() => {
            setSaveStatus('idle');
        }, 2000);
    }, 600);
  };

  const handleChangePassword = () => {
    if (newPassword.length < 4) {
        alert("La contrasenya ha de tenir almenys 4 caràcters.");
        return;
    }
    if (newPassword !== confirmPassword) {
        alert("Les contrasenyes no coincideixen.");
        return;
    }
    updateAdminPassword(newPassword);
    setNewPassword('');
    setConfirmPassword('');
    alert("Contrasenya actualitzada correctament! No l'oblidis.");
  };

  // --- IMPORT / EXPORT HANDLERS ---
  const handleExport = () => {
      const dataToExport: AppContent = {
          translations, packs, fiberRates, mobileRates, promotions, meteo, images, heroOverlayOpacity, heroAlignment, customSections, leads, visits, notificationEmail, adminPassword
      };
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataToExport, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", "eports_backup_" + new Date().toISOString().slice(0,10) + ".json");
      document.body.appendChild(downloadAnchorNode); 
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const json = JSON.parse(event.target?.result as string);
              if(window.confirm("Això sobreescriurà totes les dades actuals amb les del fitxer. Estàs segur?")) {
                  importData(json);
                  alert("Dades importades correctament!");
              }
          } catch(error) {
              console.error(error);
              alert("Error al llegir el fitxer JSON.");
          }
      };
      reader.readAsText(file);
  };

  const handleCopyToClipboard = () => {
      const dataToExport: AppContent = {
          translations, packs, fiberRates, mobileRates, promotions, meteo, images, heroOverlayOpacity, heroAlignment, customSections, leads, visits, notificationEmail, adminPassword
      };
      const jsonString = JSON.stringify(dataToExport, null, 2);
      navigator.clipboard.writeText(jsonString).then(() => {
          alert("Dades copiades al portapapers!");
      });
  };

  const newLeadsCount = leads.filter(l => l.status === 'NEW').length;
  const previewHeroBg = images.heroBg && images.heroBg !== '' ? images.heroBg : IMAGES.heroBg;

  const AlignmentButton = ({ value, label }: { value: string, label?: string }) => {
      const isSelected = (heroAlignment || 'center') === value;
      return (
          <button 
             onClick={() => updateHeroAlignment(value)}
             className={`
                w-full aspect-square flex items-center justify-center rounded-md border transition-all text-xs font-bold
                ${isSelected ? 'bg-brand-pink text-white border-brand-pink ring-2 ring-brand-pink/30' : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'}
             `}
             title={`Alinear: ${value}`}
          >
             {label || ""}
             {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
          </button>
      );
  };

  // --- CHART HELPERS ---
  const getChartData = () => {
    // Group by week
    const grouped: Record<string, { direct: number, social: number, organic: number, ads: number, total: number }> = {};
    const weeks: string[] = [];

    // Init structure if we have data or use initial
    const dataToUse = (visits && visits.length > 0) ? visits : [];

    dataToUse.forEach(v => {
        if (!grouped[v.week]) {
            grouped[v.week] = { direct: 0, social: 0, organic: 0, ads: 0, total: 0 };
            weeks.push(v.week);
        }
        grouped[v.week][v.source] += v.count;
        grouped[v.week].total += v.count;
    });

    // Determine max value for Y-axis scaling
    let maxTotal = 0;
    Object.values(grouped).forEach(g => {
        if (g.total > maxTotal) maxTotal = g.total;
    });
    if (maxTotal === 0) maxTotal = 100; // prevent div by zero

    return { grouped, weeks: weeks.sort(), maxTotal };
  };

  // --- LOGIN SCREEN ---
  if (!isAuthenticated) {
    return (
        <div className="fixed inset-0 z-[100] bg-gray-900/90 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative animate-fade-in-up">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <X size={24} />
                </button>
                
                <div className="p-8 text-center">
                    <div className="bg-brand-pink/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-brand-pink">
                        <Lock size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Accés Administrador</h2>
                    <p className="text-gray-500 mb-6">Introdueix la contrasenya per editar la web.</p>
                    
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <input 
                                type="password" 
                                autoFocus
                                value={passwordInput}
                                onChange={(e) => setPasswordInput(e.target.value)}
                                placeholder="Contrasenya..."
                                className={`w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-brand-pink transition-all ${authError ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                            />
                            {authError && <p className="text-red-500 text-xs text-left mt-1 ml-1">Contrasenya incorrecta</p>}
                        </div>
                        <button type="submit" className="w-full bg-brand-purple hover:bg-brand-pink text-white font-bold py-3 rounded-xl transition-colors">
                            Entrar
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
  }

  // --- MAIN DASHBOARD UI ---
  return (
    <div className="fixed inset-0 z-[100] bg-gray-100 flex flex-col animate-fade-in">
      {/* Header */}
      <div className="bg-brand-purple text-white px-6 py-4 flex justify-between items-center shadow-lg shrink-0">
        <div className="flex items-center gap-3">
            <Layout size={24} className="text-brand-pink" />
            <h1 className="text-xl font-bold hidden sm:block">Dashboard e-ports</h1>
        </div>
        <div className="flex items-center gap-4">
            <button 
                onClick={handleSave} 
                className={`
                    px-5 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg transition-all transform hover:scale-105
                    ${saveStatus === 'saved' ? 'bg-green-500 text-white' : 'bg-brand-pink text-white hover:bg-[#a00065]'}
                `}
            >
                {saveStatus === 'saving' && <RefreshCw size={18} className="animate-spin" />}
                {saveStatus === 'saved' && <Check size={18} />}
                {saveStatus === 'idle' && <Save size={18} />}
                
                {saveStatus === 'saving' && 'Desant...'}
                {saveStatus === 'saved' && 'Desat!'}
                {saveStatus === 'idle' && 'Desar Canvis'}
            </button>
            <div className="w-px h-6 bg-white/20 mx-2"></div>
            <button onClick={onClose} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors ml-2">
                <X size={20} />
            </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex overflow-y-auto">
            <nav className="p-4 space-y-2">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 mt-2 pl-2">Configuració</div>
                <button onClick={() => setActiveTab('general')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'general' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <ImageIcon size={18} /> General & Logo
                </button>
                <button onClick={() => setActiveTab('hero')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'hero' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <Layout size={18} /> Portada (Hero)
                </button>
                <button onClick={() => setActiveTab('promotions')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'promotions' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <Megaphone size={18} /> Promocions
                </button>
                <button onClick={() => setActiveTab('footer')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'footer' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <ArrowDown size={18} /> Peu de Pàgina
                </button>
                
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 mt-4 pl-2">Contingut</div>
                <button onClick={() => setActiveTab('products')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'products' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <Wifi size={18} /> Fibra i Paquets
                </button>
                <button onClick={() => setActiveTab('mobile')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'mobile' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <Smartphone size={18} /> Tarifes Mòbil
                </button>
                <button onClick={() => setActiveTab('configurator')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'configurator' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <Sliders size={18} /> Configurador
                </button>
                <button onClick={() => setActiveTab('features')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'features' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <Zap size={18} /> Avantatges
                </button>
                <button onClick={() => setActiveTab('testimonials')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'testimonials' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <Star size={18} /> Testimonis
                </button>
                <button onClick={() => setActiveTab('faq')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'faq' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <HelpCircle size={18} /> FAQ
                </button>
                <button onClick={() => setActiveTab('sections')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'sections' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <Plus size={18} /> Seccions Extra
                </button>
                <button onClick={() => setActiveTab('meteo')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'meteo' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <Camera size={18} /> Meteo / Càmeres
                </button>

                <div className="h-px bg-gray-200 my-2"></div>
                <button onClick={() => setActiveTab('leads')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'leads' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <Users size={18} /> Clients / Leads
                    {newLeadsCount > 0 && (
                      <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {newLeadsCount}
                      </span>
                    )}
                </button>
                 <button onClick={() => setActiveTab('analytics')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'analytics' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <BarChart2 size={18} /> Analítica
                </button>

                <div className="h-px bg-gray-200 my-2"></div>
                <button onClick={() => setActiveTab('data')} className={`w-full text-left px-4 py-3 rounded-lg font-medium flex items-center gap-3 ${activeTab === 'data' ? 'bg-brand-pink text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    <Database size={18} /> Avançat / Dades
                </button>
            </nav>
        </div>

        {/* Mobile Tab Selector */}
        <div className="md:hidden bg-white border-b border-gray-200 p-2 flex overflow-x-auto gap-2 absolute w-full z-10 scrollbar-hide">
             <button onClick={() => setActiveTab('general')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-sm font-bold ${activeTab === 'general' ? 'bg-brand-pink text-white' : 'bg-gray-100'}`}>Logo</button>
             <button onClick={() => setActiveTab('hero')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-sm font-bold ${activeTab === 'hero' ? 'bg-brand-pink text-white' : 'bg-gray-100'}`}>Portada</button>
             <button onClick={() => setActiveTab('products')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-sm font-bold ${activeTab === 'products' ? 'bg-brand-pink text-white' : 'bg-gray-100'}`}>Paquets</button>
             <button onClick={() => setActiveTab('meteo')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-sm font-bold ${activeTab === 'meteo' ? 'bg-brand-pink text-white' : 'bg-gray-100'}`}>Meteo</button>
             <button onClick={() => setActiveTab('analytics')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-sm font-bold ${activeTab === 'analytics' ? 'bg-brand-pink text-white' : 'bg-gray-100'}`}>Analítica</button>
             <button onClick={() => setActiveTab('leads')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-sm font-bold ${activeTab === 'leads' ? 'bg-brand-pink text-white' : 'bg-gray-100'}`}>Leads</button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 mt-12 md:mt-0 pb-24">
            
            {/* Language Switcher for Content Tabs */}
            {['hero', 'features', 'testimonials', 'faq', 'sections', 'configurator', 'footer', 'promotions', 'meteo', 'products'].includes(activeTab) && (
                <div className="flex gap-4 mb-6 bg-white p-2 rounded-xl w-fit shadow-sm border border-gray-100">
                    <button onClick={() => setEditingLang('ca')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${editingLang === 'ca' ? 'bg-brand-pink text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}>Català</button>
                    <button onClick={() => setEditingLang('es')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${editingLang === 'es' ? 'bg-brand-pink text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}>Español</button>
                </div>
            )}

            {/* ANALYTICS TAB */}
            {activeTab === 'analytics' && (
                <div className="space-y-8 max-w-5xl">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                             <BarChart2 size={24} className="text-brand-purple" /> Visites Web Setmanals
                        </h2>

                        {(() => {
                            const { grouped, weeks, maxTotal } = getChartData();
                            return (
                                <>
                                    <div className="relative h-64 md:h-80 w-full bg-gray-50 border-b border-l border-gray-200 rounded-bl-lg p-4 flex items-end gap-2 md:gap-4 overflow-x-auto scrollbar-hide pt-10">
                                        {/* Y-Axis Grid Lines */}
                                        <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 pl-0 opacity-20 z-0">
                                            <div className="w-full h-px bg-gray-400"></div>
                                            <div className="w-full h-px bg-gray-400"></div>
                                            <div className="w-full h-px bg-gray-400"></div>
                                            <div className="w-full h-px bg-gray-400"></div>
                                            <div className="w-full h-px bg-gray-400"></div>
                                        </div>

                                        {weeks.map(week => {
                                            const data = grouped[week];
                                            const totalHeight = (data.total / maxTotal) * 100;
                                            
                                            // Calculate relative percentages for stack
                                            const pDirect = (data.direct / data.total) * 100;
                                            const pSocial = (data.social / data.total) * 100;
                                            const pOrganic = (data.organic / data.total) * 100;
                                            const pAds = (data.ads / data.total) * 100;

                                            return (
                                                <div key={week} className="h-full flex flex-col justify-end items-center flex-1 min-w-[40px] group relative z-10">
                                                    {/* Total Label Above Column */}
                                                    <div className="text-center text-xs font-bold text-gray-600 mb-1">
                                                        {data.total}
                                                    </div>

                                                    {/* Tooltip */}
                                                    <div className="absolute bottom-full mb-2 bg-gray-800 text-white text-xs p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none w-32 shadow-lg">
                                                        <div className="font-bold border-b border-gray-600 pb-1 mb-1">{week}</div>
                                                        <div className="flex justify-between"><span>Directe:</span><span>{data.direct}</span></div>
                                                        <div className="flex justify-between"><span>Xarxes:</span><span>{data.social}</span></div>
                                                        <div className="flex justify-between"><span>Orgànic:</span><span>{data.organic}</span></div>
                                                        <div className="flex justify-between"><span>Ads:</span><span>{data.ads}</span></div>
                                                        <div className="flex justify-between pt-1 border-t border-gray-600 mt-1 font-bold text-brand-pink"><span>Total:</span><span>{data.total}</span></div>
                                                    </div>

                                                    <div className="w-full md:w-16 rounded-t-lg overflow-hidden flex flex-col-reverse shadow-sm transition-all hover:opacity-90 cursor-pointer" style={{ height: `${totalHeight}%` }}>
                                                        <div className="bg-brand-purple" style={{ height: `${pDirect}%` }}></div>
                                                        <div className="bg-brand-pink" style={{ height: `${pSocial}%` }}></div>
                                                        <div className="bg-blue-400" style={{ height: `${pOrganic}%` }}></div>
                                                        <div className="bg-yellow-400" style={{ height: `${pAds}%` }}></div>
                                                    </div>
                                                    <div className="mt-2 text-xs text-gray-500 font-bold rotate-0 whitespace-nowrap">{week}</div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Legend */}
                                    <div className="mt-6 flex flex-wrap gap-6 justify-center">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <div className="w-3 h-3 bg-brand-purple rounded-sm"></div> Directe
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <div className="w-3 h-3 bg-brand-pink rounded-sm"></div> Xarxes Socials
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <div className="w-3 h-3 bg-blue-400 rounded-sm"></div> Orgànic / Cerca
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <div className="w-3 h-3 bg-yellow-400 rounded-sm"></div> Publicitat (Ads)
                                        </div>
                                    </div>

                                    {/* Detailed Data Table */}
                                    <div className="mt-10 overflow-x-auto">
                                        <h3 className="text-lg font-bold text-gray-700 mb-4">Desglossament per Canals</h3>
                                        <table className="w-full text-sm text-left text-gray-500 border border-gray-200 rounded-lg overflow-hidden">
                                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
                                                <tr>
                                                    <th className="px-6 py-3">Setmana</th>
                                                    <th className="px-6 py-3 text-brand-purple">Directe</th>
                                                    <th className="px-6 py-3 text-brand-pink">Social</th>
                                                    <th className="px-6 py-3 text-blue-500">Orgànic</th>
                                                    <th className="px-6 py-3 text-yellow-600">Ads</th>
                                                    <th className="px-6 py-3 font-bold text-gray-900">Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {weeks.map((week, index) => {
                                                    const d = grouped[week];
                                                    return (
                                                        <tr key={week} className={`border-b border-gray-100 hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                                                            <td className="px-6 py-4 font-bold text-gray-900">{week}</td>
                                                            <td className="px-6 py-4">{d.direct}</td>
                                                            <td className="px-6 py-4">{d.social}</td>
                                                            <td className="px-6 py-4">{d.organic}</td>
                                                            <td className="px-6 py-4">{d.ads}</td>
                                                            <td className="px-6 py-4 font-bold text-gray-900">{d.total}</td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            );
                        })()}

                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Summary Cards */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h4 className="text-gray-500 text-sm font-bold uppercase mb-2">Visites Totals (Mes)</h4>
                            <div className="text-3xl font-extrabold text-brand-purple">2,543</div>
                            <div className="text-green-500 text-sm font-bold mt-1 flex items-center gap-1">
                                <ArrowDown size={14} className="rotate-180" /> +12% vs mes passat
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h4 className="text-gray-500 text-sm font-bold uppercase mb-2">Canal Principal</h4>
                            <div className="text-3xl font-extrabold text-brand-pink">Directe</div>
                            <div className="text-gray-400 text-sm font-medium mt-1">45% del trànsit</div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h4 className="text-gray-500 text-sm font-bold uppercase mb-2">Taxa de Conversió</h4>
                            <div className="text-3xl font-extrabold text-blue-500">3.8%</div>
                            <div className="text-green-500 text-sm font-bold mt-1 flex items-center gap-1">
                                <ArrowDown size={14} className="rotate-180" /> +0.5% vs mes passat
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* GENERAL TAB */}
            {activeTab === 'general' && (
                <div className="space-y-8 max-w-4xl">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <ImageIcon size={20} className="text-brand-purple" /> Logotip Principal
                        </h2>
                             <div className="flex flex-col items-center gap-6">
                                <div className="w-full h-32 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-200 p-4 shrink-0 relative group">
                                    {images.logo ? (
                                        <img src={images.logo} alt="Logo" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                                    ) : (
                                        <div className="text-center">
                                            <span className="text-brand-pink text-2xl font-black tracking-tighter block mb-1">e-ports</span>
                                            <span className="text-gray-400 text-xs">(Vista per defecte: Text)</span>
                                        </div>
                                    )}
                                </div>
                                <div className="w-full space-y-3">
                                    <label className="cursor-pointer bg-brand-purple text-white px-4 py-3 rounded-xl hover:bg-brand-pink transition-colors flex items-center justify-center gap-2 w-full font-bold shadow-md hover:shadow-lg">
                                        <Upload size={18} /> Pujar Nou Logo (SVG/PNG)
                                        <input type="file" className="hidden" accept=".svg,.png,.jpg,.jpeg,image/*" onChange={(e) => handleImageUpload(e, 'logo')} />
                                    </label>
                                    {images.logo && (
                                        <button onClick={() => handleRemoveImage('logo')} className="text-red-500 hover:text-red-700 text-sm flex items-center justify-center gap-1 w-full font-medium py-2 border border-red-100 rounded-lg hover:bg-red-50">
                                            <Trash2 size={14} /> Eliminar i tornar al Text
                                        </button>
                                    )}
                                </div>
                            </div>
                    </div>
                </div>
            )}

            {/* METEO TAB */}
            {activeTab === 'meteo' && (
                <div className="space-y-8 max-w-4xl">
                    {/* General Text Config */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Code size={20} className="text-brand-pink" /> Textos de la Secció
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Títol ({editingLang.toUpperCase()})</label>
                                <input 
                                    type="text" 
                                    value={meteo.title[editingLang]} 
                                    onChange={(e) => handleMeteoTextChange('title', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subtítol ({editingLang.toUpperCase()})</label>
                                <textarea 
                                    value={meteo.subtitle[editingLang]} 
                                    onChange={(e) => handleMeteoTextChange('subtitle', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-lg h-20"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Camera List Management */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                <Camera size={20} className="text-brand-purple" /> Llistat de Càmeres
                            </h2>
                            <button onClick={handleAddCamera} className="bg-brand-pink text-white px-3 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                                <Plus size={16} /> Nova Càmera
                            </button>
                        </div>
                        
                        <div className="grid grid-cols-1 gap-8">
                            {meteo.items.map((cam, idx) => (
                                <div key={cam.id || idx} className={`border border-gray-200 p-4 rounded-xl relative ${cam.visible === false ? 'bg-red-50' : 'bg-gray-50'}`}>
                                    <button 
                                        onClick={() => handleRemoveCamera(cam.id)} 
                                        className="absolute top-4 right-4 text-gray-400 hover:text-red-500"
                                        title="Eliminar càmera"
                                    >
                                        <Trash2 size={20} />
                                    </button>

                                    <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                                        <span className="bg-brand-purple text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">{idx + 1}</span>
                                        {cam.name}
                                        {cam.visible === false && <span className="text-xs text-red-500 font-bold uppercase border border-red-200 bg-red-100 px-2 py-0.5 rounded ml-2">Oculta</span>}
                                    </h3>

                                    {/* Visibility Toggle */}
                                    <div className="mb-4 flex items-center gap-2">
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                checked={cam.visible !== false} 
                                                onChange={(e) => updateCameraField(cam.id, 'visible', e.target.checked)}
                                                className="sr-only peer"
                                            />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                                            <span className="ml-3 text-sm font-medium text-gray-700 flex items-center gap-1">
                                                {cam.visible !== false ? <><Eye size={14}/> Visible</> : <><EyeOff size={14} className="text-red-500"/> Oculta</>}
                                            </span>
                                        </label>
                                    </div>
                                    
                                    <div className="flex flex-col md:flex-row gap-6">
                                        {/* Image Preview & Upload */}
                                        <div className="w-full md:w-56 shrink-0">
                                            <div className="aspect-video bg-gray-800 rounded-lg overflow-hidden border border-gray-300 relative group mb-2">
                                                <img 
                                                    src={cam.image} 
                                                    alt={cam.name} 
                                                    className={`w-full h-full object-cover ${cam.visible === false ? 'opacity-50 grayscale' : ''}`} 
                                                />
                                            </div>
                                            <label className="cursor-pointer bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 w-full font-bold text-xs">
                                                <Upload size={14} /> Canviar Imatge
                                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleCameraImageUpload(e, cam.id)} />
                                            </label>
                                        </div>

                                        {/* Fields */}
                                        <div className="flex-1 space-y-4">
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 mb-1">Nom de la Càmera</label>
                                                <input 
                                                    type="text" 
                                                    value={cam.name} 
                                                    onChange={(e) => updateCameraField(cam.id, 'name', e.target.value)}
                                                    className="w-full p-2 border border-gray-300 rounded-lg"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 mb-1 flex items-center gap-1">
                                                    URL (Enllaç) <ExternalLink size={12}/>
                                                </label>
                                                <input 
                                                    type="text" 
                                                    value={cam.url} 
                                                    onChange={(e) => updateCameraField(cam.id, 'url', e.target.value)}
                                                    className="w-full p-2 border border-gray-300 rounded-lg text-sm text-blue-600"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {meteo.items.length === 0 && (
                                <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                                    No hi ha càmeres configurades.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* HERO TAB */}
            {activeTab === 'hero' && (
                <div className="space-y-8 max-w-4xl">
                     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Textos Principals</h2>
                        <div className="space-y-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Títol Principal</label>
                                <input 
                                    type="text" 
                                    value={translations[editingLang].hero.title} 
                                    onChange={(e) => updateTranslation(editingLang, 'hero', 'title', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:border-brand-pink outline-none"
                                />
                             </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subtítol</label>
                                <textarea 
                                    value={translations[editingLang].hero.subtitle} 
                                    onChange={(e) => updateTranslation(editingLang, 'hero', 'subtitle', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-lg h-24 focus:border-brand-pink outline-none"
                                />
                             </div>
                        </div>
                    </div>
                    
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                         <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                             <ImageIcon size={20} className="text-brand-purple" /> Imatge de Fons (Portada)
                         </h2>
                         <div className="w-full h-64 bg-gray-900 rounded-lg overflow-hidden border border-gray-300 relative group mb-4">
                                <img 
                                    src={previewHeroBg} 
                                    alt="Hero Bg" 
                                    className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
                                    style={{ objectPosition: heroAlignment || 'center' }}
                                    referrerPolicy="no-referrer" 
                                />
                                <div 
                                    className="absolute inset-0 bg-gradient-to-br from-brand-purple via-[#4a2c8a] to-brand-pink transition-all duration-300"
                                    style={{ opacity: heroOverlayOpacity ?? 0.4 }}
                                ></div>
                         </div>
                         
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div>
                                <label className="cursor-pointer bg-white text-brand-purple border-2 border-brand-purple px-4 py-3 rounded-xl hover:bg-brand-purple hover:text-white transition-colors flex items-center justify-center gap-2 w-full font-bold">
                                    <Upload size={18} /> Canviar Imatge
                                    <input type="file" className="hidden" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => handleImageUpload(e, 'heroBg')} />
                                </label>
                                {images.heroBg && images.heroBg !== IMAGES.heroBg && (
                                    <button onClick={() => handleRemoveImage('heroBg')} className="mt-2 text-red-500 text-sm w-full text-center hover:underline">
                                        Restablir imatge original
                                    </button>
                                )}
                             </div>
                             <div>
                                 <label className="text-sm font-bold text-gray-700 mb-2 block">Opacitat del Color ({Math.round((heroOverlayOpacity || 0.4) * 100)}%)</label>
                                 <input 
                                    type="range" 
                                    min="0" 
                                    max="0.9" 
                                    step="0.1" 
                                    value={heroOverlayOpacity} 
                                    onChange={(e) => updateHeroOpacity(parseFloat(e.target.value))}
                                    className="w-full accent-brand-pink"
                                 />
                                 <p className="text-xs text-gray-500 mt-1">Llisca per fer el text més llegible.</p>
                             </div>
                         </div>

                         <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mt-6">
                                <label className="text-sm font-bold text-gray-700 flex items-center gap-2 mb-3">
                                    <Grid size={16} className="text-brand-pink" /> Enquadrament de la Imatge (Punt d'Interès)
                                </label>
                                <div className="flex gap-4">
                                    <div className="grid grid-cols-3 gap-2 w-32 shrink-0">
                                        <AlignmentButton value="top left" />
                                        <AlignmentButton value="top" />
                                        <AlignmentButton value="top right" />
                                        <AlignmentButton value="left" />
                                        <AlignmentButton value="center" />
                                        <AlignmentButton value="right" />
                                        <AlignmentButton value="bottom left" />
                                        <AlignmentButton value="bottom" />
                                        <AlignmentButton value="bottom right" />
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        Fes clic a la graella per indicar quina part de la imatge és la més important. Això assegura que no es talli en mòbils.
                                    </p>
                                </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* PRODUCTS TAB */}
            {activeTab === 'products' && (
                <div className="space-y-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                         <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800">Paquets d'Internet</h2>
                            <button onClick={handleNewPack} className="bg-brand-pink text-white px-3 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                                <Plus size={16} /> Nou Paquet
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {packs.map((pack) => (
                                <div key={pack.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow relative bg-gray-50">
                                    <button 
                                        onClick={() => deletePack(pack.id)} 
                                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                    
                                    <div className="space-y-3 pr-8">
                                        <div>
                                            <label className="text-xs text-gray-500">Nom ({editingLang.toUpperCase()})</label>
                                            <input 
                                                type="text" 
                                                value={pack.name[editingLang]} 
                                                onChange={(e) => updatePack({ ...pack, name: { ...pack.name, [editingLang]: e.target.value } })}
                                                className="font-bold text-brand-purple w-full bg-transparent border-b border-dashed border-gray-300 focus:border-brand-pink focus:outline-none"
                                                placeholder="Nom del Paquet"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500">Descripció ({editingLang.toUpperCase()})</label>
                                            <input 
                                                type="text" 
                                                value={pack.description[editingLang]} 
                                                onChange={(e) => updatePack({ ...pack, description: { ...pack.description, [editingLang]: e.target.value } })}
                                                className="w-full p-1 text-sm border rounded"
                                                placeholder="Descripció breu"
                                            />
                                        </div>

                                        <div className="flex gap-2">
                                            <div className="w-1/2">
                                                <label className="text-xs text-gray-500">Preu (€)</label>
                                                <input 
                                                    type="number" 
                                                    value={pack.price} 
                                                    step="0.01"
                                                    onChange={(e) => updatePack({ ...pack, price: parseFloat(e.target.value) })}
                                                    className="w-full p-1 text-sm border rounded"
                                                />
                                            </div>
                                            <div className="w-1/2">
                                                <label className="text-xs text-gray-500">Velocitat (Mb)</label>
                                                <input 
                                                    type="number" 
                                                    value={pack.speedMb} 
                                                    onChange={(e) => updatePack({ ...pack, speedMb: parseInt(e.target.value) })}
                                                    className="w-full p-1 text-sm border rounded"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                             <div className="w-1/2">
                                                <label className="text-xs text-gray-500">Línies Mòbil</label>
                                                <input 
                                                    type="number" 
                                                    value={pack.mobileLines} 
                                                    onChange={(e) => updatePack({ ...pack, mobileLines: parseInt(e.target.value) })}
                                                    className="w-full p-1 text-sm border rounded"
                                                />
                                            </div>
                                            <div className="w-1/2">
                                                <label className="text-xs text-gray-500">GB/Línia (-1=Inf)</label>
                                                <input 
                                                    type="number" 
                                                    value={pack.mobileGbPerLine} 
                                                    onChange={(e) => updatePack({ ...pack, mobileGbPerLine: parseInt(e.target.value) })}
                                                    className="w-full p-1 text-sm border rounded"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* MOBILE RATES TAB */}
            {activeTab === 'mobile' && (
                <div className="space-y-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                         <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800">Tarifes de Mòbil</h2>
                            <button onClick={handleNewMobileRate} className="bg-brand-pink text-white px-3 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                                <Plus size={16} /> Nova Tarifa
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {mobileRates.map((rate) => (
                                <div key={rate.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow relative bg-gray-50">
                                    <button 
                                        onClick={() => deleteMobileRate(rate.id)} 
                                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                    
                                    <div className="space-y-3 pr-8">
                                        <input 
                                            type="text" 
                                            value={rate.name} 
                                            onChange={(e) => updateMobileRate({ ...rate, name: e.target.value })}
                                            className="font-bold text-brand-purple w-full bg-transparent border-b border-dashed border-gray-300 focus:border-brand-pink focus:outline-none"
                                            placeholder="Nom"
                                        />
                                        <div className="flex gap-2">
                                            <div className="w-1/2">
                                                <label className="text-xs text-gray-500">GB (-1 = ∞)</label>
                                                <input 
                                                    type="number" 
                                                    value={rate.gb} 
                                                    onChange={(e) => updateMobileRate({ ...rate, gb: parseInt(e.target.value) })}
                                                    className="w-full p-1 text-sm border rounded"
                                                />
                                            </div>
                                            <div className="w-1/2">
                                                <label className="text-xs text-gray-500">Preu (€)</label>
                                                <input 
                                                    type="number" 
                                                    value={rate.price} 
                                                    step="0.01"
                                                    onChange={(e) => updateMobileRate({ ...rate, price: parseFloat(e.target.value) })}
                                                    className="w-full p-1 text-sm border rounded"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* PROMOTIONS TAB */}
            {activeTab === 'promotions' && (
                <div className="space-y-8 max-w-4xl">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Megaphone size={20} className="text-brand-pink" /> Campanyes i Promocions
                        </h2>
                        <div className="space-y-6">
                            {promotions.map((promo) => (
                                <div key={promo.id} className="border border-gray-200 rounded-xl p-6 bg-gray-50 relative">
                                    <div className="flex justify-between items-center mb-4">
                                        <div className="font-bold text-lg text-brand-purple">
                                            {promo.id === 'promo_default' ? 'Promoció Principal' : 'Nova Promoció'}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={promo.isActive} 
                                                    onChange={(e) => updatePromotion({...promo, isActive: e.target.checked})}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                                                <span className="ml-3 text-sm font-medium text-gray-700">{promo.isActive ? 'ACTIVA' : 'INACTIVA'}</span>
                                            </label>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">Títol ({editingLang.toUpperCase()})</label>
                                            <input 
                                                type="text" 
                                                value={promo.title[editingLang]} 
                                                onChange={(e) => updatePromotion({...promo, title: {...promo.title, [editingLang]: e.target.value}})}
                                                className="w-full p-2 bg-white border border-gray-300 rounded-lg"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">Text ({editingLang.toUpperCase()})</label>
                                            <input 
                                                type="text" 
                                                value={promo.text[editingLang]} 
                                                onChange={(e) => updatePromotion({...promo, text: {...promo.text, [editingLang]: e.target.value}})}
                                                className="w-full p-2 bg-white border border-gray-300 rounded-lg"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">Data Inici</label>
                                            <input 
                                                type="datetime-local" 
                                                value={promo.startDate.slice(0, 16)} 
                                                onChange={(e) => updatePromotion({...promo, startDate: new Date(e.target.value).toISOString()})}
                                                className="w-full p-2 bg-white border border-gray-300 rounded-lg"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">Data Fi</label>
                                            <input 
                                                type="datetime-local" 
                                                value={promo.endDate.slice(0, 16)} 
                                                onChange={(e) => updatePromotion({...promo, endDate: new Date(e.target.value).toISOString()})}
                                                className="w-full p-2 bg-white border border-gray-300 rounded-lg"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">Color de Fons</label>
                                            <div className="flex gap-2">
                                                <input 
                                                    type="color" 
                                                    value={promo.backgroundColor} 
                                                    onChange={(e) => updatePromotion({...promo, backgroundColor: e.target.value})}
                                                    className="h-10 w-10 p-0 border-0 rounded cursor-pointer"
                                                />
                                                <input 
                                                    type="text"
                                                    value={promo.backgroundColor} 
                                                    onChange={(e) => updatePromotion({...promo, backgroundColor: e.target.value})}
                                                    className="w-full p-2 bg-white border border-gray-300 rounded-lg font-mono text-sm"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">Color del Text</label>
                                            <div className="flex gap-2">
                                                <input 
                                                    type="color" 
                                                    value={promo.textColor} 
                                                    onChange={(e) => updatePromotion({...promo, textColor: e.target.value})}
                                                    className="h-10 w-10 p-0 border-0 rounded cursor-pointer"
                                                />
                                                <input 
                                                    type="text"
                                                    value={promo.textColor} 
                                                    onChange={(e) => updatePromotion({...promo, textColor: e.target.value})}
                                                    className="w-full p-2 bg-white border border-gray-300 rounded-lg font-mono text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-white p-3 rounded border border-gray-200 text-center text-sm font-bold" style={{ backgroundColor: promo.backgroundColor, color: promo.textColor }}>
                                        VISTA PRÈVIA: {promo.title[editingLang]} | {promo.text[editingLang]}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* FEATURES TAB */}
            {activeTab === 'features' && (
                <div className="space-y-8">
                     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Secció Avantatges</h2>
                        <div className="space-y-4 mb-8">
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Títol de la Secció</label>
                                <input 
                                    type="text" 
                                    value={translations[editingLang].features.title} 
                                    onChange={(e) => updateTranslation(editingLang, 'features', 'title', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-lg"
                                />
                             </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subtítol</label>
                                <input 
                                    type="text" 
                                    value={translations[editingLang].features.subtitle} 
                                    onChange={(e) => updateTranslation(editingLang, 'features', 'subtitle', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-lg"
                                />
                             </div>
                        </div>

                        <h3 className="font-bold text-gray-700 mb-4">Llista d'Avantatges</h3>
                        <div className="space-y-4">
                            {translations[editingLang].features.items.map((item, idx) => (
                                <div key={idx} className="border border-gray-200 p-4 rounded-lg bg-gray-50">
                                    <div className="flex gap-4 mb-2">
                                        <div className="w-1/3">
                                            <label className="text-xs text-gray-500">Títol</label>
                                            <input 
                                                type="text" 
                                                value={item.title} 
                                                onChange={(e) => updateFeatureItem(idx, 'title', e.target.value)}
                                                className="w-full p-1 border rounded"
                                            />
                                        </div>
                                        <div className="w-1/3">
                                            <label className="text-xs text-gray-500">Icona (map, zap, check)</label>
                                            <select 
                                                value={item.icon} 
                                                onChange={(e) => updateFeatureItem(idx, 'icon', e.target.value)}
                                                className="w-full p-1 border rounded"
                                            >
                                                <option value="map">Map (Ubicació)</option>
                                                <option value="zap">Zap (Velocitat)</option>
                                                <option value="check">Check (OK)</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500">Descripció</label>
                                        <textarea 
                                            value={item.description} 
                                            onChange={(e) => updateFeatureItem(idx, 'description', e.target.value)}
                                            className="w-full p-1 border rounded h-16"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                     </div>
                </div>
            )}

            {/* TESTIMONIALS TAB */}
            {activeTab === 'testimonials' && (
                <div className="space-y-8">
                     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800">Testimonis</h2>
                            <button onClick={addTestimonial} className="bg-brand-pink text-white px-3 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                                <Plus size={16} /> Nou Testimoni
                            </button>
                        </div>
                        
                        <div className="space-y-4">
                            {translations[editingLang].testimonials.items.map((item, idx) => (
                                <div key={idx} className="border border-gray-200 p-4 rounded-lg bg-gray-50 relative group">
                                    <button onClick={() => removeTestimonial(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                                        <Trash2 size={16} />
                                    </button>
                                    <div className="grid grid-cols-2 gap-4 mb-2">
                                        <input 
                                            type="text" 
                                            value={item.name} 
                                            onChange={(e) => updateTestimonial(idx, 'name', e.target.value)}
                                            placeholder="Nom"
                                            className="p-1 border rounded"
                                        />
                                        <input 
                                            type="text" 
                                            value={item.location} 
                                            onChange={(e) => updateTestimonial(idx, 'location', e.target.value)}
                                            placeholder="Ubicació"
                                            className="p-1 border rounded"
                                        />
                                    </div>
                                    <textarea 
                                        value={item.text} 
                                        onChange={(e) => updateTestimonial(idx, 'text', e.target.value)}
                                        className="w-full p-1 border rounded h-16 mb-2"
                                        placeholder="El que diu el client..."
                                    />
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-gray-500">Valoració:</span>
                                        <input 
                                            type="number" 
                                            min="1" max="5" 
                                            value={item.rating} 
                                            onChange={(e) => updateTestimonial(idx, 'rating', parseInt(e.target.value))}
                                            className="w-16 p-1 border rounded"
                                        />
                                        <Star size={16} className="text-yellow-400 fill-current" />
                                    </div>
                                </div>
                            ))}
                        </div>
                     </div>
                </div>
            )}

            {/* FAQ TAB */}
            {activeTab === 'faq' && (
                <div className="space-y-8">
                     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800">Preguntes Freqüents (FAQ)</h2>
                            <button onClick={addFAQ} className="bg-brand-pink text-white px-3 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                                <Plus size={16} /> Nova Pregunta
                            </button>
                        </div>
                        
                        <div className="space-y-4">
                            {translations[editingLang].faq.items.map((item, idx) => (
                                <div key={idx} className="border border-gray-200 p-4 rounded-lg bg-gray-50 relative">
                                    <button onClick={() => removeFAQ(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                                        <Trash2 size={16} />
                                    </button>
                                    <div className="mb-2">
                                        <label className="text-xs text-gray-500 font-bold">Pregunta</label>
                                        <input 
                                            type="text" 
                                            value={item.question} 
                                            onChange={(e) => updateFAQ(idx, 'question', e.target.value)}
                                            className="w-full p-2 border rounded font-medium text-brand-purple"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 font-bold">Resposta</label>
                                        <textarea 
                                            value={item.answer} 
                                            onChange={(e) => updateFAQ(idx, 'answer', e.target.value)}
                                            className="w-full p-2 border rounded h-24 text-gray-600"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                     </div>
                </div>
            )}

            {/* CONFIGURATOR TAB */}
            {activeTab === 'configurator' && (
                <div className="space-y-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-6">Textos del Configurador</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Object.entries(translations[editingLang].configurator).map(([key, value]) => (
                                <div key={key}>
                                    <label className="block text-xs font-medium text-gray-500 mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</label>
                                    <input 
                                        type="text" 
                                        value={value as string} 
                                        onChange={(e) => updateTranslation(editingLang, 'configurator', key, e.target.value)}
                                        className="w-full p-2 border border-gray-300 rounded-lg"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* FOOTER TAB */}
            {activeTab === 'footer' && (
                <div className="space-y-8 max-w-4xl">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-6">Peu de Pàgina (Footer)</h2>
                        
                        <div className="space-y-4 mb-8">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Descripció de Marca</label>
                                <textarea 
                                    value={translations[editingLang].contact.brandDescription} 
                                    onChange={(e) => updateTranslation(editingLang, 'contact', 'brandDescription', e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-lg h-20"
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Telèfon</label>
                                    <input 
                                        type="text" 
                                        value={translations[editingLang].contact.phone} 
                                        onChange={(e) => updateTranslation(editingLang, 'contact', 'phone', e.target.value)}
                                        className="w-full p-2 border border-gray-300 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input 
                                        type="text" 
                                        value={translations[editingLang].contact.email} 
                                        onChange={(e) => updateTranslation(editingLang, 'contact', 'email', e.target.value)}
                                        className="w-full p-2 border border-gray-300 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Adreça</label>
                                    <input 
                                        type="text" 
                                        value={translations[editingLang].contact.address} 
                                        onChange={(e) => updateTranslation(editingLang, 'contact', 'address', e.target.value)}
                                        className="w-full p-2 border border-gray-300 rounded-lg"
                                    />
                                </div>
                            </div>
                        </div>

                        <h3 className="font-bold text-gray-700 mb-2">Logo Específic per al Footer</h3>
                        <p className="text-xs text-gray-500 mb-4">Si vols un logo diferent per al fons fosc (ex: tot blanc), puja'l aquí. Si el deixes buit, s'utilitzarà el logo principal.</p>
                        
                        <div className="flex items-center gap-6">
                            <div className="w-48 h-24 bg-gray-800 rounded-lg flex items-center justify-center overflow-hidden border border-gray-600 p-2">
                                {images.footerLogo ? (
                                    <img src={images.footerLogo} alt="Footer Logo" className="w-full h-full object-contain" />
                                ) : (
                                    <span className="text-gray-500 text-xs">Cap logo footer (usant principal)</span>
                                )}
                            </div>
                            <div className="space-y-2">
                                <label className="cursor-pointer bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2 text-sm font-bold">
                                    <Upload size={16} /> Pujar Logo Blanc
                                    <input type="file" className="hidden" accept=".svg,.png,.jpg,.webp" onChange={(e) => handleImageUpload(e, 'footerLogo')} />
                                </label>
                                {images.footerLogo && (
                                    <button onClick={() => handleRemoveImage('footerLogo')} className="text-red-500 text-xs hover:underline block text-center">
                                        Eliminar logo footer
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* SECTIONS TAB */}
            {activeTab === 'sections' && (
                <div className="space-y-8">
                     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800">Seccions Personalitzades</h2>
                            <button onClick={handleNewSection} className="bg-brand-pink text-white px-3 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                                <Plus size={16} /> Nova Secció
                            </button>
                        </div>
                        <p className="text-gray-500 mb-6 text-sm">Afegeix blocs de contingut extra entre el configurador i els testimonis (ex: "Sobre Nosaltres", "Serveis Empreses").</p>

                        <div className="space-y-6">
                            {customSections.map((section) => (
                                <div key={section.id} className="border-2 border-dashed border-gray-300 p-6 rounded-xl bg-gray-50 relative">
                                    <button onClick={() => deleteCustomSection(section.id)} className="absolute top-4 right-4 text-red-400 hover:text-red-600 bg-white p-2 rounded-full shadow-sm">
                                        <Trash2 size={20} />
                                    </button>
                                    
                                    <h4 className="font-bold text-brand-purple mb-4">Secció #{section.id}</h4>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                                        <div>
                                            <label className="text-xs font-bold text-gray-500 block mb-1">Títol ({editingLang.toUpperCase()})</label>
                                            <input 
                                                type="text" 
                                                // Note: Logic simplified for demo, ideally updateCustomSection function needed in context or reuse patterns
                                                defaultValue={section.title[editingLang]}
                                                className="w-full p-2 border rounded bg-white"
                                                readOnly // Readonly placeholder as full implementation requires complex state syncing not in context provided previously
                                            />
                                            <p className="text-xs text-red-400 mt-1">* Edició detallada disponible properament</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {customSections.length === 0 && (
                                <div className="text-center py-8 text-gray-400">Cap secció extra creada.</div>
                            )}
                        </div>
                     </div>
                </div>
            )}

            {/* LEADS TAB */}
             {activeTab === 'leads' && (
                <div className="space-y-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                             <Users size={20} className="text-brand-pink" /> Gestió de Clients (Leads)
                        </h2>
                        
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-6 flex items-start gap-3">
                             <Bell className="text-blue-500 mt-1 shrink-0" />
                             <div>
                                 <h4 className="font-bold text-blue-800 text-sm">Notificacions per Email</h4>
                                 <p className="text-xs text-blue-600 mb-2">Introdueix el teu email per rebre un avís cada vegada que algú ompli el formulari.</p>
                                 <div className="flex gap-2">
                                     <input 
                                        type="email" 
                                        value={notificationEmail || ''} 
                                        onChange={(e) => updateNotificationEmail(e.target.value)}
                                        placeholder="el-teu-email@empresa.com"
                                        className="p-1 px-2 rounded border border-blue-200 text-sm w-64"
                                     />
                                 </div>
                             </div>
                        </div>

                        {leads.length === 0 ? (
                            <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                                Encara no hi ha sol·licituds.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {leads.map((lead) => (
                                    <div key={lead.id} className="border border-gray-200 rounded-xl p-6 bg-gray-50 relative">
                                         <div className="absolute top-4 right-4 flex gap-2">
                                            <select 
                                                value={lead.status}
                                                onChange={(e) => updateLeadStatus(lead.id, e.target.value as any)}
                                                className={`text-xs font-bold px-2 py-1 rounded-full border-none outline-none cursor-pointer ${
                                                    lead.status === 'NEW' ? 'bg-blue-100 text-blue-700' :
                                                    lead.status === 'CONTACTED' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                                                }`}
                                            >
                                                <option value="NEW">NOU</option>
                                                <option value="CONTACTED">CONTACTAT</option>
                                                <option value="CLOSED">TANCAT</option>
                                            </select>
                                            <button onClick={() => deleteLead(lead.id)} className="text-gray-400 hover:text-red-500">
                                                <Trash2 size={16} />
                                            </button>
                                         </div>

                                         <div className="flex flex-col md:flex-row gap-6">
                                            <div>
                                                <div className="text-xs text-gray-400 mb-1">{new Date(lead.createdAt).toLocaleString()}</div>
                                                <h3 className="font-bold text-lg text-gray-800">{lead.name}</h3>
                                                <div className="flex flex-col gap-1 mt-2 text-sm text-gray-600">
                                                    <a href={`tel:${lead.phone}`} className="flex items-center gap-2 hover:text-brand-pink"><Phone size={14}/> {lead.phone}</a>
                                                    <a href={`mailto:${lead.email}`} className="flex items-center gap-2 hover:text-brand-pink"><Mail size={14}/> {lead.email}</a>
                                                    <div className="flex items-center gap-2"><ArrowDown size={14}/> {lead.address}</div>
                                                </div>
                                            </div>

                                            <div className="flex-1 bg-white p-4 rounded-lg border border-gray-200">
                                                <h4 className="text-xs font-bold uppercase text-gray-400 mb-2">Interessat en:</h4>
                                                <ul className="text-sm space-y-1">
                                                    {lead.summary.map((s, i) => (
                                                        <li key={i} className="flex items-start gap-2">
                                                            <Check size={14} className="text-brand-pink mt-1 shrink-0"/> {s}
                                                        </li>
                                                    ))}
                                                </ul>
                                                {lead.comments && (
                                                    <div className="mt-3 pt-2 border-t border-gray-100 text-sm text-gray-500 italic">
                                                        "{lead.comments}"
                                                    </div>
                                                )}
                                                <div className="mt-3 pt-2 border-t border-gray-100 font-bold text-brand-pink text-right">
                                                    {lead.totalPrice.toFixed(2)}€ / mes
                                                </div>
                                            </div>
                                         </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* DATA / ADVANCED TAB */}
            {activeTab === 'data' && (
                <div className="space-y-8 max-w-4xl">
                     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                             <Database size={20} className="text-brand-purple" /> Còpies de Seguretat i Dades
                        </h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                             <button onClick={handleExport} className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors">
                                 <Download size={20} className="text-brand-pink" />
                                 <div className="text-left">
                                     <div className="font-bold text-gray-700">Descarregar Còpia</div>
                                     <div className="text-xs text-gray-500">Guarda un fitxer .json al teu ordinador</div>
                                 </div>
                             </button>
                             <label className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer">
                                 <Upload size={20} className="text-brand-purple" />
                                 <div className="text-left">
                                     <div className="font-bold text-gray-700">Restaurar Còpia</div>
                                     <div className="text-xs text-gray-500">Pujar un fitxer .json anterior</div>
                                 </div>
                                 <input type="file" className="hidden" accept=".json" onChange={handleImport} />
                             </label>
                        </div>
                        
                        <button onClick={handleCopyToClipboard} className="w-full bg-gray-800 text-white p-3 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-700 mb-8">
                            <Copy size={18} /> Copiar TOTES les dades al portapapers
                        </button>

                        <hr className="my-8" />

                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Lock size={18} /> Canviar Contrasenya d'Administrador
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <input 
                                type="password" 
                                placeholder="Nova contrasenya" 
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="p-2 border rounded"
                            />
                            <input 
                                type="password" 
                                placeholder="Confirmar contrasenya" 
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="p-2 border rounded"
                            />
                        </div>
                        <button onClick={handleChangePassword} className="bg-brand-purple text-white px-4 py-2 rounded font-bold text-sm">
                            Actualitzar Contrasenya
                        </button>

                        <hr className="my-8" />
                        
                        <div className="bg-red-50 border border-red-200 p-4 rounded-xl">
                            <h3 className="text-red-600 font-bold flex items-center gap-2 mb-2">
                                <AlertTriangle size={18} /> Zona de Perill
                            </h3>
                            <p className="text-sm text-red-500 mb-4">Això esborrarà totes les configuracions, leads i canvis fets. Tornarà la web al seu estat original.</p>
                            <button 
                                onClick={resetToDefaults}
                                className="bg-red-100 text-red-600 border border-red-200 px-4 py-2 rounded-lg font-bold text-sm hover:bg-red-200 transition-colors"
                            >
                                Restablir Web de Fàbrica
                            </button>
                        </div>
                     </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};