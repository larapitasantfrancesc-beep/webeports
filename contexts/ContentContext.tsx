

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { AppContent, ContentContextType, Language, Translation, Pack, CustomSection, Lead, MobileRate, Promotion, MeteoConfig, VisitStats } from '../types';
import { TRANSLATIONS, PACKS, FIBER_RATES, MOBILE_RATES, IMAGES, CUSTOM_SECTIONS, PROMOTIONS, METEO_DEFAULT, INITIAL_VISITS } from '../constants';

const INITIAL_CONTENT: AppContent = {
  translations: TRANSLATIONS,
  packs: PACKS,
  fiberRates: FIBER_RATES,
  mobileRates: MOBILE_RATES,
  promotions: PROMOTIONS,
  meteo: METEO_DEFAULT,
  images: IMAGES,
  heroOverlayOpacity: 0.4, // Default opacity (40%)
  heroAlignment: 'center', // Default alignment
  customSections: CUSTOM_SECTIONS,
  leads: [],
  visits: INITIAL_VISITS,
  notificationEmail: "",
  adminPassword: "admin123"
};

const STORAGE_KEY = 'app_content_v13'; // Bump version to force refresh structure

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<AppContent>(() => {
    try {
      // Try loading current version
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        
        if (!parsed || !parsed.translations) {
            throw new Error("Dades corruptes detectades");
        }

        const merged = { 
            ...INITIAL_CONTENT, 
            ...parsed,
            images: { ...IMAGES, ...parsed.images }, // Merge defaults with saved
            promotions: parsed.promotions || PROMOTIONS, // Ensure promotions exist
            meteo: parsed.meteo || METEO_DEFAULT, // Ensure meteo exists
            visits: parsed.visits || INITIAL_VISITS // Ensure visits exist
        };

        if (!merged.adminPassword) merged.adminPassword = "admin123";
        if (merged.heroOverlayOpacity === undefined) merged.heroOverlayOpacity = 0.4;
        if (!merged.heroAlignment) merged.heroAlignment = 'center';

        return merged;
      }

      // MIGRATION V12 -> V13 (Structure update)
      const oldV12 = localStorage.getItem('app_content_v12');
      if (oldV12) {
          try {
              const parsedOld = JSON.parse(oldV12);
              console.log("Migrating old data to v13...");
              return { 
                  ...INITIAL_CONTENT, 
                  ...parsedOld,
                  fiberRates: FIBER_RATES, // Force update fiber rates to new bilingual structure
                  visits: parsedOld.visits || INITIAL_VISITS,
              };
          } catch (e) { /* ignore */ }
      }

    } catch (e) {
      console.error("Error carregant dades guardades. Restablint valors per defecte.", e);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (err) { /* ignore */ }
    }
    return INITIAL_CONTENT;
  });

  const previousLeadsCount = useRef(content.leads.length);

  // --- SOUND GENERATOR (No external assets needed) ---
  const playNotificationSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      // Ding sound
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1000, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.5);
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.error("Audio play failed", e);
    }
  };

  const sendDesktopNotification = (leadName: string) => {
    if (!("Notification" in window)) return;
    
    if (Notification.permission === "granted") {
      new Notification("Nou Client Potencial! 🎉", {
        body: `${leadName} ha sol·licitat informació.`,
        icon: '/favicon.ico' // Will use default if not found
      });
    }
  };

  // --- PERSISTENCE & SYNC ---
  useEffect(() => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
        previousLeadsCount.current = content.leads.length;
    } catch (e) {
        console.error("Error saving to localStorage", e);
        // Quota check logic
        if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
             // Only alert if we haven't warned recently (1 minute debounce) to avoid loops
             const now = Date.now();
             const lastWarn = parseInt(sessionStorage.getItem('last_quota_warn') || '0');
             if (now - lastWarn > 60000) { 
                 alert("Atenció: L'espai d'emmagatzematge del navegador està ple. Les imatges poden ser massa grans o hi ha masses dades. Prova d'eliminar imatges antigues.");
                 sessionStorage.setItem('last_quota_warn', now.toString());
             }
        }
    }
  }, [content]);

  // --- CROSS-TAB SYNC LISTENER ---
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const newData: AppContent = JSON.parse(e.newValue);
          
          // Check if new leads arrived
          if (newData.leads && newData.leads.length > previousLeadsCount.current) {
            const newLead = newData.leads[0]; // Assuming new ones are at top/start
            playNotificationSound();
            sendDesktopNotification(newLead.name);
          }

          // Merge updates to keep UI in sync across tabs
          setContent(prev => ({
            ...prev,
            ...newData
          }));
          
          previousLeadsCount.current = newData.leads.length;

        } catch (err) {
          console.error("Sync error", err);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const updateTranslation = (lang: Language, section: keyof Translation, key: string, value: any) => {
    setContent(prev => ({
      ...prev,
      translations: {
        ...prev.translations,
        [lang]: {
          ...prev.translations[lang],
          [section]: {
            ...prev.translations[lang][section],
            [key]: value
          }
        }
      }
    }));
  };

  const updatePack = (pack: Pack) => {
    setContent(prev => ({
      ...prev,
      packs: prev.packs.map(p => p.id === pack.id ? pack : p)
    }));
  };

  const addPack = (pack: Pack) => {
    setContent(prev => ({
      ...prev,
      packs: [...prev.packs, pack]
    }));
  };

  const deletePack = (id: string) => {
    setContent(prev => ({
      ...prev,
      packs: prev.packs.filter(p => p.id !== id)
    }));
  };

  const updateMobileRate = (rate: MobileRate) => {
    setContent(prev => ({
      ...prev,
      mobileRates: prev.mobileRates.map(r => r.id === rate.id ? rate : r)
    }));
  };

  const addMobileRate = (rate: MobileRate) => {
    setContent(prev => ({
      ...prev,
      mobileRates: [...prev.mobileRates, rate]
    }));
  };

  const deleteMobileRate = (id: string) => {
    setContent(prev => ({
      ...prev,
      mobileRates: prev.mobileRates.filter(r => r.id !== id)
    }));
  };

  const updatePromotion = (promotion: Promotion) => {
    setContent(prev => ({
        ...prev,
        promotions: prev.promotions.map(p => p.id === promotion.id ? promotion : p).length > 0 
          ? prev.promotions.map(p => p.id === promotion.id ? promotion : p)
          : [promotion]
    }));
  };

  const updateMeteo = (config: MeteoConfig) => {
    setContent(prev => ({
      ...prev,
      meteo: config
    }));
  };

  const updateImage = (key: 'logo' | 'heroBg' | 'footerLogo', base64: string) => {
    setContent(prev => ({
      ...prev,
      images: {
        ...prev.images,
        [key]: base64
      }
    }));
  };

  const updateHeroOpacity = (opacity: number) => {
      setContent(prev => ({
          ...prev,
          heroOverlayOpacity: opacity
      }));
  };

  const updateHeroAlignment = (alignment: string) => {
      setContent(prev => ({
          ...prev,
          heroAlignment: alignment
      }));
  };

  const addCustomSection = (section: CustomSection) => {
    setContent(prev => ({
      ...prev,
      customSections: [...prev.customSections, section]
    }));
  };

  const deleteCustomSection = (id: string) => {
    setContent(prev => ({
      ...prev,
      customSections: prev.customSections.filter(s => s.id !== id)
    }));
  };

  // --- LEADS MANAGEMENT ---
  const addLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'status'>) => {
    const newLead: Lead = {
      id: `lead_${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'NEW',
      ...leadData
    };
    
    // Optimistic update
    setContent(prev => ({
      ...prev,
      leads: [newLead, ...prev.leads]
    }));
  };

  const updateLeadStatus = (id: string, status: Lead['status']) => {
    setContent(prev => ({
      ...prev,
      leads: prev.leads.map(lead => lead.id === id ? { ...lead, status } : lead)
    }));
  };

  const deleteLead = (id: string) => {
    setContent(prev => ({
      ...prev,
      leads: prev.leads.filter(lead => lead.id !== id)
    }));
  };

  const updateNotificationEmail = (email: string) => {
    setContent(prev => ({
      ...prev,
      notificationEmail: email
    }));
  };

  const updateAdminPassword = (password: string) => {
    setContent(prev => ({
      ...prev,
      adminPassword: password
    }));
  };

  const resetToDefaults = () => {
    if(window.confirm("Estàs segur que vols restablir tot el contingut original? Es perdran tots els canvis i els LEADS.")) {
        setContent(INITIAL_CONTENT);
        localStorage.removeItem(STORAGE_KEY);
        // Also clear old versions
        localStorage.removeItem('app_content_v4');
        localStorage.removeItem('app_content_v5');
        localStorage.removeItem('app_content_v6');
        localStorage.removeItem('app_content_v7');
        localStorage.removeItem('app_content_v8');
        localStorage.removeItem('app_content_v9');
        localStorage.removeItem('app_content_v10');
        localStorage.removeItem('app_content_v11');
        localStorage.removeItem('app_content_v12');
    }
  };

  const importData = (data: AppContent) => {
      if (!data || !data.translations) {
          alert("L'arxiu no sembla vàlid.");
          return;
      }
      setContent({ ...INITIAL_CONTENT, ...data });
  };

  return (
    <ContentContext.Provider value={{
      ...content,
      updateTranslation,
      updatePack,
      addPack,
      deletePack,
      updateMobileRate,
      addMobileRate,
      deleteMobileRate,
      updatePromotion,
      updateMeteo,
      updateImage,
      updateHeroOpacity,
      updateHeroAlignment,
      addCustomSection,
      deleteCustomSection,
      addLead,
      updateLeadStatus,
      deleteLead,
      updateNotificationEmail,
      updateAdminPassword,
      resetToDefaults,
      importData
    }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const context = useContext(ContentContext);
  if (!context) throw new Error('useContent must be used within a ContentProvider');
  return context;
};