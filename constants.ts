import { Translation, MobileRate, FiberRate, Pack, CustomSection, Promotion, AppContent, MeteoConfig, VisitStats } from './types';

export const TRANSLATIONS: Record<string, Translation> = {
  "ca": {
    "nav": {
      "home": "Inici",
      "packages": "Paquets",
      "fiber": "Fibra",
      "mobile": "Mòbil",
      "radio": "Ràdio",
      "contact": "Contacte",
      "configure": "Configurador",
      "features": "Avantatges",
      "faq": "Preguntes"
    },
    "hero": {
      "title": "Tenim una connexió especial",
      "subtitle": "Fibra òptica a màxima velocitat des de les Terres de l'Ebre per a tot el territori. Proximitat, confiança i la millor tecnologia.",
      "cta": "Configura la teva tarifa",
      "secondary": "Veure ofertes"
    },
    "features": {
      "title": "Per què triar eportsinternet?",
      "subtitle": "Som la teva operadora local de confiança, sense lletra petita.",
      "items": [
        {
          "title": "Proximitat",
          "description": "Atenció personalitzada i suport local. Som més que un proveïdor: som el vostre soci en connectivitat, sempre a prop quan ens necessiteu.",
          "icon": "map"
        },
        {
          "title": "Màxima Velocitat",
          "description": "Fibra òptica d'última generació per navegar sense límits i treballar sense talls.",
          "icon": "zap"
        },
        {
          "title": "Preus Transparents",
          "description": "El preu que veus és el preu que pagues. Sense sorpreses a la factura.",
          "icon": "check"
        }
      ]
    },
    "testimonials": {
      "title": "El que diuen els nostres clients",
      "subtitle": "Veïns de les Terres de l'Ebre que ja gaudeixen de la millor connexió.",
      "items": [
        {
          "name": "Marc P.",
          "location": "Tortosa",
          "text": "Per fi una companyia on m'atenen ràpid i en el meu idioma. La fibra vola!",
          "rating": 5
        },
        {
          "name": "Anna M.",
          "location": "L'Aldea",
          "text": "Vaig configurar el meu paquet amb 3 mòbils i estalvio 20€ al mes respecte a l'anterior companyia.",
          "rating": 5
        },
        {
          "name": "Joan R.",
          "location": "Roquetes",
          "text": "Servei tècnic excel·lent. Van venir a instal·lar-ho l'endemà de trucar.",
          "rating": 4
        }
      ]
    },
    "faq": {
      "title": "Preguntes Freqüents",
      "items": [
        {
          "question": "Teniu permanència?",
          "answer": "Les nostres tarifes estàndard tenen una permanència mínima de 12 mesos per cobrir la instal·lació gratuïta."
        },
        {
          "question": "Puc conservar el meu número?",
          "answer": "I tant! Gestionem la portabilitat del teu fix i mòbil gratuïtament."
        },
        {
          "question": "Fins a on arriba la vostra cobertura?",
          "answer": "Tenim xarxa pròpia de fibra i acords nacionals per a mòbil, garantint cobertura a tot el territori."
        }
      ]
    },
    "configurator": {
      "title": "Assistent de Tarifes",
      "subtitle": "Explica'ns què necessites i l'IA trobarà la millor combinació per a tu.",
      "step1": "1. Tria la teva connexió a casa",
      "step2": "2. Afegeix línies mòbils",
      "step3": "3. Resultat recomanat",
      "addMobile": "Afegir línia mòbil",
      "remove": "Eliminar",
      "calculating": "Calculant la millor opció...",
      "bestDeal": "La millor opció per a tu",
      "monthly": "al mes",
      "saving": "Estàs estalviant amb aquest paquet!",
      "noMobile": "Sense línies mòbils addicionals",
      "selectSpeed": "Selecciona velocitat",
      "unlimited": "Il·limitades",
      "summary": "Resum de la teva configuració",
      "contactToHire": "Contractar ara"
    },
    "assistant": {
      "title": "Assistent Virtual eportsinternet",
      "placeholder": "Pregunta'm: Quina fibra em recomanes per jugar?",
      "send": "Enviar",
      "typing": "Escrivint...",
      "intro": "Hola! Sóc l'assistent d'eportsinternet. Com puc ajudar-te avui a millorar la teva connexió?"
    },
    "contact": {
      "title": "Contacta amb nosaltres",
      "text": "Estem aquí per ajudar-te. Truca'ns o visita'ns.",
      "brandDescription": "Connectant les Terres de l'Ebre amb el món. Tecnología de proximitat amb el millor servei tècnic.",
      "phone": "977353735",
      "email": "hola@eportsinternet.com",
      "address": "Ctra Tortosa l'Aldea, km 2,4"
    }
  },
  "es": {
    "nav": {
      "home": "Inicio",
      "packages": "Paquetes",
      "fiber": "Fibra",
      "mobile": "Móvil",
      "radio": "Radio",
      "contact": "Contacto",
      "configure": "Configurador",
      "features": "Ventajas",
      "faq": "Preguntas"
    },
    "hero": {
      "title": "Tenemos una conexión especial",
      "subtitle": "Fibra óptica a máxima velocidad desde Terres de l'Ebre para todo el territorio. Cercanía, confianza y la mejor tecnología.",
      "cta": "Configura tu tarifa",
      "secondary": "Ver ofertas"
    },
    "features": {
      "title": "¿Por qué elegir eportsinternet?",
      "subtitle": "Somos tu operadora local de confianza, sin letra pequeña.",
      "items": [
        {
          "title": "Proximidad",
          "description": "Atención personalizada y soporte local. Somos más que un proveedor: somos vuestro socio en conectividad, siempre cerca cuando nos necesitéis.",
          "icon": "map"
        },
        {
          "title": "Máxima Velocidad",
          "description": "Fibra óptica de última generación para navegar sin límites y trabajar sin cortes.",
          "icon": "zap"
        },
        {
          "title": "Precios Transparentes",
          "description": "El precio que ves es el precio que pagas. Sin sorpresas en la factura.",
          "icon": "check"
        }
      ]
    },
    "testimonials": {
      "title": "Lo que dicen nuestros clientes",
      "subtitle": "Vecinos de las Terres de l'Ebre que ya disfrutan de la mejor conexión.",
      "items": [
        {
          "name": "Marc P.",
          "location": "Tortosa",
          "text": "Por fin una compañía donde me atienden rápido. ¡La fibra vuela!",
          "rating": 5
        },
        {
          "name": "Anna M.",
          "location": "L'Aldea",
          "text": "Configuré mi pack con 3 móviles y ahorro 20€ al mes respecto a la anterior compañía.",
          "rating": 5
        },
        {
          "name": "Joan R.",
          "location": "Roquetes",
          "text": "Servicio técnico excelente. Vinieron a instalarlo al día siguiente de llamar.",
          "rating": 4
        }
      ]
    },
    "faq": {
      "title": "Preguntas Frecuentes",
      "items": [
        {
          "question": "¿Tenéis permanencia?",
          "answer": "Nuestras tarifas estándar tienen una permanencia mínima de 12 meses para cubrir la instalación gratuita."
        },
        {
          "question": "¿Puedo conservar mi número?",
          "answer": "¡Claro! Gestionamos la portabilidad de tu fijo y móvil gratuitamente."
        },
        {
          "question": "¿Hasta dónde llega vuestra cobertura?",
          "answer": "Tenemos red propia de fibra y acuerdos nacionales para móvil, garantizando cobertura en todo el territorio."
        }
      ]
    },
    "configurator": {
      "title": "Asistente de Tarifas",
      "subtitle": "Dinos qué necesitas y la IA encontrará la mejor combinación para ti.",
      "step1": "1. Elige tu conexión en casa",
      "step2": "2. Añade líneas móviles",
      "step3": "3. Resultado recomendado",
      "addMobile": "Añadir línea móvil",
      "remove": "Eliminar",
      "calculating": "Calculando la mejor opción...",
      "bestDeal": "La mejor opción para ti",
      "monthly": "al mes",
      "saving": "¡Estás ahorrando con este paquete!",
      "noMobile": "Sin líneas móviles adicionales",
      "selectSpeed": "Selecciona velocidad",
      "unlimited": "Ilimitadas",
      "summary": "Resumen de tu configuración",
      "contactToHire": "Contratar ahora"
    },
    "assistant": {
      "title": "Asistente Virtual eportsinternet",
      "placeholder": "Pregúntame: ¿Qué fibra me recomiendas para jugar?",
      "send": "Enviar",
      "typing": "Escribiendo...",
      "intro": "¡Hola! Soy el asistente de eportsinternet. ¿Cómo puedo ayudarte hoy a mejorar tu conexión?"
    },
    "contact": {
      "title": "Contacta con nosotros",
      "text": "Estamos aquí para ayudarte. Llámanos o visítanos.",
      "brandDescription": "Conectando Terres de l'Ebre con el mundo. Tecnología de proximidad con el mejor servicio técnico.",
      "phone": "977353735",
      "email": "hola@eportsinternet.com",
      "address": "Ctra Tortosa l'Aldea, km 2,4"
    }
  }
};

export const PACKS: Pack[] = [
  {
    "id": "p1",
    "name": { ca: "Paquet Express", es: "Paquete Express" },
    "speedMb": 100,
    "mobileLines": 1,
    "mobileGbPerLine": 25,
    "hasLandline": false,
    "price": 29.90,
    "description": { ca: "Fibra 100Mb + 25GB", es: "Fibra 100Mb + 25GB" }
  },
  {
    "id": "p2",
    "name": { ca: "Paquet Econòmic", es: "Paquete Económico" },
    "speedMb": 300,
    "mobileLines": 1,
    "mobileGbPerLine": 50,
    "hasLandline": true,
    "price": 35.90,
    "description": { ca: "Fibra 300Mb + Fix + 50GB", es: "Fibra 300Mb + Fijo + 50GB" }
  },
  {
    "id": "p3",
    "name": { ca: "Paquet Extraordinària", es: "Paquete Extraordinario" },
    "speedMb": 300,
    "mobileLines": 1,
    "mobileGbPerLine": -1,
    "hasLandline": false,
    "price": 32.90,
    "description": { ca: "Fibra 300Mb + GB Il·limitats", es: "Fibra 300Mb + GB Ilimitados" }
  },
  {
    "id": "p4",
    "name": { ca: "Paquet Eficient", es: "Paquete Eficiente" },
    "speedMb": 1000,
    "mobileLines": 1,
    "mobileGbPerLine": 100,
    "hasLandline": false,
    "price": 39.90,
    "description": { ca: "Fibra 1000Mb + 100GB", es: "Fibra 1000Mb + 100GB" }
  },
  {
    "id": "p5",
    "name": { ca: "Paquet Evolutiu", es: "Paquete Evolutivo" },
    "speedMb": 1000,
    "mobileLines": 2,
    "mobileGbPerLine": 100,
    "hasLandline": false,
    "price": 46.90,
    "description": { ca: "Fibra 1000Mb + 2x 100GB", es: "Fibra 1000Mb + 2x 100GB" }
  },
  {
    "id": "p6",
    "name": { ca: "Paquet Emprenedor", es: "Paquete Emprendedor" },
    "speedMb": 600,
    "mobileLines": 1,
    "mobileGbPerLine": 150,
    "hasLandline": true,
    "price": 44.90,
    "description": { ca: "Fibra 600Mb + Centraleta + 150GB", es: "Fibra 600Mb + Centralita + 150GB" }
  }
];

export const FIBER_RATES: FiberRate[] = [
  {
    "id": "f0",
    "speedMb": 0,
    "technology": "FIBER",
    "price": 0.00,
    "name": "Sense Fibra / Sin Fibra"
  },
  {
    "id": "f1",
    "speedMb": 100,
    "technology": "FIBER",
    "price": 24.90,
    "name": "Fibra 100Mb"
  },
  {
    "id": "f2",
    "speedMb": 300,
    "technology": "FIBER",
    "price": 25.90,
    "name": "Fibra 300Mb"
  },
  {
    "id": "f4",
    "speedMb": 600,
    "technology": "FIBER",
    "price": 29.90,
    "name": "Fibra 600Mb"
  },
  {
    "id": "f3",
    "speedMb": 1000,
    "technology": "FIBER",
    "price": 32.90,
    "name": "Fibra 1000Mb"
  },
  {
    "id": "r1",
    "speedMb": 30,
    "technology": "RADIO",
    "price": 24.90,
    "name": "Radio 30Mb (Opció 1 - S.P.)",
    "description": { ca: "+ Instal·lació", es: "+ Instalación" }
  },
  {
    "id": "r2",
    "speedMb": 30,
    "technology": "RADIO",
    "price": 34.90,
    "name": "Radio 30Mb (Opció 2)",
    "description": { ca: "Instal·lació inclosa", es: "Instalación incluida" }
  }
];

export const MOBILE_RATES: MobileRate[] = [
  {
    "id": "m1",
    "gb": 3,
    "price": 5.90,
    "name": "3GB"
  },
  {
    "id": "m2",
    "gb": 50,
    "price": 7.90,
    "name": "50GB"
  },
  {
    "id": "m3",
    "gb": 100,
    "price": 9.90,
    "name": "100GB"
  },
  {
    "id": "m4",
    "gb": 200,
    "price": 15.90,
    "name": "200GB"
  },
  {
    "id": "m5",
    "gb": 350,
    "price": 23.90,
    "name": "350GB"
  }
];

export const PROMOTIONS: Promotion[] = [
  {
    id: 'promo_default',
    isActive: true,
    title: { ca: '🔥 Black Friday', es: '🔥 Black Friday' },
    text: { 
      ca: 'Contracta ara qualsevol paquet de fibra i no pagaràs fins el mes de febrer.', 
      es: 'Contrata ahora cualquier paquete de fibra y no pagarás hasta el mes de febrero.' 
    },
    startDate: new Date().toISOString(),
    endDate: new Date(new Date().setMonth(new Date().getMonth() + 3)).toISOString(),
    backgroundColor: '#000000',
    textColor: '#FFFFFF'
  }
];

// Imágenes actualizadas desde el backup
export const IMAGES = {
  "logo": "",
  "heroBg": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80",
  "footerLogo": "data:image/png;base64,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",
};

export const METEO_DEFAULT: MeteoConfig = {
  title: {
    ca: 'El Territori en directe',
    es: 'El Territorio en directo'
  },
  subtitle: {
    ca: "Connecta't a la nostra xarxa de càmeres en directe arreu del territori.",
    es: "Conéctate a nuestra red de cámaras en directo por todo el territorio."
  },
  items: [
    {
      id: 'c1',
      name: 'Tortosa (Riu Ebre)',
      url: 'https://meteo.eportsinternet.com/cameres/riu-tortosa/',
      image: 'https://images.unsplash.com/photo-1558444654-20412808c1d3?q=80&w=800&auto=format&fit=crop',
      visible: true
    },
    {
      id: 'c2',
      name: 'Pratdip',
      url: 'https://meteo.eportsinternet.com/cameres/pratdip/',
      image: 'https://images.unsplash.com/photo-1598462791838-8959f654b049?q=80&w=800&auto=format&fit=crop',
      visible: true
    },
    {
      id: 'c3',
      name: 'Cim Mont Caro',
      url: 'https://meteo.eportsinternet.com/cameres/cim-mont-caro/',
      image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop',
      visible: true
    }
  ]
};

export const INITIAL_VISITS: VisitStats[] = [
  { week: 'S 40', source: 'direct', count: 120 },
  { week: 'S 40', source: 'social', count: 45 },
  { week: 'S 40', source: 'organic', count: 80 },
  { week: 'S 40', source: 'ads', count: 30 },
  
  { week: 'S 41', source: 'direct', count: 150 },
  { week: 'S 41', source: 'social', count: 60 },
  { week: 'S 41', source: 'organic', count: 95 },
  { week: 'S 41', source: 'ads', count: 50 },

  { week: 'S 42', source: 'direct', count: 180 },
  { week: 'S 42', source: 'social', count: 90 },
  { week: 'S 42', source: 'organic', count: 110 },
  { week: 'S 42', source: 'ads', count: 40 },

  { week: 'S 43', source: 'direct', count: 160 },
  { week: 'S 43', source: 'social', count: 120 },
  { week: 'S 43', source: 'organic', count: 130 },
  { week: 'S 43', source: 'ads', count: 80 },
];

export const CUSTOM_SECTIONS: CustomSection[] = [];

export const getBestMobileRate = (gbNeeded: number): MobileRate => {
  if (gbNeeded === -1) return { id: 'custom_unlimited', gb: -1, price: 23.90, name: 'Il·limitat' };
  
  const sorted = [...MOBILE_RATES].sort((a, b) => a.price - b.price);
  const found = sorted.find(r => r.gb >= gbNeeded);
  return found || sorted[sorted.length - 1];
};
