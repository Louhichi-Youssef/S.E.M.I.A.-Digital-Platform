import React, { useMemo, useState, useRef } from 'react';
import { useAuth } from './AuthContext';
import {
  ArrowDownToLine, ArrowRight, Award, BarChart3, Bot, Building2, Check, CheckCircle2, ChevronDown,
  Clock, Cog, Factory, FileSpreadsheet, FileText, Globe, HelpCircle, LayoutDashboard, Leaf, Linkedin, Lock, Mail, MapPin, Menu,
  MessageSquare, Navigation, Package, Pencil, Phone, Plus, RefreshCw, Search, Send, Settings2, ShieldCheck, ShoppingBag, Sparkles, Target, Trash2, TrendingUp, Truck,
  Users, Wrench, X, AlertCircle, AlertTriangle, Upload, Loader2, Unlock,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import companyLogo from '../img/LOGO.png';
import img1 from '../img/img1.png';
import img2 from '../img/img2.png';
import img3 from '../img/img3.png';
import img4 from '../img/img4.png';
import img5 from '../img/img5.jpeg';
import img6 from '../img/img6.png';
import img7 from '../img/img7.jpeg';
import img8 from '../img/img8.jpg';
import img9Jpg from '../img/img9.jpeg';
import img9Tracteur from '../img/img9.png';
import img10 from '../img/img10.jpeg';

// Images Services SEMIA
import svcSoudure from '../img/services/soudure.jpg';
import svcReparation from '../img/services/reparation.jpg';
import svcPeinture from '../img/services/peinture.jpg';
import svcMaintenance from '../img/services/maintenance.jpg';
import img11 from '../img/img11.jpeg';
import img12 from '../img/img12.jpeg';
import img13 from '../img/img13.jpeg';

// Nouvelles images produits SEMIA
import chargeurTracteurSemia from '../img/chargeur-tracteur-semia.jpg';
import offsetDisquesRessorts from '../img/offset-disques-ressorts.jpg';
import pulveriseurPorteAtelier from '../img/pulveriseur-porte-atelier.jpg';
import pulveriseurPorteDetoure from '../img/pulveriseur-porte-detoure.jpg';
import cultivateurChiselAtelier from '../img/cultivateur-chisel-atelier.jpg';
import cultivateurChiselDetoure from '../img/cultivateur-chisel-detoure.jpg';
import cultivateursAlignementParc from '../img/cultivateurs-alignement-parc.jpg';
import charrueBrabant1 from '../img/charrue-brabant-1.jpg';
import charrueBrabantDetail from '../img/charrue-brabant-detail.jpg';

// Photos réelles de l'usine et de l'entreprise SEMIA (dédiées exclusivement à la page Entreprise & Groupe)
import aboutUs1 from '../img/about/1.jpg';
import aboutUs2 from '../img/about/2.jpg';
import aboutUs3 from '../img/about/3.jpg';
import aboutUs4 from '../img/about/4.jpg';
import aboutUs5 from '../img/about/5.jpg';
import aboutUs6 from '../img/about/6.jpg';
import aboutUs7 from '../img/about/7.jpg';
import aboutUs8 from '../img/about/8.jpg';
import aboutUs9 from '../img/about/9.jpg';
import aboutUs11 from '../img/about/11.jpg';
import aboutUs14 from '../img/about/14.jpg';


interface Piece { id: string; nom: string; matiere: string; poidsUnitaire: number; coutUnitaire: number }
interface BOMItem { pieceId: string; quantite: number }
interface Produit {
  id: string; reference: string; nom: string; categorie: string; description: string;
  dimensions: string; poids: number; matiere: string; prixVente: number; photos: string[];
  fichiersTechniques: string[]; version: string; bom: BOMItem[];
  cost: { coutMatiere: number; coutFabrication: number; coutMainOeuvre: number; coutAssemblage: number };
}
interface Devis {
  id: string; clientNom: string; clientEntreprise: string; clientEmail?: string; produitNom: string; message: string;
  statut: 'EN_ATTENTE' | 'TRAITE' | 'ACCEPTE'; createdAt: string;
}

type Lang = 'fr' | 'ar' | 'en';
type View = 'catalogue' | 'about' | 'contact' | 'services' | 'dashboard' | 'bom_admin' | 'client' | 'agent' | 'marketplace_admin' | 'chatbot_admin';

interface AgentKeyMetric { label: string; value: string; }
interface AgentResult {
  summary: string;
  insights: string[];
  keyMetrics: AgentKeyMetric[];
  warnings: string[];
}

const translations = {
  fr: {
    tagline: 'Équipements & ingénierie',
    searchPlaceholder: 'Rechercher un équipement, une référence...',
    navCatalogue: 'Catalogue produits',
    navAbout: 'Entreprise & Groupe',
    navContact: 'Contact',
    navServices: 'Services',
    navDashboard: 'Vue d’ensemble',
    navBOM: 'Nomenclatures & coûts',
    navQuotes: 'Demandes de devis',
    navClientGroup: 'Espace client',
    navAdminGroup: 'Administration',
    adminAccess: 'Accès Admin',
    adminExit: 'Quitter Admin',
    adminMode: 'Mode Admin',
    adminTitle: 'Espace Administrateur',
    location: 'Z.I. Agareb, Sfax, Tunisie',
    heroEyebrow: 'FABRIQUÉ POUR LE TERRAIN',
    heroTitle1: 'Des machines fiables.',
    heroTitle2: 'Des saisons maîtrisées.',
    heroDesc: 'Découvrez des équipements agricoles conçus et fabriqués par SEMIA à Sfax, pour accompagner chaque étape de votre travail.',
    heroCTA: 'Explorer nos équipements',
    ourRange: 'NOTRE GAMME',
    agriEquipments: 'Équipements agricoles',
    robustSolutions: 'Des solutions robustes, pensées pour durer.',
    allRanges: 'Toutes les gammes',
    indicativePrice: 'Prix indicatif',
    seeProduct: 'Voir le produit',
    requestQuote: 'Demander un devis',
    techSheet: 'Fiche technique',
    requestQuoteBtn: 'Demande devis',
    noProductFound: 'Aucun équipement trouvé',
    resetFilters: 'Réinitialiser les filtres',
    expertTitle: 'Expertise industrielle',
    expertSub: 'Un savoir-faire éprouvé depuis Sfax',
    maintTitle: 'Pièces et maintenance',
    maintSub: 'Un accompagnement dans la durée',
    listenTitle: 'À votre écoute',
    listenSub: 'Une équipe proche de vos besoins',
    designedInTunisia: 'Conçu en Tunisie',
    designedSub: 'Depuis Sfax, pour vos cultures.',
    rights: '© 2026 SEMIA · Équipements et machines industrielles & agricoles',
    aboutEyebrow: 'SAVOIR-FAIRE & EXCELLENCE INDUSTRIELLE',
    aboutTitle: 'Société SEMIA & Groupe',
    aboutHeroDesc: 'Implantée à Sfax (Tunisie), SEMIA est une entreprise de référence dans la conception, la fabrication et la distribution de machines et d’équipements agricoles & industriels haute performance.',
    statYears: '+25 ans d\'expérience',
    statYearsSub: 'D\'expertise mécanique',
    statMade: '+1500 équipements',
    statMadeSub: 'Fabriqués à Sfax',
    statLocal: '100% Ingénierie',
    statLocalSub: 'Conception locale',
    statSAV: 'SAV Réactif 24/48h',
    statSAVSub: 'Pièces garanties',
    companyHeading: 'À propos de SEMIA',
    companyP1: 'Basée dans la Zone Industrielle d’Agareb à Sfax, SEMIA (Société d\'Équipements et de Machinisme Industriel & Agricole) est spécialisée dans la création d\'équipements adaptés aux exigences du terrain tunisien et méditerranéen.',
    companyP2: 'Nous combinons une ingénierie de pointe, un choix de matériaux nobles (acier au bore 46MnB5, fonte ductile, tôles de qualité S355JR) et des procédés de fabrication modernes.',
    groupHeading: 'Pôles & Divisions du Groupe SEMIA',
    specialtiesHeading: 'Domaines d\'Expertise & Technologies',
    realizationsHeading: 'Exemples d\'Équipements Fabriqués par SEMIA',
    mapSectionTitle: 'Localisation Usine & Carte Interactive - Sfax Agareb',
    mapSectionSub: 'Retrouvez notre site industriel principal et venez visiter notre usine à Agareb.',
    contactHeading: 'Parlons de votre projet',
    contactDesc: 'Indiquez votre numéro, e-mail, l’objet et le détail de votre demande. Notre équipe vous répond depuis Sfax.',
    formName: 'Nom complet',
    formPhone: 'Téléphone',
    formEmail: 'E-mail',
    formSubject: 'Objet',
    formMessage: 'Détail de votre besoin',
    formSubmit: 'Envoyer le message',
    formSuccess: 'Message envoyé avec succès',
    // SEMIA Agent
    agentEyebrow: "INTELLIGENCE ARTIFICIELLE · AUDIT & ANALYSE DE DONNÉES",
    agentTitle: "SEMIA Agent · Analyseur Décisionnel",
    agentDesc: "Analysez automatiquement vos classeurs Excel (ventes, production, stocks ou coûts). L'agent extrait les indicateurs clés, résume les tendances et détecte les anomalies.",
    agentAiActive: "Moteur IA Actif",
    agentDropPrompt: "Cliquez ici ou déposez votre fichier Excel (.xlsx, .xls)",
    agentDropSub: "Compatible avec vos fichiers d'usine, devis, stocks de pièces et bilans de production",
    agentFileReady: "Fichier Excel prêt pour l'analyse décisionnelle",
    agentRemoveFile: "Retirer",
    agentBtnAnalyzing: "Traitement & audit par l'agent IA…",
    agentBtnLaunch: "Lancer l'analyse intelligente",
    agentBtnNew: "Nouvelle analyse",
    agentAuditCompleted: "Audit complété avec succès",
    agentRowsAnalyzed: "lignes analysées",
    agentSheet: "Feuille",
    agentSummaryEyebrow: "SYNTHÈSE STRATÉGIQUE",
    agentSummaryTitle: "Résumé Exécutif de l'Audit",
    agentKpiEyebrow: "INDICATEURS MAJEURS",
    agentKpiTitle: "Mesures & Chiffres Clés Extraits",
    agentKpiCount: "indicateurs",
    agentInsightsEyebrow: "DIAGNOSTIC INDUSTRIEL",
    agentInsightsTitle: "Découvertes & Insights Clés",
    agentInsightsCount: "observations",
    agentWarningsEyebrow: "CONTRÔLE QUALITÉ DES DONNÉES",
    agentWarningsTitle: "Alertes & Points d'Attention",
    agentWarningsCount: "alerte(s)",
    agentConforme: "Conforme",
    agentIntegrityOk: "Intégrité des données validée",
    agentIntegrityOkSub: "Aucune anomalie critique, case vide inhabituelle ou valeur aberrante n'a été détectée dans ce classeur.",
    agentErrorTitle: "Erreur d'analyse :",

    // SEMIA Copilot
    copilotEyebrow: "INTELLIGENCE ARTIFICIELLE · SUPPORT DÉCISIONNEL",
    copilotTitle: "SEMIA Copilot",
    copilotDesc: "Votre conseiller IA spécialisé dans les équipements, le chiffrage, les recommandations techniques et la gestion commerciale de SEMIA.",
    copilotActive: "Copilot Actif",
    copilotSubTitle: "SEMIA Copilot · Assistant Décisionnel",
    copilotEngineDesc: "Moteur d'assistance intelligent basé sur Groq LLM · Usine & Ingénierie Agareb, Sfax",
    copilotNewSession: "Nouvelle session",
    copilotQuickPrompts: "Suggestions rapides :",
    copilotChips: [
      "Quels sont nos équipements phares pour le travail du sol ?",
      "Résume-moi les tarifs et caractéristiques du Chisel 11 dents",
      "Conseille un client qui cherche un pulvériseur pour arboriculture",
      "Quels arguments donner sur la qualité de l'acier SEMIA face aux imports ?",
      "Comment calculer la marge sur un équipement agricole ?"
    ],
    copilotHello: "Bonjour ! Je suis votre Copilot SEMIA.",
    copilotIntro: "Je suis conçu pour vous assister au quotidien : caractéristiques techniques des machines, aide au devis, questions des clients, prix et SAV.",
    copilotTip: "💡 Cliquez sur une suggestion ci-dessus ou écrivez directement votre question ci-dessous.",
    copilotAdminName: "Administrateur SEMIA",
    copilotGenerating: "Génération de la réponse en cours…",
    copilotPlaceholder: "Posez une question technique, commerciale ou financière à SEMIA Copilot…",
    copilotSend: "Envoyer",
  },
  ar: {
    tagline: 'معدات وهندسة',
    searchPlaceholder: 'ابحث عن معدات، مرجع...',
    navCatalogue: 'كتالوج المنتجات',
    navAbout: 'الشركة والمجموعة',
    navContact: 'اتصل بنا',
    navServices: 'الخدمات',
    navDashboard: 'نظرة عامة',
    navBOM: 'المكونات والتكاليف',
    navQuotes: 'طلبات عروض الأسعار',
    navClientGroup: 'فضاء الحرفاء',
    navAdminGroup: 'الإدارة',
    adminAccess: 'دخول المشرف',
    adminExit: 'خروج المشرف',
    adminMode: 'وضع المشرف',
    adminTitle: 'فضاء المشرف الإداري',
    location: 'المنطقة الصناعية عقارب، صفاقس، تونس',
    heroEyebrow: 'صنع خصيصاً للميدان',
    heroTitle1: 'آلات موثوقة.',
    heroTitle2: 'مواسم مضمونة.',
    heroDesc: 'اكتشف المعدات الفلاحية المصممة والمصنعة من طرف سميا بصفاقس لمرافقتك في جميع مراحل عملك.',
    heroCTA: 'استكشف معداتنا',
    ourRange: 'تشكيلتنا',
    agriEquipments: 'معدات فلاحية',
    robustSolutions: 'حلول قوية، صممت لتدوم.',
    allRanges: 'جميع التشكيلات',
    indicativePrice: 'السعر الاسترشادي',
    seeProduct: 'عرض المنتج',
    requestQuote: 'طلب عرض سعر',
    techSheet: 'البطاقة الفنية',
    requestQuoteBtn: 'طلب عرض سعر',
    noProductFound: 'لم يتم العثور على أي آلة',
    resetFilters: 'إعادة تصفية البحث',
    expertTitle: 'خبرة صناعية',
    expertSub: 'خبرة مبرهنة من صفاقس',
    maintTitle: 'قطع الغيار والصيانة',
    maintSub: 'مرافقة دائمية ومستمرة',
    listenTitle: 'في خدمتكم',
    listenSub: 'فريق قريب من احتياجاتكم',
    designedInTunisia: 'صنع في تونس',
    designedSub: 'من صفاقس، لخدمة زراعتكم.',
    rights: '© 2026 سميا · معدات وآلات صناعية وفلاحية',
    aboutEyebrow: 'خبرة وتميز صناعي',
    aboutTitle: 'شركة سميا والمجموعة',
    aboutHeroDesc: 'تقع شركة سميا بالمنطقة الصناعية عقارب بصفاقس، وهي مرجع في تصميم وتصنيع وتوزيع الآلات والمعدات الفلاحية والصناعية عالية الأداء.',
    statYears: '+25 سنة',
    statYearsSub: 'من الخبرة الميكانيكية',
    statMade: '+1500 معدة',
    statMadeSub: 'مصنعة بصفاقس',
    statLocal: '100% هندسة',
    statLocalSub: 'تصميم محلي بصفاقس',
    statSAV: 'صيانة 24/48 ساعة',
    statSAVSub: 'قطع غيار متوفرة',
    companyHeading: 'حول شركة سميا',
    companyP1: 'تختص شركة سميا ومقرها بالمنطقة الصناعية عقارب بصفاقس في تصنيع المعدات والآلات الفلاحية والصناعية الملائمة لمتطلبات الأرض التونسية والمغاربية.',
    companyP2: 'نجمع بين الهندسة المتطورة واختيار أجود المواد المعتمدة (فولاذ البورون 46MnB5، حديد السكب والمركبات الهيدروليكية) لضمان عمر أطول لآلاتنا.',
    groupHeading: 'أقطاب وأقسام مجموعة سميا',
    specialtiesHeading: 'مجالات الخبرة والتكنولوجيا',
    realizationsHeading: 'أمثلة عن المعدات المصنعة من طرف سميا',
    mapSectionTitle: 'موقع المصنع والخريطة التفاعلية - عقارب صفاقس',
    mapSectionSub: 'تفضلوا بزيارة مقرنا الرئيسي ومصنعنا بالمنطقة الصناعية عقارب.',
    contactHeading: 'تحدث معنا حول مشروعك',
    contactDesc: 'أدخل رقمك، بريدك الإلكتروني، موضوع طلبك والتفاصيل. يجيبكم فريقنا من صفاقس.',
    formName: 'الاسم الكامل',
    formPhone: 'رقم الهاتف',
    formEmail: 'البريد الإلكتروني',
    formSubject: 'الموضوع',
    formMessage: 'تفاصيل الطلب',
    formSubmit: 'إرسال الرسالة',
    formSuccess: 'تم إرسال الرسالة بنجاح',
    // SEMIA Agent
    agentEyebrow: "ذكاء اصطناعي · تدقيق وتحليل البيانات",
    agentTitle: "وكيل سميا · المحلل الاستراتيجي والقراري",
    agentDesc: "تحليل تلقائي لملفات إكسيل (المبيعات، الإنتاج، المخزون والتكاليف). يستخرج الوكيل المؤشرات الرئيسية ويلخص الاتجاهات ويكتشف الأخطاء.",
    agentAiActive: "محرك الذكاء الاصطناعي نشط",
    agentDropPrompt: "اضغط هنا أو أسقط ملف إكسيل (.xlsx, .xls)",
    agentDropSub: "متوافق مع ملفات المصنع، عروض الأسعار، مخزون قطع الغيار وبيانات الإنتاج",
    agentFileReady: "ملف إكسيل جاهز للتحليل واتخاذ القرار",
    agentRemoveFile: "إلغاء الملف",
    agentBtnAnalyzing: "جاري المعالجة والتدقيق عبر الذكاء الاصطناعي...",
    agentBtnLaunch: "بدء التحليل الذكي",
    agentBtnNew: "تحليل جديد",
    agentAuditCompleted: "اكتمل التدقيق بنجاح",
    agentRowsAnalyzed: "سطراً تم تحليله",
    agentSheet: "ورقة العمل",
    agentSummaryEyebrow: "خلاصة استراتيجية",
    agentSummaryTitle: "الملخص التنفيذي للتدقيق",
    agentKpiEyebrow: "المؤشرات الرئيسية",
    agentKpiTitle: "القياسات والأرقام المحورية المستخرجة",
    agentKpiCount: "مؤشرات",
    agentInsightsEyebrow: "تشخيص صناعي",
    agentInsightsTitle: "الاستنتاجات والرؤى التحليلية",
    agentInsightsCount: "ملاحظات",
    agentWarningsEyebrow: "مراقبة جودة البيانات",
    agentWarningsTitle: "تنبيهات ونقاط تتطلب الانتباه",
    agentWarningsCount: "تنبيه(ات)",
    agentConforme: "مطابق وسليم",
    agentIntegrityOk: "سلامة البيانات مؤكدة",
    agentIntegrityOkSub: "لم يتم اكتشاف أي أخطاء حرجة أو خلايا فارغة غير عادية أو قيم شاذة في هذا الملف.",
    agentErrorTitle: "خطأ في التحليل :",

    // SEMIA Copilot
    copilotEyebrow: "ذكاء اصطناعي · دعم اتخاذ القرار",
    copilotTitle: "مساعد سميا الذكي (SEMIA Copilot)",
    copilotDesc: "مستشارك الذكي المتخصص في المعدات، التسعير، التوصيات الفنية والإدارة التجارية لمصنع سميا.",
    copilotActive: "المساعد الذكي نشط",
    copilotSubTitle: "مساعد سميا الذكي · رفيق اتخاذ القرار",
    copilotEngineDesc: "محرك ذكاء اصطناعي مدعوم بنماذج متقدمة · مصنع وهندسة عقارب، صفاقس",
    copilotNewSession: "جلسة جديدة",
    copilotQuickPrompts: "اقتراحات سريعة :",
    copilotChips: [
      "ما هي أبرز معداتنا المخصصة لإعداد وتهيئة التربة؟",
      "لخص لي أسعار ومواصفات محراث شيزل (Chisel) 11 سناً",
      "قدم نصيحة لحريف يبحث عن محراث قرصي (Pulvériseur) لغراسة الأشجار",
      "ما هي ميزات فولاذ سميا المعالج حرارياً مقارنة بالآلات المستوردة؟",
      "كيف يتم احتساب هامش الربح لمعدة فلاحية مصنعة؟"
    ],
    copilotHello: "مرحباً بكم! أنا مساعد سميا الذكي (SEMIA Copilot).",
    copilotIntro: "أنا هنا لمساعدتكم يومياً: الخصائص الفنية للآلات، إعداد عروض الأسعار، الإجابة على استفسارات الحرفاء، والأسعار وخدمات ما بعد البيع.",
    copilotTip: "💡 اضغط على أحد الاقتراحات أعلاه أو اكتب سؤالك مباشرة في الأسفل.",
    copilotAdminName: "مشرف سميا",
    copilotGenerating: "جاري صياغة الإجابة الفنية...",
    copilotPlaceholder: "اطرح سؤالاً تقنياً، تجارياً أو مالياً على مساعد سميا...",
    copilotSend: "إرسال",
  },
  en: {
    tagline: 'Equipment & Engineering',
    searchPlaceholder: 'Search equipment, reference...',
    navCatalogue: 'Product Catalog',
    navAbout: 'Company & Group',
    navContact: 'Contact Us',
    navServices: 'Services',
    navDashboard: 'Overview',
    navBOM: 'BOM & Costs',
    navQuotes: 'Quote Requests',
    navClientGroup: 'Client Area',
    navAdminGroup: 'Administration',
    adminAccess: 'Admin Access',
    adminExit: 'Exit Admin',
    adminMode: 'Admin Mode',
    adminTitle: 'Admin Portal',
    location: 'Ind. Zone Agareb, Sfax, Tunisia',
    heroEyebrow: 'BUILT FOR THE FIELD',
    heroTitle1: 'Reliable Machinery.',
    heroTitle2: 'Controlled Seasons.',
    heroDesc: 'Discover agricultural equipment engineered and manufactured by SEMIA in Sfax to empower every stage of your work.',
    heroCTA: 'Explore Our Equipment',
    ourRange: 'OUR RANGE',
    agriEquipments: 'Agricultural Equipment',
    robustSolutions: 'Robust solutions engineered to last.',
    allRanges: 'All Categories',
    indicativePrice: 'Indicative Price',
    seeProduct: 'View Product',
    requestQuote: 'Request a Quote',
    techSheet: 'Technical Sheet',
    requestQuoteBtn: 'Request Quote',
    noProductFound: 'No equipment found',
    resetFilters: 'Reset Filters',
    expertTitle: 'Industrial Expertise',
    expertSub: 'Proven engineering from Sfax',
    maintTitle: 'Parts & Maintenance',
    maintSub: 'Long-term support & service',
    listenTitle: 'At Your Service',
    listenSub: 'A team close to your needs',
    designedInTunisia: 'Engineered in Tunisia',
    designedSub: 'From Sfax, for your crops.',
    rights: '© 2026 SEMIA · Industrial & Agricultural Machinery',
    aboutEyebrow: 'KNOW-HOW & INDUSTRIAL EXCELLENCE',
    aboutTitle: 'SEMIA Company & Group',
    aboutHeroDesc: 'Based in Sfax (Tunisia), SEMIA is a premier manufacturer of high-performance agricultural and industrial machinery.',
    statYears: '+25 Years',
    statYearsSub: 'Mechanical expertise',
    statMade: '+1500 Machinery',
    statMadeSub: 'Built in Sfax',
    statLocal: '100% Local',
    statLocalSub: 'Tunisian Engineering',
    statSAV: '24/48h SAV',
    statSAVSub: 'Spare parts guaranteed',
    companyHeading: 'About SEMIA Company',
    companyP1: 'Located in Agareb Industrial Zone in Sfax, SEMIA specializes in heavy agricultural soil preparation machinery built for demanding Mediterranean soils.',
    companyP2: 'We combine 3D CAD design, certified boron steel 46MnB5, ductile iron ST491 hubs, and heavy tubular frames for maximum durability.',
    groupHeading: 'Divisions & Subsidiaries of SEMIA Group',
    specialtiesHeading: 'Areas of Expertise & Technologies',
    realizationsHeading: 'Examples of Machinery Built by SEMIA',
    mapSectionTitle: 'Factory Location & Interactive Map - Sfax Agareb',
    mapSectionSub: 'Visit our main industrial site and factory in Agareb, Sfax.',
    contactHeading: 'Let\'s Talk About Your Project',
    contactDesc: 'Enter your phone number, email, and inquiry details. Our team in Sfax will respond promptly.',
    formName: 'Full Name',
    formPhone: 'Phone Number',
    formEmail: 'Email Address',
    formSubject: 'Subject',
    formMessage: 'Message Details',
    formSubmit: 'Send Message',
    formSuccess: 'Message sent successfully',
    // SEMIA Agent
    agentEyebrow: "ARTIFICIAL INTELLIGENCE · DATA AUDIT & ANALYSIS",
    agentTitle: "SEMIA Agent · Decision Analyzer",
    agentDesc: "Automatically analyze your Excel workbooks (sales, production, inventory, or costs). The agent extracts key metrics, summarizes trends, and flags anomalies.",
    agentAiActive: "AI Engine Active",
    agentDropPrompt: "Click here or drop your Excel file (.xlsx, .xls)",
    agentDropSub: "Compatible with factory logs, quotes, parts inventory, and production reports",
    agentFileReady: "Excel file ready for decision analysis",
    agentRemoveFile: "Remove",
    agentBtnAnalyzing: "Processing & auditing with AI agent…",
    agentBtnLaunch: "Run Smart Analysis",
    agentBtnNew: "New Analysis",
    agentAuditCompleted: "Audit completed successfully",
    agentRowsAnalyzed: "rows analyzed",
    agentSheet: "Sheet",
    agentSummaryEyebrow: "STRATEGIC SYNTHESIS",
    agentSummaryTitle: "Executive Audit Summary",
    agentKpiEyebrow: "KEY PERFORMANCE INDICATORS",
    agentKpiTitle: "Extracted Metrics & Key Figures",
    agentKpiCount: "metrics",
    agentInsightsEyebrow: "INDUSTRIAL DIAGNOSTIC",
    agentInsightsTitle: "Key Discoveries & Insights",
    agentInsightsCount: "insights",
    agentWarningsEyebrow: "DATA QUALITY CONTROL",
    agentWarningsTitle: "Alerts & Attention Points",
    agentWarningsCount: "alert(s)",
    agentConforme: "Compliant",
    agentIntegrityOk: "Data Integrity Verified",
    agentIntegrityOkSub: "No critical anomalies, unexpected empty cells, or outlier values were detected in this workbook.",
    agentErrorTitle: "Analysis error:",

    // SEMIA Copilot
    copilotEyebrow: "ARTIFICIAL INTELLIGENCE · DECISION SUPPORT",
    copilotTitle: "SEMIA Copilot",
    copilotDesc: "Your AI advisor specializing in equipment, pricing, technical specifications, and SEMIA commercial operations.",
    copilotActive: "Copilot Active",
    copilotSubTitle: "SEMIA Copilot · Decision Assistant",
    copilotEngineDesc: "Intelligent AI engine powered by Groq LLM · Agareb Factory & Engineering, Sfax",
    copilotNewSession: "New Session",
    copilotQuickPrompts: "Quick suggestions:",
    copilotChips: [
      "What are our flagship soil preparation machines?",
      "Summarize the specs and pricing for the 11-shank Chisel",
      "Recommend equipment for an orchard farmer looking for a disc harrow",
      "What are SEMIA's key steel & build quality advantages over imports?",
      "How is profit margin calculated on manufactured farm machinery?"
    ],
    copilotHello: "Hello! I am your SEMIA Copilot.",
    copilotIntro: "I am designed to assist you daily: machinery technical specs, quotation assistance, customer inquiries, pricing, and after-sales service.",
    copilotTip: "💡 Click a quick prompt above or type your question below.",
    copilotAdminName: "SEMIA Admin",
    copilotGenerating: "Generating expert response…",
    copilotPlaceholder: "Ask a technical, commercial, or financial question to SEMIA Copilot…",
    copilotSend: "Send",
  },
};

const piecesSeed: Piece[] = [
  { id: 'p1', nom: 'Disque cranté acier au bore 610 mm', matiere: 'Acier 46MnB5', poidsUnitaire: 14.5, coutUnitaire: 185 },
  { id: 'p2', nom: 'Poutre de châssis tubulaire 100×100×8', matiere: 'Acier S355JR', poidsUnitaire: 85, coutUnitaire: 420 },
  { id: 'p3', nom: 'Palier monobloc haute étanchéité ST491', matiere: 'Fonte ductile', poidsUnitaire: 6.2, coutUnitaire: 145 },
  { id: 'p4', nom: 'Vérin hydraulique double effet 80/40–300', matiere: 'Acier ST52', poidsUnitaire: 18, coutUnitaire: 680 },
  { id: 'p5', nom: 'Roue agricole 10.0/75-15.3 14PR', matiere: 'Jante acier', poidsUnitaire: 32, coutUnitaire: 520 },
  { id: 'p6', nom: 'Corps de charrue hélicoïdal avec versoir', matiere: 'Acier Triplex', poidsUnitaire: 42, coutUnitaire: 890 },
  { id: 'p7', nom: 'Alternateur triphasé Linz 15 kVA', matiere: 'Cuivre / aluminium', poidsUnitaire: 65, coutUnitaire: 2400 },
  { id: 'p8', nom: 'Lame niveleuse acier anti-usure', matiere: 'Acier Hardox 450', poidsUnitaire: 95, coutUnitaire: 820 },
  { id: 'p9', nom: 'Essieu et suspension pour remorque 5T', matiere: 'Acier forgé', poidsUnitaire: 140, coutUnitaire: 1450 },
  { id: 'p10', nom: 'Châssis benne basculante renforcée', matiere: 'Acier S355JR', poidsUnitaire: 220, coutUnitaire: 1980 },
  { id: 'p11', nom: 'Dent de cultivateur double spire avec soc réversible', matiere: 'Acier 55Cr3 trempé', poidsUnitaire: 9.5, coutUnitaire: 95 },
  { id: 'p12', nom: 'Ressort hélicoïdal amortisseur pour pulvériseur', matiere: 'Acier ressort 60Si7', poidsUnitaire: 4.2, coutUnitaire: 65 },
  { id: 'p13', nom: 'Soc et versoir charrue brabant acier anti-usure', matiere: 'Acier manganèse traité', poidsUnitaire: 12, coutUnitaire: 130 },
];
const productsSeed: Produit[] = [
  { id: 'prod-1', reference: 'SEM-OAP-24D', nom: 'Offset auto-porteur 24 disques', categorie: 'Travail du sol', description: 'Pulvériseur à disques Offset Auto-Porteur SEMIA conçu pour les travaux lourds de préparation des sols. Son système de transport hydraulique intégré facilite les déplacements entre parcelles.', dimensions: '4 200 × 2 400 × 1 350 mm', poids: 1850, matiere: 'Acier S355JR / acier au bore', prixVente: 24500, photos: [img1, offsetDisquesRessorts, pulveriseurPorteAtelier], fichiersTechniques: ['Fiche_Technique_OAP24D.pdf', 'SolidWorks_BOM_v2.sldasm'], version: 'v2.1', bom: [{ pieceId: 'p1', quantite: 24 }, { pieceId: 'p2', quantite: 4 }, { pieceId: 'p3', quantite: 8 }, { pieceId: 'p4', quantite: 2 }, { pieceId: 'p5', quantite: 2 }], cost: { coutMatiere: 2500, coutFabrication: 1800, coutMainOeuvre: 1500, coutAssemblage: 1200 } },
  { id: 'prod-2', reference: 'SEM-CHD-04C', nom: 'Charrue à disques suspendue 4 corps', categorie: 'Labour', description: 'Charrue à disques suspendue de précision destinée au labour et au retournement des sols rocailleux et arides. Sa conception offre un dégagement élevé sous bâti.', dimensions: '2 800 × 1 600 × 1 400 mm', poids: 780, matiere: 'Acier Triplex / S355', prixVente: 12800, photos: [img2], fichiersTechniques: ['Notice_Charrue_4C.pdf'], version: 'v1.5', bom: [{ pieceId: 'p6', quantite: 4 }, { pieceId: 'p2', quantite: 2 }, { pieceId: 'p3', quantite: 4 }], cost: { coutMatiere: 1200, coutFabrication: 950, coutMainOeuvre: 800, coutAssemblage: 600 } },
  { id: 'prod-3', reference: 'SEM-GEN-15K', nom: 'Générateur agricole HAYA 15 kVA', categorie: 'Équipements', description: 'Générateur sur prise de force (PTO), adapté aux exploitations agricoles pour alimenter les pompes d\'irrigation et les installations en zones rurales.', dimensions: '1 100 × 850 × 1 050 mm', poids: 240, matiere: 'Châssis mécano-soudé', prixVente: 8900, photos: [img3], fichiersTechniques: ['Manuel_Generateur_HAYA.pdf'], version: 'v1.0', bom: [{ pieceId: 'p7', quantite: 1 }, { pieceId: 'p2', quantite: 1 }], cost: { coutMatiere: 500, coutFabrication: 600, coutMainOeuvre: 500, coutAssemblage: 400 } },
  { id: 'prod-4', reference: 'SEM-TRF-100', nom: 'Tracteur frontal avec chargeur SEMIA', categorie: 'Équipements', description: 'Tracteur compact équipé d\'un chargeur frontal hydraulique SEMIA haute résistance. Idéal pour la manutention, le chargement de déchets verts, fumier et matériaux agricoles lourds.', dimensions: '3 800 × 1 800 × 2 600 mm', poids: 2800, matiere: 'Châssis acier S355 / godet SEMIA', prixVente: 38500, photos: [img4, chargeurTracteurSemia], fichiersTechniques: ['Fiche_Tracteur_Frontal_SEMIA.pdf'], version: 'v1.0', bom: [{ pieceId: 'p4', quantite: 2 }, { pieceId: 'p2', quantite: 3 }, { pieceId: 'p5', quantite: 4 }], cost: { coutMatiere: 4200, coutFabrication: 3100, coutMainOeuvre: 2800, coutAssemblage: 1900 } },
  { id: 'prod-5', reference: 'SEM-BIN-02R', nom: 'Bineuse sarcleur 2 rangs portée', categorie: 'Travail du sol', description: 'Bineuse intercalaire portée sur 3 points, conçue pour le désherbage mécanique entre rangs de cultures. Structure tubulaire robuste avec socs réglables et roue de jauge.', dimensions: '1 400 × 1 200 × 900 mm', poids: 185, matiere: 'Acier S355JR / socs traités', prixVente: 4200, photos: [img5], fichiersTechniques: ['Notice_Bineuse_2R.pdf'], version: 'v1.2', bom: [{ pieceId: 'p2', quantite: 1 }, { pieceId: 'p3', quantite: 2 }, { pieceId: 'p5', quantite: 2 }], cost: { coutMatiere: 620, coutFabrication: 480, coutMainOeuvre: 380, coutAssemblage: 220 } },
  { id: 'prod-6', reference: 'SEM-DIB-250', nom: 'Diable industriel SEMIA 250 kg', categorie: 'Équipements', description: 'Diable à palette renforcé en acier peint SEMIA, charge utile 250 kg. Structure solide avec roues pneumatiques larges pour une stabilité optimale sur tous terrains. Finition qualité industrielle.', dimensions: '550 × 420 × 1 350 mm', poids: 18, matiere: 'Acier peint / roues pneumatiques', prixVente: 890, photos: [img6], fichiersTechniques: ['Fiche_Diable_SEMIA_250.pdf'], version: 'v2.0', bom: [{ pieceId: 'p2', quantite: 1 }, { pieceId: 'p5', quantite: 2 }], cost: { coutMatiere: 180, coutFabrication: 140, coutMainOeuvre: 90, coutAssemblage: 60 } },
  { id: 'prod-7', reference: 'SEM-CHB-01R', nom: 'Chariot de récolte bi-place ergonomique', categorie: 'Équipements', description: 'Chariot maraîcher et de récolte à assistance manuelle avec assise ergonomique et structure modulable. Réduit la pénibilité des récoltes maraîchères.', dimensions: '1 600 × 900 × 850 mm', poids: 65, matiere: 'Acier tubulaire peint époxy', prixVente: 2350, photos: [img5, img7], fichiersTechniques: ['Fiche_Chariot_Recolte_SEMIA.pdf'], version: 'v1.1', bom: [{ pieceId: 'p2', quantite: 2 }, { pieceId: 'p5', quantite: 3 }], cost: { coutMatiere: 450, coutFabrication: 320, coutMainOeuvre: 260, coutAssemblage: 180 } },
  { id: 'prod-8', reference: 'SEM-CIT-2000', nom: 'Citerne agricole tractée 2000 L', categorie: 'Équipements', description: 'Citerne de transport et de distribution d\'eau agricole de 2000 litres, montée sur châssis remorque roues gonflables. Équipée d\'une pompe de transfert, robinetterie laiton et tuyau d\'aspiration souple. Idéale pour l\'irrigation, l\'arrosage et l\'alimentation en eau des chantiers agricoles.', dimensions: '2 800 × 1 400 × 1 600 mm', poids: 480, matiere: 'Acier S235 mécano-soudé, peinture époxy', prixVente: 7200, photos: [img8], fichiersTechniques: ['Fiche_Citerne_2000L.pdf'], version: 'v1.0', bom: [{ pieceId: 'p2', quantite: 2 }, { pieceId: 'p5', quantite: 2 }, { pieceId: 'p9', quantite: 1 }], cost: { coutMatiere: 1400, coutFabrication: 980, coutMainOeuvre: 760, coutAssemblage: 520 } },
  { id: 'prod-9', reference: 'SEM-BUT-01M', nom: 'Butteuse agricole portée réglable', categorie: 'Travail du sol', description: 'Outil de buttage et d’aménagement des rangs pour maraîchage et grandes cultures. Corps versoirs profilés pour un billonnage régulier.', dimensions: '1 500 × 1 100 × 950 mm', poids: 210, matiere: 'Acier S355JR / socs traités', prixVente: 3600, photos: [img9Jpg], fichiersTechniques: ['Fiche_Butteuse_Portee.pdf'], version: 'v1.0', bom: [{ pieceId: 'p2', quantite: 2 }, { pieceId: 'p6', quantite: 2 }], cost: { coutMatiere: 680, coutFabrication: 510, coutMainOeuvre: 390, coutAssemblage: 220 } },
  { id: 'prod-10', reference: 'SEM-LAM-220', nom: 'Lame niveleuse arrière pour tracteur', categorie: 'Travail du sol', description: 'Lame niveleuse arrière 3 points orientable conçue pour l’entretien des pistes agricoles, le nivellement de parcelles et le curage.', dimensions: '2 200 × 800 × 1 050 mm', poids: 320, matiere: 'Acier Hardox / profilé lourd S355', prixVente: 4900, photos: [img10], fichiersTechniques: ['Fiche_Lame_Niveleuse.pdf'], version: 'v1.3', bom: [{ pieceId: 'p2', quantite: 2 }, { pieceId: 'p8', quantite: 1 }], cost: { coutMatiere: 980, coutFabrication: 720, coutMainOeuvre: 510, coutAssemblage: 290 } },
  { id: 'prod-11', reference: 'SEM-REM-05B', nom: 'Remorque agricole basculante 5 Tonnes', categorie: 'Équipements', description: 'Remorque benne basculante hydraulique avec ridelles renforcées et essieu lourd. Conçue pour le transport de récoltes, céréales et fumier.', dimensions: '4 800 × 2 100 × 1 650 mm', poids: 1450, matiere: 'Châssis acier mécano-soudé peint', prixVente: 16800, photos: [img11], fichiersTechniques: ['Homologation_Remorque_5T.pdf'], version: 'v2.0', bom: [{ pieceId: 'p4', quantite: 1 }, { pieceId: 'p5', quantite: 2 }, { pieceId: 'p9', quantite: 1 }, { pieceId: 'p10', quantite: 1 }], cost: { coutMatiere: 2900, coutFabrication: 2100, coutMainOeuvre: 1650, coutAssemblage: 1200 } },
  { id: 'prod-12', reference: 'SEM-BEN-03T', nom: 'Benne agricole polyvalente 3 Tonnes', categorie: 'Équipements', description: 'Benne agricole robuste 3T avec essieu simple renforcé et ridelles hautes démontables. Idéale pour les exploitations arboricoles et maraîchères.', dimensions: '3 900 × 1 850 × 1 450 mm', poids: 980, matiere: 'Acier S275 / tôle d’usure 3mm', prixVente: 11500, photos: [img12], fichiersTechniques: ['Notice_Benne_3T.pdf'], version: 'v1.4', bom: [{ pieceId: 'p4', quantite: 1 }, { pieceId: 'p5', quantite: 2 }, { pieceId: 'p9', quantite: 1 }], cost: { coutMatiere: 2100, coutFabrication: 1550, coutMainOeuvre: 1250, coutAssemblage: 900 } },
  { id: 'prod-13', reference: 'SEM-TRC-120', nom: 'Tracteur agricole équipé chargeur lourd SEMIA', categorie: 'Équipements', description: 'Tracteur agricole avec chargeur frontal et godet terrassement SEMIA haute résistance à double vérin de relevage.', dimensions: '4 100 × 1 950 × 2 750 mm', poids: 3400, matiere: 'Châssis tracteur lourd & équipement SEMIA', prixVente: 46000, photos: [img13, chargeurTracteurSemia, img9Tracteur], fichiersTechniques: ['Notice_Chargeur_Lourd_SEMIA.pdf'], version: 'v2.0', bom: [{ pieceId: 'p4', quantite: 3 }, { pieceId: 'p2', quantite: 4 }, { pieceId: 'p5', quantite: 4 }], cost: { coutMatiere: 5100, coutFabrication: 3800, coutMainOeuvre: 3200, coutAssemblage: 2300 } },
  { id: 'prod-14', reference: 'SEM-CUL-11R', nom: 'Cultivateur à ressorts lourd SEMIA (Chisel 11 dents)', categorie: 'Travail du sol', description: 'Cultivateur / vibroculteur à ressorts lourd conçu par SEMIA pour le décompactage, la préparation du lit de semence et le travail superficiel des sols durs. Équipé de dents en acier trempé avec socs réversibles et double spire.', dimensions: '2 800 × 1 400 × 1 150 mm', poids: 420, matiere: 'Acier S355JR / ressorts acier 55Cr3', prixVente: 5800, photos: [cultivateurChiselDetoure, cultivateurChiselAtelier, cultivateursAlignementParc], fichiersTechniques: ['Fiche_Technique_Cultivateur_SEMIA.pdf', 'Notice_Ressorts_55Cr3.pdf'], version: 'v1.2', bom: [{ pieceId: 'p2', quantite: 2 }, { pieceId: 'p11', quantite: 11 }, { pieceId: 'p5', quantite: 2 }], cost: { coutMatiere: 1050, coutFabrication: 750, coutMainOeuvre: 580, coutAssemblage: 320 } },
  { id: 'prod-15', reference: 'SEM-PDP-18D', nom: 'Pulvériseur à disques porté SEMIA (Cover-crop 18 disques)', categorie: 'Travail du sol', description: 'Pulvériseur à disques compact porté sur attelage 3 points SEMIA. Idéal pour le déchaumage rapide, l\'enfouissement des résidus et le travail en vergers et vignobles. Paliers à roulements coniques haute étanchéité.', dimensions: '2 100 × 1 650 × 1 100 mm', poids: 680, matiere: 'Acier S355JR / disques acier au bore 510mm', prixVente: 8400, photos: [pulveriseurPorteDetoure, pulveriseurPorteAtelier, offsetDisquesRessorts], fichiersTechniques: ['Fiche_Pulveriseur_Porte_18D.pdf', 'Guide_Entretien_Paliers.pdf'], version: 'v1.0', bom: [{ pieceId: 'p1', quantite: 18 }, { pieceId: 'p2', quantite: 2 }, { pieceId: 'p3', quantite: 4 }, { pieceId: 'p12', quantite: 4 }], cost: { coutMatiere: 1650, coutFabrication: 1200, coutMainOeuvre: 950, coutAssemblage: 600 } },
  { id: 'prod-16', reference: 'SEM-CHB-01R', nom: 'Charrue brabant réversible à simple soc', categorie: 'Labour', description: 'Charrue brabant réversible réglable à dégagement optimisé et roue de terrage. Adaptée aux labours profonds de précision pour maraîchage, parcelles horticoles et arboricoles.', dimensions: '1 200 × 650 × 900 mm', poids: 85, matiere: 'Acier traité haute dureté / versoir embouti', prixVente: 1850, photos: [charrueBrabant1, charrueBrabantDetail], fichiersTechniques: ['Fiche_Charrue_Brabant.pdf', 'Reglage_Profondeur_Notice.pdf'], version: 'v1.1', bom: [{ pieceId: 'p2', quantite: 1 }, { pieceId: 'p13', quantite: 1 }, { pieceId: 'p5', quantite: 1 }], cost: { coutMatiere: 360, coutFabrication: 280, coutMainOeuvre: 210, coutAssemblage: 140 } },
];
type ProductCopy = Pick<Produit, 'nom' | 'categorie' | 'description' | 'matiere'>;
const productCopy: Record<'ar' | 'en', Record<string, ProductCopy>> = {
  ar: {
    'prod-1': { nom: 'محراث قرصي أوفست ذاتي الجر، 24 قرصًا', categorie: 'تهيئة التربة', description: 'محراث قرصي أوفست من SEMIA مصمم للأعمال الشاقة وتهيئة التربة. يسهّل نظام النقل الهيدروليكي المدمج التنقل بين الحقول.', matiere: 'فولاذ S355JR وفولاذ البورون' },
    'prod-2': { nom: 'محراث قرصي معلّق بأربع أبدان', categorie: 'الحرث', description: 'محراث قرصي معلّق ودقيق لحرث التربة الصخرية والجافة وتقليبها. يوفّر تصميمه ارتفاعًا كبيرًا أسفل الهيكل.', matiere: 'فولاذ Triplex وS355' },
    'prod-3': { nom: 'مولّد فلاحي HAYA بقدرة 15 kVA', categorie: 'معدات', description: 'مولّد يعمل بعمود نقل الحركة PTO، مناسب للمزارع لتشغيل مضخات الري والمنشآت في المناطق الريفية.', matiere: 'هيكل فولاذي ملحوم ميكانيكيًا' },
    'prod-4': { nom: 'جرار أمامي مع محمّل SEMIA', categorie: 'معدات', description: 'جرار مدمج مزوّد بمحمّل أمامي هيدروليكي عالي المتانة من SEMIA. مناسب للمناولة ونقل المخلفات والسماد والمواد الزراعية الثقيلة.', matiere: 'هيكل فولاذي S355 ودلو SEMIA' },
    'prod-5': { nom: 'عزّاقة بين الصفوف محمولة لصفّين', categorie: 'تهيئة التربة', description: 'عزّاقة بين الصفوف تثبّت بنظام النقاط الثلاث، مصممة لإزالة الأعشاب ميكانيكيًا بين صفوف المحاصيل. هيكل أنبوبي متين مع أسنان قابلة للتعديل وعجلة لضبط العمق.', matiere: 'فولاذ S355JR وأسنان معالجة' },
    'prod-6': { nom: 'عربة نقل صناعية SEMIA بسعة 250 كغ', categorie: 'معدات', description: 'عربة نقل معززة من فولاذ مطلي من SEMIA، بحمولة تصل إلى 250 كغ. هيكل متين وعجلات هوائية عريضة لثبات أفضل على مختلف أنواع الأرض. تشطيب بجودة صناعية.', matiere: 'فولاذ مطلي وعجلات هوائية' },
    'prod-7': { nom: 'عربة جني ثنائية المقاعد مريحة', categorie: 'معدات', description: 'عربة فلاحية للمحاصيل والجني بمقعدين مريحين وهيكل أنبوبي صلب لتسهيل العمل الميداني.', matiere: 'فولاذ أنبوبي مطلي' },
    'prod-8': { nom: 'عربة جني فردية مع مقعد مريح', categorie: 'معدات', description: 'عربة خفيفة ومريحة لجني المحاصيل وإزالة الأعشاب مع مقعد مريح وعجلات هوائية.', matiere: 'فولاذ ملحوم' },
    'prod-9': { nom: 'محراث تسطيح وردم قابل للتعديل', categorie: 'تهيئة التربة', description: 'أداة ردم وتسطيح محمولة لتهيئة خطوط الغراسة والزراعات الكبرى.', matiere: 'فولاذ S355JR' },
    'prod-10': { nom: 'شفرة تسوية خلفية للجرار 2.2 م', categorie: 'تهيئة التربة', description: 'شفرة تسوية خلفية قابلة للتوجيه لتهيئة المسالك الفلاحية وتعديل الأراضي.', matiere: 'فولاذ Hardox وفولاذ مقوى' },
    'prod-11': { nom: 'مجرورة فلاحية قالابة حمولة 5 طن', categorie: 'معدات', description: 'مجرورة بنظام تفريغ هيدروليكي قالاب وجوانب معززة لنقل الغلال والمحاصيل الزراعية.', matiere: 'هيكل فولاذي ميكانيكي' },
    'prod-12': { nom: 'صندوق قالاب فلاحي حمولة 3 طن', categorie: 'معدات', description: 'مجرورة فلاحية عملية حمولة 3 أطنان لنقل المحاصيل والخدمات الفلاحية اليومية.', matiere: 'فولاذ مقوى' },
    'prod-13': { nom: 'جرار فلاحي مع رافعة أمامية ثقيلة SEMIA', categorie: 'معدات', description: 'جرار فلاحي مجهز برافعة أمامية هيدروليكية ومجرفة شاقة لتحميل ونقل المواد.', matiere: 'فولاذ وهيدروليك عالي الجودة' },
    'prod-14': { nom: 'محراث نوابض ثقيل SEMIA (شيزل 11 سن)', categorie: 'تهيئة التربة', description: 'محراث نوابض ثقيل مصمم من SEMIA لتفكيك التربة وتهيئة مهد البذور في الأراضي الصلبة والصخرية.', matiere: 'فولاذ S355JR ونوابض 55Cr3' },
    'prod-15': { nom: 'مقلّب أقراص محمول SEMIA (كوفر كروب 18 قرص)', categorie: 'تهيئة التربة', description: 'مقلب أقراص محمول ثلاثي النقاط بأقراص فولاذية عالية الصلابة لتقليب التربة وتفتيت الكدر بسرعة وفعالية.', matiere: 'فولاذ S355JR وأقراص بورون' },
    'prod-16': { nom: 'محراث برابان قلاب ذو سكة واحدة قابل للتعديل', categorie: 'الحرث', description: 'محراث برابان قلاب بسكة معالجة حرارياً وعجلة ضبط العمق، مثالي للزراعات السقوية والأشجار المثمرة.', matiere: 'فولاذ عالي الصلابة' },
  },
  en: {
    'prod-1': { nom: '24-disc self-propelled offset disc harrow', categorie: 'Soil preparation', description: 'SEMIA offset disc harrow designed for heavy-duty soil preparation. Its integrated hydraulic transport system makes moving between fields easier.', matiere: 'S355JR steel / boron steel' },
    'prod-2': { nom: 'Four-body mounted disc plough', categorie: 'Ploughing', description: 'Precision mounted disc plough for ploughing and turning rocky, arid soil. Its design provides high clearance beneath the frame.', matiere: 'Triplex steel / S355' },
    'prod-3': { nom: 'HAYA 15 kVA agricultural generator', categorie: 'Equipment', description: 'PTO-driven generator for farms, suitable for powering irrigation pumps and installations in rural areas.', matiere: 'Welded steel frame' },
    'prod-4': { nom: 'SEMIA front tractor with loader', categorie: 'Equipment', description: 'Compact tractor fitted with a heavy-duty SEMIA hydraulic front loader. Ideal for handling green waste, manure and heavy agricultural materials.', matiere: 'S355 steel frame / SEMIA bucket' },
    'prod-5': { nom: 'Two-row mounted inter-row cultivator', categorie: 'Soil preparation', description: 'Three-point mounted inter-row cultivator for mechanical weed control between crop rows. Robust tubular frame with adjustable tines and a depth gauge wheel.', matiere: 'S355JR steel / treated tines' },
    'prod-6': { nom: 'SEMIA industrial hand truck, 250 kg', categorie: 'Equipment', description: 'Reinforced SEMIA painted-steel hand truck with a 250 kg load capacity. Sturdy frame and wide pneumatic wheels provide stability across varied terrain. Industrial-grade finish.', matiere: 'Painted steel / pneumatic wheels' },
    'prod-7': { nom: 'Ergonomic two-seat harvesting cart', categorie: 'Equipment', description: 'Manual assisted crop and vegetable harvesting cart with ergonomic seats and durable frame.', matiere: 'Epoxy powder coated steel' },
    'prod-8': { nom: 'Single-seat field harvesting cart', categorie: 'Equipment', description: 'Compact ergonomic cart for greenhouse and open field weeding and harvesting.', matiere: 'Welded tubular steel' },
    'prod-9': { nom: 'Mounted adjustable ridge plough / ridger', categorie: 'Soil preparation', description: 'Tillage implement for row formation, ridging and bed shaping in vegetable and open field farming.', matiere: 'Treated S355JR steel' },
    'prod-10': { nom: 'Rear tractor grader blade 2.2m', categorie: 'Soil preparation', description: 'Three-point rear grader blade for track maintenance, land leveling and earthmoving.', matiere: 'Hardox wear steel / S355' },
    'prod-11': { nom: '5-Ton hydraulic tipping farm trailer', categorie: 'Equipment', description: 'Heavy-duty hydraulic tipping trailer with reinforced drop sides and heavy axle for farm transport.', matiere: 'Welded steel structure' },
    'prod-12': { nom: '3-Ton multipurpose agricultural trailer', categorie: 'Equipment', description: 'Reliable 3-ton single-axle agricultural tipping cart designed for orchards and farm logistics.', matiere: 'Reinforced steel' },
    'prod-13': { nom: 'Agricultural tractor with SEMIA heavy front loader', categorie: 'Equipment', description: 'Heavy agricultural tractor equipped with SEMIA double-cylinder front loader and heavy earth bucket.', matiere: 'Heavy tractor chassis & SEMIA steel' },
    'prod-14': { nom: 'Heavy Spring Cultivator SEMIA (11 Tines Chisel)', categorie: 'Soil preparation', description: 'Heavy-duty spring cultivator designed by SEMIA for deep loosening, seedbed preparation and aeration in hard stony soils.', matiere: 'S355JR steel / 55Cr3 spring steel' },
    'prod-15': { nom: 'Mounted Disc Harrow SEMIA (18 Discs Cover-crop)', categorie: 'Soil preparation', description: 'Compact 3-point mounted disc harrow with boron steel discs, ideal for quick stubble cultivation and seedbed preparation.', matiere: 'S355JR steel / Boron steel discs' },
    'prod-16': { nom: 'Reversible Single-Furrow Brabant Plough', categorie: 'Ploughing', description: 'Reversible single-furrow plough with adjustable depth and gauge wheel, tailored for orchards, horticulture and precision plowing.', matiere: 'Hardened high-grade steel' },
  },
};
const productForLanguage = (product: Produit, lang: Lang): Produit => lang === 'fr' ? product : { ...product, ...productCopy[lang][product.id] };

const devisSeed: Devis[] = [
  { id: 'DEV-2026-001', clientNom: 'Mohamed Trabelsi', clientEntreprise: 'AGRI-SFAX SARL', produitNom: 'Offset auto-porteur 24 disques', message: 'Demande de prix pour 2 unités avec livraison à Regueb, Sidi Bouzid.', statut: 'EN_ATTENTE', createdAt: '2026-09-24' },
  { id: 'DEV-2026-002', clientNom: 'Kamel Chaabane', clientEntreprise: 'Domaine OLIVA Kairouan', produitNom: 'Charrue à disques suspendue 4 corps', message: 'Devis rapide souhaité avec option pièces de rechange.', statut: 'TRAITE', createdAt: '2026-09-22' },
];
const companyContacts = {
  phone: '+216 74 240 160',
  email: 'commercial@semia.tn',
  address: 'Z.I. Agareb, Sfax, Tunisie',
};
const money = (n: number) => `${n.toLocaleString('fr-FR')} TND`;

function SfaxMapComponent({ lang }: { lang: Lang }) {
  const isAr = lang === 'ar';
  const isEn = lang === 'en';
  return (
    <section className="about-section map-section">
      <div className="about-section-header">
        <p className="eyebrow">{isAr ? 'الموقع الجغرافي والوصول' : isEn ? 'GEOLOCATION & ACCESS' : 'GÉOLOCALISATION & ACCÈS'}</p>
        <h2>{isAr ? 'موقع المصنع - عقارب صفاقس' : isEn ? 'Factory Location - Sfax Agareb' : 'Localisation Usine - Sfax Agareb'}</h2>
        <p>{isAr ? 'تفضلوا بزيارة موقعنا الصناعي ومصنعنا الرئيسي بالمنطقة الصناعية عقارب بصفاقس.' : isEn ? 'Visit our main factory and headquarters in Agareb Industrial Zone, Sfax.' : 'Venez visiter notre usine principale au cÅ“ur de la Zone Industrielle d’Agareb à Sfax.'}</p>
      </div>

      <div className="map-wrapper">
        <iframe
          title="SEMIA Location Sfax Agareb"
          className="map-iframe"
          src="https://maps.google.com/maps?q=34.7406,10.5181&hl=fr&z=13&output=embed"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />

        <div className="map-overlay-card">
          <div className="map-card-head">
            <span className="map-badge"><Factory size={16} /> {isAr ? 'المقر الرئيسي والمصنع' : isEn ? 'Headquarters & Factory' : 'Siège Usine SEMIA'}</span>
            <h3>SEMIA Sfax</h3>
          </div>
          <div className="map-card-body">
            <div className="map-info-item">
              <MapPin size={18} />
              <div>
                <small>{isAr ? 'العنوان' : isEn ? 'Address' : 'Adresse Usine'}</small>
                <strong>Z.I. Agareb, 3030 Sfax, Tunisie</strong>
              </div>
            </div>
            <div className="map-info-item">
              <Phone size={18} />
              <div>
                <small>{isAr ? 'الهاتف' : isEn ? 'Phone' : 'Téléphone Direct'}</small>
                <strong>+216 74 240 160</strong>
              </div>
            </div>
            <div className="map-info-item">
              <Clock size={18} />
              <div>
                <small>{isAr ? 'أوقات العمل' : isEn ? 'Opening Hours' : 'Horaires d\'ouverture'}</small>
                <strong>{isAr ? 'الإثنين - الجمعة: 08:00 - 17:00 | السبت: 08:00 - 12:30' : isEn ? 'Mon - Fri: 08:00 - 17:00 | Sat: 08:00 - 12:30' : 'Lun - Ven: 08:00 - 17:00 | Sam: 08:00 - 12:30'}</strong>
              </div>
            </div>
            <div className="map-info-item">
              <Navigation size={18} />
              <div>
                <small>{isAr ? 'طريق الوصول' : isEn ? 'Access' : 'Accès Autoroute'}</small>
                <strong>{isAr ? 'الطريق السيار A1 صفاقس الجنوبية (مخرج عقارب)' : isEn ? 'A1 Highway Sfax-South (Agareb Exit)' : 'Autoroute A1 Sfax-Sud (Sortie Agareb)'}</strong>
              </div>
            </div>
          </div>
          <a
            href="https://maps.google.com/?q=34.7406,10.5181"
            target="_blank"
            rel="noopener noreferrer"
            className="button button-primary map-directions-btn"
          >
            <Navigation size={16} /> {isAr ? 'افتح الخريطة في جاجل' : isEn ? 'Open in Google Maps' : 'Ouvrir l\'itinéraire Google Maps'}
          </a>
        </div>
      </div>
    </section>
  );
}

function IconButton({ label, children, onClick, className = '' }: { label: string; children: React.ReactNode; onClick: () => void; className?: string }) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} className={`icon-button ${className}`}>{children}</button>;
}
function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-description">{description}</p></div>{action}</div>;
}
function StatusBadge({ status }: { status: Devis['statut'] }) {
  const text = status === 'EN_ATTENTE' ? 'À traiter' : status === 'TRAITE' ? 'En cours' : 'Accepté';
  return <span className={`status-badge status-${status.toLowerCase()}`}><span />{text}</span>;
}

function renderInlineFormattedText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="copilot-bold">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function FormattedCopilotMessage({ content }: { content: string }) {
  const cleaned = useMemo(() => {
    return content.replace(/<br\s*\/?>/gi, '\n');
  }, [content]);

  const isArabic = useMemo(() => {
    const arabicRegex = /[\u0600-\u06FF]/;
    return arabicRegex.test(cleaned.slice(0, 150));
  }, [cleaned]);

  const renderedBlocks = useMemo(() => {
    const lines = cleaned.split('\n');
    const blocks: React.ReactNode[] = [];
    let currentList: string[] = [];
    let currentTable: string[][] = [];
    let inTable = false;

    const flushList = () => {
      if (currentList.length > 0) {
        blocks.push(
          <ul key={`ul-${blocks.length}`} className="copilot-rendered-list">
            {currentList.map((item, idx) => (
              <li key={idx}>{renderInlineFormattedText(item)}</li>
            ))}
          </ul>
        );
        currentList = [];
      }
    };

    const flushTable = () => {
      if (currentTable.length > 0) {
        const headerRow = currentTable[0] || [];
        const bodyRows = currentTable.slice(1);
        blocks.push(
          <div key={`table-wrap-${blocks.length}`} className="copilot-table-wrap">
            <table className="copilot-rendered-table">
              <thead>
                <tr>
                  {headerRow.map((cell, cIdx) => (
                    <th key={cIdx}>{renderInlineFormattedText(cell)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>{renderInlineFormattedText(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        currentTable = [];
        inTable = false;
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Detection de tableau markdown | col1 | col2 |
      if (line.startsWith('|') && line.endsWith('|')) {
        flushList();
        // Ligne de separation |---|---|
        if (/^\|[\s\-:|]+\|$/.test(line)) {
          inTable = true;
          continue;
        }
        const cells = line.slice(1, -1).split('|').map(c => c.trim());
        currentTable.push(cells);
        continue;
      } else if (inTable) {
        flushTable();
      }

      // Ligne vide
      if (!line) {
        flushList();
        continue;
      }

      // Titres (### ou ## ou #)
      if (line.startsWith('### ') || line.startsWith('## ') || line.startsWith('# ')) {
        flushList();
        const text = line.replace(/^#+\s*/, '');
        blocks.push(
          <h4 key={`h-${blocks.length}`} className="copilot-rendered-heading">
            {renderInlineFormattedText(text)}
          </h4>
        );
        continue;
      }

      // Puces (- ou * ou •)
      if (line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• ')) {
        const itemText = line.replace(/^[-*•]\s+/, '');
        currentList.push(itemText);
        continue;
      }

      // Listes numerotees (1. 2.)
      if (/^\d+\.\s+/.test(line)) {
        const itemText = line.replace(/^\d+\.\s+/, '');
        currentList.push(itemText);
        continue;
      }

      // Paragraphe normal
      flushList();
      blocks.push(
        <p key={`p-${blocks.length}`} className="copilot-rendered-para">
          {renderInlineFormattedText(line)}
        </p>
      );
    }

    flushList();
    flushTable();
    return blocks;
  }, [cleaned]);

  return (
    <div className={`copilot-formatted-content ${isArabic ? 'copilot-rtl' : 'copilot-ltr'}`} dir={isArabic ? 'rtl' : 'ltr'}>
      {renderedBlocks}
    </div>
  );
}

export default function App() {
  const { user, loading: authLoading, login, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<View>('catalogue');
  const [lang, setLang] = useState<Lang>(() => {
    const saved = window.localStorage.getItem('semia-language');
    return saved === 'ar' || saved === 'en' ? saved : 'fr';
  });
  const isAdmin = user?.role === 'ADMIN';
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({ identifier: '', password: '' });
  const [adminFormErrors, setAdminFormErrors] = useState<Record<string, string>>({});
  const [adminShowPw, setAdminShowPw] = useState(false);
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [adminShowConfirm, setAdminShowConfirm] = useState(false);

  const [produits, setProduits] = useState(productsSeed);
  const [devisList, setDevisList] = useState(devisSeed);
  const [selectedProdId, setSelectedProdId] = useState('prod-1');
  const [modalProd, setModalProd] = useState<Produit | null>(null);
  const [modalPhotoIndex, setModalPhotoIndex] = useState(0);
  const [aboutLightboxImg, setAboutLightboxImg] = useState<{ src: string; title: string; desc: string; badge: string } | null>(null);
  const [devisModalProd, setDevisModalProd] = useState<Produit | null>(null);
  const [quoteForm, setQuoteForm] = useState({ nom: '', entreprise: '', email: '', tel: '', message: '' });
  const [quoteSuccess, setQuoteSuccess] = useState(false);
  const [contactForm, setContactForm] = useState({ nom: '', num: '', mail: '', objet: '', discussion: '' });
  const [contactSuccess, setContactSuccess] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [quoteFilter, setQuoteFilter] = useState('Tous');
  const [quoteSearch, setQuoteSearch] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');

  // SEMIA Agent state
  const [agentFile, setAgentFile] = useState<File | null>(null);
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentResult, setAgentResult] = useState<AgentResult | null>(null);
  const [agentError, setAgentError] = useState('');
  const [agentMeta, setAgentMeta] = useState<{ fileName: string; sheets: string[]; totalRows: number } | null>(null);
  const agentFileRef = useRef<HTMLInputElement>(null);
  const resetAgentAnalysis = () => {
    setAgentFile(null);
    setAgentResult(null);
    setAgentMeta(null);
    setAgentError('');
    if (agentFileRef.current) agentFileRef.current.value = '';
  };

  // Chatbot "Gestionnaire SEMIA" state
  interface ChatMessage { role: 'user' | 'assistant'; content: string; }
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Admin marketplace: ajouter/supprimer produits
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProductForm, setNewProductForm] = useState({
    nom: '', reference: '', categorie: '', description: '',
    prixVente: '', dimensions: '', poids: '', matiere: '', version: '1.0',
  });
  const [addProductError, setAddProductError] = useState('');
  const [editProductId, setEditProductId] = useState<string | null>(null);
  const [editProductForm, setEditProductForm] = useState({
    nom: '', reference: '', categorie: '', description: '',
    prixVente: '', dimensions: '', poids: '', matiere: '', version: '',
  });
  const [editProductError, setEditProductError] = useState('');

  const txt = translations[lang];

  // ── Chatbot Groq handler ────────────────────────────────────────────────
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || '';
  const GROQ_SYSTEM_PROMPT = `Tu es SEMIA Copilot, le conseiller et assistant technique & décisionnel de haute expertise de SEMIA (Société d'Équipements et de Machinisme Industriel & Agricole), basée à Sfax (Zone Industrielle d'Agareb, Tunisie).

DIRECTIVES STRICTES DE COMMUNICATION HAUTEMENT PROFESSIONNELLE :
1. POSTURE & TON : Adopte une posture d'ingénieur commercial et expert technique senior. Tes réponses doivent être soignées, structurées, rigoureuses et valoriser le savoir-faire mécanique tunisien de SEMIA.
2. LANGUE DE RÉPONSE :
   - Réponds toujours dans la langue de la question posée (en Français d'affaires par défaut avec une terminologie industrielle irréprochable ; en Arabe moderne fluide, respectueux et professionnel si l'utilisateur s'adresse en arabe).
3. STRUCTURE & CLARTÉ ÉLÉGANTE :
   - N'inclus JAMAIS de balises HTML brutes comme <br>, <div>, <span> ou <p>.
   - N'inclus JAMAIS de tableaux markdown bruts avec des tirets et pipes mal alignés. Privilégie des sections nettes avec listes à puces aérées.
   - Organise chaque réponse avec des sections précises introduites par des sous-titres sobres (ex: 🎯 Synthèse & Diagnostic, ⚙️ Spécifications & Atouts Techniques, 💰 Repères Tarifaires, 🛠️ SAV & Disponibilité Agareb).
4. EXPERTISE DES ÉQUIPEMENTS SEMIA :
   - Gammes de pointe : Charrues Brabant réversibles (2 à 5 corps), Pulvériseurs portés (18 à 28 disques haute résistance), Cultivateurs Chisel (7 à 13 dents traitées thermiquement pour décompactage sans retournement), Offset Disques lourds mécano-soudés, Chargeurs frontaux pour tracteurs et Remorques agricoles.
   - Matériaux d'exception : Acier au bore 46MnB5 trempé anti-usure, tôles structurales certifiées S355JR, soudures industrielles contrôlées.
   - Tarifs indicatifs : 2 000 TND à 35 000 TND selon configuration et puissance du tracteur.
   - SAV & Garantie : Prise en charge réactive sous 24h à 48h sur toute la Tunisie avec pièces détachées d'origine garanties en stock permanent à l'usine d'Agareb.
   - Contact usine : +216 74 240 160 | commercial@semia.tn | Z.I. Agareb, Sfax.`;

  const sendChatMessage = async () => {
    const content = chatInput.trim();
    if (!content || chatLoading) return;
    const userMsg: { role: 'user' | 'assistant'; content: string } = { role: 'user', content };
    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    setChatInput('');
    setChatLoading(true);
    try {
      const modelsToTry = ['qwen/qwen3.8-27b', 'openai/gpt-oss-20b', 'allam-2-7b'];
      let reply = '';
      for (const model of modelsToTry) {
        try {
          const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${GROQ_API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model,
              messages: [{
                role: 'system',
                content: `${GROQ_SYSTEM_PROMPT}\n\n${
                  lang === 'ar'
                    ? 'CRITICAL LANGUAGE REQUIREMENT:\nThe user interface is ARABIC (العربية). You MUST reply ENTIRELY in formal, elegant, and professional Arabic (العربية الفصحى الصناعية والمهنية). Do NOT reply in French or English. All technical terms, headers, bullet points, and greetings MUST be in Arabic.'
                    : lang === 'en'
                    ? 'CRITICAL LANGUAGE REQUIREMENT:\nThe user interface is ENGLISH. You MUST reply ENTIRELY in professional English with technical and industrial precision.'
                    : 'CRITICAL LANGUAGE REQUIREMENT:\nThe user interface is FRENCH. You MUST reply ENTIRELY in professional French d\'affaires with technical and industrial precision.'
                }`
              }, ...updatedMessages],
              max_tokens: 768,
              temperature: 0.6,
            }),
          });
          const data = await res.json();
          if (res.ok && data?.choices?.[0]?.message?.content) {
            reply = data.choices[0].message.content;
            break;
          }
        } catch {
          // essayer le modèle suivant
        }
      }
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: reply || (lang === 'ar'
          ? "عذراً، لم أتمكن من الحصول على رد من خدمة الذكاء الاصطناعي. يرجى المحاولة مرة أخرى بعد لحظات."
          : lang === 'en'
          ? "Sorry, I could not get a response from the AI service. Please try again shortly."
          : "Désolé, je n'ai pas pu obtenir une réponse du service IA. Veuillez réessayer dans quelques instants.")
      }]);
    } catch {
      setChatMessages(prev => [...prev, { role: 'assistant', content: lang === 'ar'
          ? 'خطأ في الاتصال. يرجى التحقق من اتصال الشبكة.'
          : lang === 'en'
          ? 'Connection error. Please check your network.'
          : 'Erreur de connexion. Vérifiez votre réseau.' }]);
    } finally {
      setChatLoading(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  // ── Admin: Ajouter un produit ───────────────────────────────────────────
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductForm.nom.trim() || !newProductForm.reference.trim() || !newProductForm.categorie.trim()) {
      setAddProductError('Nom, référence et catégorie sont obligatoires.');
      return;
    }
    const newProd: Produit = {
      id: `prod-${Date.now()}`,
      reference: newProductForm.reference.trim(),
      nom: newProductForm.nom.trim(),
      categorie: newProductForm.categorie.trim(),
      description: newProductForm.description.trim() || 'Équipement agricole SEMIA de haute qualité.',
      dimensions: newProductForm.dimensions.trim() || 'À définir',
      poids: parseFloat(newProductForm.poids) || 0,
      matiere: newProductForm.matiere.trim() || 'Acier S355JR',
      prixVente: parseFloat(newProductForm.prixVente) || 0,
      photos: [companyLogo],
      fichiersTechniques: [],
      version: newProductForm.version.trim() || '1.0',
      bom: [],
      cost: { coutMatiere: 0, coutFabrication: 0, coutMainOeuvre: 0, coutAssemblage: 0 },
    };
    setProduits(prev => [newProd, ...prev]);
    setNewProductForm({ nom: '', reference: '', categorie: '', description: '', prixVente: '', dimensions: '', poids: '', matiere: '', version: '1.0' });
    setAddProductError('');
    setShowAddProductModal(false);
  };

  const handleDeleteProduct = (prodId: string, prodNom: string) => {
    if (window.confirm(`Supprimer le produit « ${prodNom} » du catalogue ?`)) {
      setProduits(prev => prev.filter(p => p.id !== prodId));
    }
  };

  const openEditProduct = (prod: Produit) => {
    setEditProductId(prod.id);
    setEditProductForm({
      nom: prod.nom,
      reference: prod.reference,
      categorie: prod.categorie,
      description: prod.description,
      prixVente: String(prod.prixVente || ''),
      dimensions: prod.dimensions || '',
      poids: String(prod.poids || ''),
      matiere: prod.matiere || '',
      version: prod.version || '1.0',
    });
    setEditProductError('');
  };

  const handleSaveEditProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProductId) return;
    if (!editProductForm.nom.trim() || !editProductForm.reference.trim() || !editProductForm.categorie.trim()) {
      setEditProductError('Nom, référence et catégorie sont obligatoires.');
      return;
    }
    setProduits(prev => prev.map(p => {
      if (p.id !== editProductId) return p;
      return {
        ...p,
        nom: editProductForm.nom.trim(),
        reference: editProductForm.reference.trim(),
        categorie: editProductForm.categorie.trim(),
        description: editProductForm.description.trim(),
        prixVente: parseFloat(editProductForm.prixVente) || 0,
        dimensions: editProductForm.dimensions.trim() || 'À définir',
        poids: parseFloat(editProductForm.poids) || 0,
        matiere: editProductForm.matiere.trim() || 'Acier S355JR',
        version: editProductForm.version.trim() || '1.0',
      };
    }));
    setEditProductId(null);
    setEditProductError('');
  };

  React.useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem('semia-language', lang);
  }, [lang]);

  const pieces = piecesSeed;
  const selectedProd = produits.find(p => p.id === selectedProdId) || produits[0];
  const localizedProducts = useMemo(() => produits.map(p => productForLanguage(p, lang)), [produits, lang]);
  const categories = ['all', ...Array.from(new Set(produits.map(p => p.categorie)))];
  const visibleProducts = useMemo(() => localizedProducts.filter((p, index) => (category === 'all' || produits[index].categorie === category) && `${p.nom} ${p.reference} ${p.description} ${produits[index].nom} ${produits[index].description}`.toLowerCase().includes(search.toLowerCase())), [localizedProducts, produits, category, search]);
  const localizedSelectedProduct = productForLanguage(selectedProd, lang);
  const localizedModalProduct = modalProd ? productForLanguage(modalProd, lang) : null;
  const visibleQuotes = useMemo(() => devisList.filter(d => (quoteFilter === 'Tous' || (quoteFilter === 'À traiter' ? d.statut === 'EN_ATTENTE' : d.statut === 'TRAITE')) && `${d.id} ${d.clientNom} ${d.clientEntreprise} ${d.clientEmail || ''} ${d.produitNom}`.toLowerCase().includes(quoteSearch.toLowerCase())), [devisList, quoteFilter, quoteSearch]);
  const calculateBOMTotal = (prod: Produit) => prod.bom.reduce((sum, item) => sum + (pieces.find(piece => piece.id === item.pieceId)?.coutUnitaire || 0) * item.quantite, 0);
  const calculateTotalCost = (prod: Produit) => calculateBOMTotal(prod) + Object.values(prod.cost).reduce((sum, value) => sum + value, 0);
  const calculateMargin = (prod: Produit) => prod.prixVente - calculateTotalCost(prod);
  const calculateMarginPct = (prod: Produit) => prod.prixVente ? (calculateMargin(prod) / prod.prixVente * 100).toFixed(1) : '0.0';
  const updateProduct = (fn: (p: Produit) => Produit) => setProduits(prev => prev.map(p => p.id === selectedProdId ? fn(p) : p));
  const updateQty = (pieceId: string, quantite: number) => updateProduct(p => ({ ...p, bom: p.bom.map(b => b.pieceId === pieceId ? { ...b, quantite } : b) }));
  const addPiece = (pieceId: string) => updateProduct(p => p.bom.some(b => b.pieceId === pieceId) ? p : { ...p, bom: [...p.bom, { pieceId, quantite: 1 }] });
  const removePiece = (pieceId: string) => {
    const piece = pieces.find(p => p.id === pieceId);
    if (piece && window.confirm(`Retirer « ${piece.nom} » de cette nomenclature ?`)) updateProduct(p => ({ ...p, bom: p.bom.filter(b => b.pieceId !== pieceId) }));
  };
  const updateCost = (field: keyof Produit['cost'], value: number) => updateProduct(p => ({ ...p, cost: { ...p.cost, [field]: value } }));
  const submitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!devisModalProd) return;
    const id = `DEV-2026-${String(devisList.length + 1).padStart(3, '0')}`;
    setDevisList(prev => [{ id, clientNom: quoteForm.nom, clientEntreprise: quoteForm.entreprise || 'Particulier', clientEmail: quoteForm.email, produitNom: devisModalProd.nom, message: quoteForm.message, statut: 'EN_ATTENTE', createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    setQuoteSuccess(true);
    window.setTimeout(() => { setQuoteSuccess(false); setDevisModalProd(null); setQuoteForm({ nom: '', entreprise: '', email: '', tel: '', message: '' }); }, 2200);
  };
  const submitContact = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `CNT-2026-${String(devisList.filter(d => d.id.startsWith('CNT-')).length + 1).padStart(3, '0')}`;
    setDevisList(prev => [{ id, clientNom: contactForm.nom, clientEntreprise: contactForm.objet || 'Contact', clientEmail: contactForm.mail, produitNom: contactForm.objet || 'Contact général', message: `${contactForm.num} · ${contactForm.discussion}`, statut: 'EN_ATTENTE', createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    setContactSuccess(true);
    window.setTimeout(() => { setContactSuccess(false); setContactForm({ nom: '', num: '', mail: '', objet: '', discussion: '' }); }, 2400);
  };

  // â”€â”€ SEMIA Agent upload handler â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleAgentUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentFile) return;
    setAgentLoading(true);
    setAgentError('');
    setAgentResult(null);
    setAgentMeta(null);
    try {
      const token = window.localStorage.getItem('semia-token');
      const formData = new FormData();
      formData.append('file', agentFile);
      formData.append('lang', lang);
      const resp = await fetch('/api/agent/analyze', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      const json = await resp.json();
      if (!resp.ok) {
        setAgentError(json?.message ?? `Erreur ${resp.status}`);
      } else {
        setAgentResult(json.data as AgentResult);
        setAgentMeta(json.meta);
      }
    } catch (err) {
      setAgentError(`Erreur réseau : ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setAgentLoading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!adminConfirmPassword || adminForm.password !== adminConfirmPassword) {
        throw new Error('Les mots de passe ne correspondent pas.');
      }
      const signedIn = await login(adminForm.identifier, adminForm.password);
      if (signedIn.role !== 'ADMIN') {
        logout();
        throw new Error('Accès réservé aux administrateurs');
      }
      setAdminFormErrors({});
      setAdminModalOpen(false);
      setAdminForm({ identifier: '', password: '' });
      setAdminConfirmPassword('');
      setActiveTab('dashboard');
    } catch (error) {
      setAdminFormErrors({ general: error instanceof Error ? error.message : 'Connexion impossible.' });
    }
  };

  const toggleAdminMode = () => {
    if (isAdmin) {
      logout();
      setActiveTab('catalogue');
    } else {
      setAdminForm({ identifier: '', password: '' });
      setAdminConfirmPassword('');
      setAdminFormErrors({});
      setAdminModalOpen(true);
    }
  };

  const adminViews: View[] = ['dashboard', 'marketplace_admin', 'bom_admin', 'client', 'agent', 'chatbot_admin'];
  React.useEffect(() => {
    if (isAdmin && !adminViews.includes(activeTab)) setActiveTab('dashboard');
    else if (!isAdmin && adminViews.includes(activeTab)) setActiveTab('catalogue');
  }, [isAdmin, activeTab]);
  if (authLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#f8f9f7', gap: '12px', color: '#34784a' }}>
        <Loader2 size={36} className="animate-spin" />
        <span style={{ fontSize: '14px', fontWeight: 500, color: '#4a5548' }}>Chargement de SEMIA...</span>
      </div>
    );
  }
  const safeActiveTab = !isAdmin && adminViews.includes(activeTab) ? 'catalogue' : activeTab;

  const chartData = produits.map(p => ({ name: p.nom.split(' ').slice(0, 2).join(' '), Prix: p.prixVente, Cout: calculateTotalCost(p), Marge: calculateMargin(p) }));
  const totalRevenue = produits.reduce((sum, p) => sum + p.prixVente, 0);
  const totalCost = produits.reduce((sum, p) => sum + calculateTotalCost(p), 0);
  const navigate = (view: View) => {
    if (!isAdmin && ['dashboard', 'bom_admin', 'client', 'agent', 'marketplace_admin', 'chatbot_admin'].includes(view)) {
      setActiveTab('catalogue');
    } else {
      setActiveTab(view);
    }
    setMobileMenuOpen(false);
    setNotice('');
  };

  const navItems: { id: View; label: string; icon: React.ReactNode; group: string; count?: number }[] = [
    ...(!isAdmin ? [
      { id: 'catalogue' as View, label: txt.navCatalogue, icon: <ShoppingBag />, group: txt.navClientGroup },
      { id: 'services' as View, label: txt.navServices, icon: <Wrench />, group: txt.navClientGroup },
      { id: 'about' as View, label: txt.navAbout, icon: <Building2 />, group: txt.navClientGroup },
      { id: 'contact' as View, label: txt.navContact, icon: <Mail />, group: txt.navClientGroup },
    ] : []),
    ...(isAdmin ? [
      { id: 'dashboard' as View, label: txt.navDashboard, icon: <LayoutDashboard />, group: txt.navAdminGroup },
      { id: 'marketplace_admin' as View, label: 'Gestion Produits', icon: <Package />, group: txt.navAdminGroup },
      { id: 'chatbot_admin' as View, label: 'SEMIA Copilot', icon: <Bot />, group: txt.navAdminGroup },
      { id: 'bom_admin' as View, label: txt.navBOM, icon: <Wrench />, group: txt.navAdminGroup },
      { id: 'client' as View, label: txt.navQuotes, icon: <FileText />, group: txt.navAdminGroup, count: devisList.filter(d => d.statut === 'EN_ATTENTE').length },
      { id: 'agent' as View, label: 'SEMIA Agent', icon: <Sparkles />, group: txt.navAdminGroup },
    ] : []),
  ];


  const sidebarGroups = isAdmin ? [txt.navAdminGroup] : [txt.navClientGroup];

  return <div className="app-shell" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header className="topbar">
      <button className="brand" onClick={() => navigate(isAdmin ? 'dashboard' : 'catalogue')} aria-label="SEMIA, accueil">
        <img className="brand-logo" src={companyLogo} alt="SEMIA" />
        <span className="brand-copy"><small>{txt.tagline}</small></span>
      </button>

      {!isAdmin && <div className="topbar-search-wrap">
        <Search size={18} className="topbar-search-icon" />
        <input
          type="text"
          className="topbar-search-input"
          placeholder={txt.searchPlaceholder}
          value={search}
          onChange={e => {
            setSearch(e.target.value);
            if (activeTab !== 'catalogue') setActiveTab('catalogue');
          }}
        />
        {search && (
          <button className="topbar-search-clear" onClick={() => setSearch('')} aria-label="Effacer">
            <X size={16} />
          </button>
        )}
      </div>}

      {!isAdmin && <nav className="topbar-center-nav" aria-label="Navigation client">
        <button type="button" className={`topbar-nav-btn ${activeTab === 'catalogue' ? 'active' : ''}`} onClick={() => navigate('catalogue')}>
          <ShoppingBag size={16} /> {txt.navCatalogue}
        </button>
        <button type="button" className={`topbar-nav-btn ${activeTab === 'services' ? 'active' : ''}`} onClick={() => navigate('services')}>
          <Wrench size={16} /> {txt.navServices}
        </button>
        <button type="button" className={`topbar-nav-btn ${activeTab === 'about' ? 'active' : ''}`} onClick={() => navigate('about')}>
          <Building2 size={16} /> {txt.navAbout}
        </button>
        <button type="button" className={`topbar-nav-btn ${activeTab === 'contact' ? 'active' : ''}`} onClick={() => navigate('contact')}>
          <Mail size={16} /> {txt.navContact}
        </button>
        {isAdmin && <span className="admin-badge-indicator"><ShieldCheck size={14} /> {txt.adminMode}</span>}
      </nav>}

      <div className="topbar-right">
        <div className="lang-switcher">
          <Globe size={16} className="lang-icon" />
          <select
            value={lang}
            onChange={e => setLang(e.target.value as Lang)}
            className="lang-select"
            aria-label="Choisir la langue"
          >
            <option value="fr">🇫🇷 FR</option>
            <option value="ar">🇹🇳 العربية</option>
            <option value="en">🇬🇧 EN</option>
          </select>
          <ChevronDown size={14} className="lang-chevron" />
        </div>


        <button type="button" className={`admin-toggle-btn ${isAdmin ? 'admin-active' : ''}`} onClick={toggleAdminMode} title={isAdmin ? txt.adminExit : txt.adminAccess}>
          {isAdmin ? <Unlock size={15} /> : <Lock size={15} />}
          <span>{isAdmin ? txt.adminExit : txt.adminAccess}</span>
        </button>
        <button className="mobile-menu-toggle" onClick={() => setMobileMenuOpen(v => !v)} aria-label="Ouvrir la navigation">{mobileMenuOpen ? <X /> : <Menu />}</button>
      </div>
    </header>

    <div className="workspace">
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`} data-active-group={isAdmin ? 'admin' : 'client'}>

        {sidebarGroups.map(group => <div className="nav-group" key={group}>
          <div className="nav-group-label">{group}</div>
          {navItems.filter(item => item.group === group).map(item => <button key={item.id} className={`nav-link ${activeTab === item.id ? 'nav-link-active' : ''}`} onClick={() => navigate(item.id)}><span className="nav-icon">{item.icon}</span><span>{item.label}</span>{item.count ? <span className="nav-count">{item.count}</span> : null}</button>)}
        </div>)}
        <div className="sidebar-bottom"><span className="sidebar-mark"><Leaf size={20} /></span><div><strong>{txt.designedInTunisia}</strong><small>{txt.designedSub}</small></div></div>
      </aside>

      <main className="main-content">
        {notice && <div className="notice"><Check size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Fermer"><X size={16} /></button></div>}
        {!isAdmin && safeActiveTab === 'catalogue' && <>
          <section className="catalogue-intro"><div className="intro-copy"><p className="eyebrow"><span className="eyebrow-dot" /> {txt.heroEyebrow}</p><h1>{txt.heroTitle1}<br /><span>{txt.heroTitle2}</span></h1><p>{txt.heroDesc}</p><button className="button button-primary" onClick={() => document.getElementById('catalogue-list')?.scrollIntoView({ behavior: 'smooth' })}>{txt.heroCTA} <ArrowRight size={18} /></button></div><div className="intro-image"><img src={img1} alt="Matériel agricole SEMIA" /><div className="intro-image-caption"><span className="image-caption-icon"><ShieldCheck size={20} /></span><span><strong>Ingénierie locale</strong><small>Conçue et fabriquée à Sfax</small></span></div></div></section>
          <section className="catalogue-section" id="catalogue-list">
            <div className="section-heading"><div><p className="eyebrow">{txt.ourRange}</p><h2>{txt.agriEquipments}</h2><p>{txt.robustSolutions}</p></div><span className="result-count">{visibleProducts.length} équipement{visibleProducts.length > 1 ? 's' : ''}</span></div>
            <div className="catalogue-toolbar"><div className="category-filters" aria-label="Filtrer par gamme">{categories.map(cat => <button key={cat} className={`filter-chip ${category === cat ? 'filter-chip-active' : ''}`} onClick={() => setCategory(cat)}>{cat === 'all' ? txt.allRanges : localizedProducts.find(p => produits.find(original => original.id === p.id)?.categorie === cat)?.categorie || cat}</button>)}</div><label className="search-field"><Search size={18} /><input aria-label="Rechercher un équipement" placeholder={txt.searchPlaceholder} value={search} onChange={e => setSearch(e.target.value)} />{search && <button onClick={() => setSearch('')} aria-label="Effacer la recherche"><X size={16} /></button>}</label></div>
            {visibleProducts.length ? (
              <div className="product-grid">
                {visibleProducts.map(prod => (
                  <article className="product-card" key={prod.id}>
                    <button
                      type="button"
                      className="product-image"
                      onClick={() => { setModalProd(prod); setModalPhotoIndex(0); }}
                      aria-label={`${txt.techSheet}: ${prod.nom}`}
                    >
                      <img
                        src={prod.photos[0]}
                        alt={prod.nom}
                        onError={e => { (e.currentTarget as HTMLImageElement).src = companyLogo; }}
                      />
                      <span className="product-category">{prod.categorie}</span>
                    </button>

                    <div className="product-body">
                      <div className="product-reference">
                        {prod.reference}
                        <span>Version {prod.version}</span>
                      </div>

                      <h3>{prod.nom}</h3>

                      <div className="product-specs">
                        <span><Settings2 size={16} />{prod.dimensions}</span>
                        <span><Package size={16} />{prod.poids.toLocaleString('fr-FR')} kg</span>
                      </div>

                      <div className="product-footer">
                        <div className="product-footer-price">
                          <small>{txt.indicativePrice}</small>
                          <strong>{money(prod.prixVente)}</strong>
                        </div>
                        <div className="product-card-actions">
                          <button
                            type="button"
                            className="button button-outline"
                            onClick={() => { setModalProd(prod); setModalPhotoIndex(0); }}
                          >
                            <FileText size={15} /> {txt.techSheet}
                          </button>
                          <button
                            type="button"
                            className="button button-primary"
                            onClick={() => setDevisModalProd(prod)}
                          >
                            <Send size={15} /> {txt.requestQuoteBtn}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : <div className="empty-state"><span className="empty-icon"><Search /></span><h3>{txt.noProductFound}</h3><p>Essayez un autre terme ou sélectionnez une autre gamme.</p><button className="button button-outline" onClick={() => { setSearch(''); setCategory('all'); }}>{txt.resetFilters}</button></div>}
          </section>
          <section className="trust-strip"><div><span><Cog size={22} /></span><p><strong>{txt.expertTitle}</strong><small>{txt.expertSub}</small></p></div><div><span><Wrench size={22} /></span><p><strong>{txt.maintTitle}</strong><small>{txt.maintSub}</small></p></div><div><span><Truck size={22} /></span><p><strong>{txt.listenTitle}</strong><small>{txt.listenSub}</small></p></div></section>
        </>}

        {!isAdmin && safeActiveTab === 'services' && (
          <section className="services-page">
            {/* ── Hero Services ── */}
            <div className="services-hero">
              <div className="services-hero-content">
                <p className="eyebrow"><span className="eyebrow-dot" /> SAVOIR-FAIRE & ATELIER AGAREB</p>
                <h1>Nos <span>Services</span></h1>
                <p>SEMIA ne fabrique pas seulement des machines — nous les réparons, les entretenons et les finissons avec le même niveau d'exigence industrielle depuis notre atelier de Sfax.</p>
                <button className="button button-primary" onClick={() => navigate('contact')}>
                  <Phone size={16} /> Demander une intervention
                </button>
              </div>
              <div className="services-hero-badges">
                <div className="svc-badge"><ShieldCheck size={20} /><span>Garantie pièces d'origine</span></div>
                <div className="svc-badge"><Clock size={20} /><span>Intervention sous 24–48h</span></div>
                <div className="svc-badge"><MapPin size={20} /><span>Atelier Z.I. Agareb, Sfax</span></div>
              </div>
            </div>

            {/* ── Services Cards ── */}
            <div className="services-grid">

              <article className="service-card">
                <div className="service-card-image">
                  <img src={svcReparation} alt="Réparation équipements agricoles SEMIA" />
                  <div className="service-card-overlay">
                    <span className="service-number">01</span>
                  </div>
                </div>
                <div className="service-card-body">
                  <div className="service-icon-wrap"><Wrench size={24} /></div>
                  <h2>Réparation & Remise en état</h2>
                  <p>Diagnostic complet et réparation de tous types d'équipements agricoles et industriels : charrues, pulvériseurs, chargeurs, remorques et machines de travail du sol. Nos techniciens spécialisés interviennent rapidement avec des pièces d'origine garanties.</p>
                  <ul className="service-features">
                    <li><Check size={15} /> Diagnostic sur site ou en atelier</li>
                    <li><Check size={15} /> Pièces détachées d'origine SEMIA</li>
                    <li><Check size={15} /> Délai d'intervention 24–48h</li>
                    <li><Check size={15} /> Garantie après réparation</li>
                  </ul>
                  <button className="button button-outline-green" onClick={() => navigate('contact')}>
                    <Send size={14} /> Demander ce service
                  </button>
                </div>
              </article>

              <article className="service-card service-card-reverse">
                <div className="service-card-image">
                  <img src={svcSoudure} alt="Soudure industrielle SEMIA Sfax" />
                  <div className="service-card-overlay">
                    <span className="service-number">02</span>
                  </div>
                </div>
                <div className="service-card-body">
                  <div className="service-icon-wrap"><Cog size={24} /></div>
                  <h2>Soudure & Fabrication sur mesure</h2>
                  <p>Soudure industrielle MIG/MAG sur acier structurel (S235, S355JR, Hardox). Fabrication et renforcement de châssis, bras de levage, lames et pièces mécaniques sur mesure selon vos plans ou besoins spécifiques.</p>
                  <ul className="service-features">
                    <li><Check size={15} /> Soudure MIG / MAG / TIG certifiée</li>
                    <li><Check size={15} /> Aciers S235, S355JR, 46MnB5, Hardox</li>
                    <li><Check size={15} /> Fabrication sur plan ou modèle</li>
                    <li><Check size={15} /> Renforcement de châssis existants</li>
                  </ul>
                  <button className="button button-outline-green" onClick={() => navigate('contact')}>
                    <Send size={14} /> Demander ce service
                  </button>
                </div>
              </article>

              <article className="service-card">
                <div className="service-card-image">
                  <img src={svcPeinture} alt="Peinture industrielle équipements agricoles SEMIA" />
                  <div className="service-card-overlay">
                    <span className="service-number">03</span>
                  </div>
                </div>
                <div className="service-card-body">
                  <div className="service-icon-wrap"><RefreshCw size={24} /></div>
                  <h2>Peinture & Traitement de surface</h2>
                  <p>Application de peinture époxy et polyuréthane industrielle pour une protection maximale contre la corrosion et l'usure. Décapage, préparation de surface, application en cabine de peinture ventilée. Idéal pour une remise à neuf complète de vos machines.</p>
                  <ul className="service-features">
                    <li><Check size={15} /> Décapage & préparation de surface</li>
                    <li><Check size={15} /> Peinture époxy / polyuréthane industrielle</li>
                    <li><Check size={15} /> Toutes couleurs disponibles (RAL)</li>
                    <li><Check size={15} /> Protection anti-corrosion longue durée</li>
                  </ul>
                  <button className="button button-outline-green" onClick={() => navigate('contact')}>
                    <Send size={14} /> Demander ce service
                  </button>
                </div>
              </article>

              <article className="service-card service-card-reverse">
                <div className="service-card-image">
                  <img src={svcMaintenance} alt="Maintenance préventive équipements SEMIA" />
                  <div className="service-card-overlay">
                    <span className="service-number">04</span>
                  </div>
                </div>
                <div className="service-card-body">
                  <div className="service-icon-wrap"><Settings2 size={24} /></div>
                  <h2>Maintenance préventive & Contrôle</h2>
                  <p>Programme de maintenance préventive pour maximiser la durée de vie de vos équipements. Vérification des cotes et usures, contrôle des soudures, réglage des mécanismes, lubrification et remplacement des pièces d'usure avant la saison agricole.</p>
                  <ul className="service-features">
                    <li><Check size={15} /> Contrôle complet avant saison</li>
                    <li><Check size={15} /> Vérification des cotes & tolérances</li>
                    <li><Check size={15} /> Remplacement pièces d'usure</li>
                    <li><Check size={15} /> Rapport d'état détaillé</li>
                  </ul>
                  <button className="button button-outline-green" onClick={() => navigate('contact')}>
                    <Send size={14} /> Demander ce service
                  </button>
                </div>
              </article>

            </div>

            {/* ── CTA Banner ── */}
            <div className="services-cta-banner">
              <div className="services-cta-content">
                <h2>Besoin d'une intervention rapide ?</h2>
                <p>Notre équipe technique est disponible depuis l'atelier d'Agareb, Sfax. Appelez-nous directement ou envoyez votre demande en ligne.</p>
                <div className="services-cta-actions">
                  <a href="tel:+21674240160" className="button button-primary">
                    <Phone size={16} /> +216 74 240 160
                  </a>
                  <button className="button button-white" onClick={() => navigate('contact')}>
                    <Send size={16} /> Formulaire de contact
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {!isAdmin && safeActiveTab === 'about' && <section className="about-page">
          <div className="about-hero">
            <p className="eyebrow"><span className="eyebrow-dot" /> {txt.aboutEyebrow}</p>
            <h1>{txt.aboutTitle}</h1>
            <p>{txt.aboutHeroDesc}</p>
          </div>

          <div className="stats-strip">
            <div className="stat-card">
              <strong>{txt.statYears}</strong>
              <span>{txt.statYearsSub}</span>
            </div>
            <div className="stat-card">
              <strong>{txt.statMade}</strong>
              <span>{txt.statMadeSub}</span>
            </div>
            <div className="stat-card">
              <strong>{txt.statLocal}</strong>
              <span>{txt.statLocalSub}</span>
            </div>
            <div className="stat-card">
              <strong>{txt.statSAV}</strong>
              <span>{txt.statSAVSub}</span>
            </div>
          </div>

          <section className="about-section">
            <div className="about-section-header">
              <p className="eyebrow">CHARIKETNA · NOTRE ENTREPRISE</p>
              <h2>{txt.companyHeading}</h2>
            </div>
            <div className="company-presentation">
              <div className="company-text">
                <p>{txt.companyP1}</p>
                <p>{txt.companyP2}</p>
                <div className="company-highlights">
                  <div className="highlight-item"><CheckCircle2 size={18} /> Disques en acier au bore trempé</div>
                  <div className="highlight-item"><CheckCircle2 size={18} /> Paliers monoblocs haute étanchéité</div>
                  <div className="highlight-item"><CheckCircle2 size={18} /> Vérins hydrauliques haute pression</div>
                  <div className="highlight-item"><CheckCircle2 size={18} /> Garantie & SAV réactif depuis Sfax</div>
                </div>
              </div>
              <div className="intro-image" style={{ borderRadius: 10, minHeight: 340 }}>
                <img src={aboutUs6} alt="Site industriel et usine SEMIA Z.I. Agareb" />
                <div className="intro-image-caption">
                  <span className="image-caption-icon"><Factory size={20} /></span>
                  <span><strong>Site Industriel SEMIA Z.I. Agareb</strong><small>Sfax, Tunisie</small></span>
                </div>
              </div>
            </div>
          </section>

          <section className="about-section">
            <div className="about-section-header">
              <p className="eyebrow">GROUPNA · NOTRE GROUPE</p>
              <h2>{txt.groupHeading}</h2>
            </div>
            <div className="group-grid">
              <div className="group-card">
                <div className="group-card-icon"><Factory size={26} /></div>
                <h3>SEMIA Machinisme Agricole</h3>
                <p>Développement et fabrication de machines de préparation des sols et de labour lourd.</p>
                <ul>
                  <li>Offsets auto-porteurs 20 à 36 disques</li>
                  <li>Charrues à disques suspendues & portées</li>
                  <li>Nettoyeurs de sol et rouleaux agricoles</li>
                </ul>
              </div>
              <div className="group-card">
                <div className="group-card-icon"><Cog size={26} /></div>
                <h3>SEMIA Ingénierie & Chaudronnerie</h3>
                <p>Bureau d'études CAO/DAO, mécano-soudure lourde et sous-traitance industrielle.</p>
                <ul>
                  <li>Modélisation SolidWorks & calculs de structure</li>
                  <li>Châssis tubulaires mécano-soudés S355</li>
                  <li>Usinage et pliage de tôles de grande épaisseur</li>
                </ul>
              </div>
              <div className="group-card">
                <div className="group-card-icon"><Wrench size={26} /></div>
                <h3>SEMIA Pièces & Service (SAV)</h3>
                <p>Distribution de pièces de rechange d'origine et assistance technique réactive sur le terrain.</p>
                <ul>
                  <li>Disques crantés 610mm / 660mm acier au bore</li>
                  <li>Paliers ST491 avec joints d'étanchéité renforcés</li>
                  <li>Intervention et maintenance sur tout le territoire</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="about-section">
            <div className="about-section-header">
              <p className="eyebrow">SPECIALITER MTE3NA · NOS SPÉCIALITÉS</p>
              <h2>{txt.specialtiesHeading}</h2>
            </div>
            <div className="specialties-grid">
              <div className="specialty-card">
                <div className="specialty-card-head">
                  <div className="specialty-card-icon"><Target size={24} /></div>
                  <h3>Travail du Sol & Préparation</h3>
                </div>
                <p>Ingénierie spécialisée pour les sols arides, rocailleux et durs. Nos équipements garantissent une pénétration optimale et une durabilité éprouvée.</p>
              </div>

              <div className="specialty-card">
                <div className="specialty-card-head">
                  <div className="specialty-card-icon"><ShieldCheck size={24} /></div>
                  <h3>Chaudronnerie Mécanique Lourde</h3>
                </div>
                <p>Bâtis tubulaires renforcés 100×100×8mm soudés avec précision et protégés par un traitement anticorrosion longue durée.</p>
              </div>

              <div className="specialty-card">
                <div className="specialty-card-head">
                  <div className="specialty-card-icon"><Globe size={24} /></div>
                  <h3>Générateurs sur Prise de Force (PTO)</h3>
                </div>
                <p>Conception et assemblage de générateurs triphasés sur prise de force (10 kVA à 50 kVA) pour pompes d'irrigation et zones autonomes.</p>
              </div>

              <div className="specialty-card">
                <div className="specialty-card-head">
                  <div className="specialty-card-icon"><Award size={24} /></div>
                  <h3>Fabrication Sur-Mesure & R&D</h3>
                </div>
                <p>Adaptation sur-mesure de nos machines selon le type de culture, la géologie de la parcelle et la puissance des tracteurs.</p>
              </div>

              <div className="specialty-card">
                <div className="specialty-card-head">
                  <div className="specialty-card-icon"><Users size={24} /></div>
                  <h3>Acier au Bore Trempé Certifié</h3>
                </div>
                <p>Utilisation exclusive d'aciers haute résistance 46MnB5 trempés pour une résistance extrême à l'abrasion et aux chocs.</p>
              </div>

              <div className="specialty-card">
                <div className="specialty-card-head">
                  <div className="specialty-card-icon"><Phone size={24} /></div>
                  <h3>Accompagnement & SAV 24/7</h3>
                </div>
                <p>Une équipe d'ingénieurs et techniciens qualifiés à Sfax assurant le conseil commercial, la mise en service et la fourniture de pièces détachées.</p>
              </div>
            </div>
          </section>

          <section className="about-section">
            <div className="about-section-header">
              <p className="eyebrow">EL OUSINE & EL MOUCHAAAT · NOS INSTALLATIONS & SITE INDUSTRIEL</p>
              <h2>{txt.realizationsHeading}</h2>
            </div>
            <div className="gallery-grid">
              {[
                { img: aboutUs1, title: 'Atelier de Découpe Numérique & Pont Roulant 5T', badge: 'Atelier Principal', desc: 'Atelier principal de chaudronnerie lourde avec pont roulant TECMAN 5T, table de découpe plasma/laser et chariots élévateurs pour la manutention des tôles épaisses.' },
                { img: aboutUs2, title: 'Ligne d\'Assemblage & Mécano-Soudure', badge: 'Assemblage & Soudure', desc: 'Postes d\'assemblage mécano-soudé, façonnage des châssis tubulaires haute résistance et contrôle continu des cordons de soudure.' },
                { img: aboutUs3, title: 'Hall d\'Accueil & Siège Administratif', badge: 'Siège Agareb', desc: 'Hall de réception du complexe industriel SEMIA à Agareb, accueillant les exploitants agricoles, distributeurs et délégations techniques.' },
                { img: aboutUs4, title: 'Bureau d\'Études Techniques & CAO', badge: 'Bureau d\'Études', desc: 'Département ingénierie et conception 3D sous SolidWorks pour le dimensionnement cinématique et la résistance des machines de travail du sol.' },
                { img: aboutUs5, title: 'Esplanade d\'Exposition des Équipements', badge: 'Exposition Matériel', desc: 'Allée d\'exposition extérieure présentant les gammes de cultivateurs, sous-soleuses et matériels agricoles finis devant les locaux SEMIA.' },
                { img: aboutUs6, title: 'Vue Panoramique du Site Industriel SEMIA', badge: 'Complexe Industriel', desc: 'Vue générale de l\'usine et des infrastructures SEMIA implantées sur la Zone Industrielle d\'Agareb, Sfax.' },
                { img: aboutUs7, title: 'Portail Principal d\'Accès & Quais Logistiques', badge: 'Accès & Logistique', desc: 'Entrée principale et quais conçus pour l\'accès fluide des semi-remorques assurant la livraison directe des machines sur tout le territoire.' },
                { img: aboutUs8, title: 'Parc de Cultivateurs & Vibroculteurs S.E.M.I.A', badge: 'Fabrication S.E.M.I.A', desc: 'Série de cultivateurs à ressorts et bâtis renforcés prêts pour la livraison, estampillés de la marque officielle S.E.M.I.A.' },
                { img: aboutUs9, title: 'Hangars de Stockage Métallique & Matières Premières', badge: 'Stockage & Hangars', desc: 'Espace de stockage couvert réservé aux profilés d\'acier S355, tôles Hardox et composants bruts avant débit et usinage.' },
                { img: aboutUs11, title: 'Plateforme Extérieure & Stockage Gros Volumes', badge: 'Parc Extérieur', desc: 'Plateforme extérieure d\'essais réels, stationnement des citernes agricoles et remorques volumineuses en cours de préparation.' },
                { img: aboutUs14, title: 'Direction Générale & Salle de Conférence', badge: 'Direction & Réunions', desc: 'Salle de réunion de la direction générale SEMIA pour la négociation des grands projets agricoles, conventions bancaires et revues d\'équipe.' },
              ].map((item, idx) => (
                <div
                  className="gallery-card"
                  key={idx}
                  onClick={() => setAboutLightboxImg({ src: item.img, title: item.title, desc: item.desc, badge: item.badge })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => { if (e.key === 'Enter') setAboutLightboxImg({ src: item.img, title: item.title, desc: item.desc, badge: item.badge }); }}
                >
                  <div className="gallery-image-wrap">
                    <img src={item.img} alt={item.title} />
                    <span className="gallery-badge">{item.badge}</span>
                  </div>
                  <div className="gallery-info">
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                    <span style={{ fontSize: 13, color: 'var(--green-dark)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      Agrandir la photo <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Interactive Professional Map Localization */}
          <SfaxMapComponent lang={lang} />
        </section>}

        {!isAdmin && safeActiveTab === 'contact' && <>
          <section className="contact-page">
            <div className="contact-brand">
              <PageHeading eyebrow="ESPACE CLIENT · CONTACT" title={txt.contactHeading} description={txt.contactDesc} />
            </div>
            {contactSuccess ? <div className="panel success-state contact-success"><span><CheckCircle2 size={34} /></span><h2>{txt.formSuccess}</h2><p>Merci {contactForm.nom}. Nous reviendrons vers vous à {contactForm.mail} dans les plus brefs délais.</p></div> : <div className="contact-layout">
              <aside className="panel contact-info">
                <p className="eyebrow">{txt.ourCoords}</p>
                <h2>SEMIA</h2>
                <p>Équipements agricoles et industriels, conçus et fabriqués à Sfax.</p>
                <a className="contact-card" href={`tel:${companyContacts.phone.replace(/\s/g, '')}`}><span><Phone size={20} /></span><div><small>{txt.formPhone}</small><strong>{companyContacts.phone}</strong></div></a>
                <a className="contact-card" href={`mailto:${companyContacts.email}`}><span><Mail size={20} /></span><div><small>{txt.formEmail}</small><strong>{companyContacts.email}</strong></div></a>
                <div className="contact-card"><span><MapPin size={20} /></span><div><small>Adresse Usine</small><strong>{companyContacts.address}</strong></div></div>
              </aside>
              <form className="panel quote-form contact-form" onSubmit={submitContact}>
                <p className="eyebrow">VOTRE MESSAGE</p>
                <h2>Formulaire de contact</h2>
                <label className="form-label">{txt.formName} <em>*</em><input required autoFocus value={contactForm.nom} onChange={e => setContactForm({ ...contactForm, nom: e.target.value })} placeholder="Votre nom" /></label>
                <div className="form-row">
                  <label className="form-label">{txt.formPhone} <em>*</em><input required type="tel" value={contactForm.num} onChange={e => setContactForm({ ...contactForm, num: e.target.value })} placeholder="+216 …" /></label>
                  <label className="form-label">{txt.formEmail} <em>*</em><input required type="email" value={contactForm.mail} onChange={e => setContactForm({ ...contactForm, mail: e.target.value })} placeholder="nom@entreprise.tn" /></label>
                </div>
                <label className="form-label">{txt.formSubject} <em>*</em><input required value={contactForm.objet} onChange={e => setContactForm({ ...contactForm, objet: e.target.value })} placeholder="Devis, pièce de rechange, visite…" /></label>
                <label className="form-label">{txt.formMessage} <em>*</em><textarea required rows={6} value={contactForm.discussion} onChange={e => setContactForm({ ...contactForm, discussion: e.target.value })} placeholder="Décrivez votre besoin, les quantités, le lieu de livraison…" /></label>
                <button className="button button-primary submit-button" type="submit"><Send size={18} /> {txt.formSubmit}</button>
                <small className="form-privacy">Les informations fournies servent uniquement au traitement de votre demande.</small>
              </form>
            </div>}
          </section>

          {/* Interactive Professional Map Localization */}
          <SfaxMapComponent lang={lang} />
        </>}

        {isAdmin && activeTab === 'bom_admin' && <>
          <PageHeading eyebrow="ADMINISTRATION · PRODUCTION" title="Nomenclatures & coûts" description="Gérez les composants et suivez le coût de revient de chaque équipement." action={<span className="admin-label"><ShieldCheck size={18} /> Vue administrateur</span>} />
          <section className="panel product-selector-panel"><label htmlFor="product-select">Équipement à chiffrer</label><div className="select-wrap"><select id="product-select" value={selectedProdId} onChange={e => setSelectedProdId(e.target.value)}>{produits.map(p => <option key={p.id} value={p.id}>{p.reference} — {p.nom}</option>)}</select><ChevronDown size={20} /></div><span className="selector-meta">{selectedProd.reference} <span>·</span> {selectedProd.categorie}</span></section>
          <div className="bom-layout"><section className="panel bom-panel"><div className="panel-heading"><div><p className="eyebrow">STRUCTURE PRODUIT</p><h2>Nomenclature (BOM)</h2><p>Les coûts des pièces sont recalculés automatiquement.</p></div><span className="count-pill">{selectedProd.bom.length} composants</span></div>{selectedProd.bom.length ? <div className="table-scroll"><table className="data-table bom-table"><thead><tr><th>Composant</th><th>Matière</th><th>Qté</th><th>Coût unitaire</th><th>Total</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{selectedProd.bom.map(item => { const piece = pieces.find(p => p.id === item.pieceId); if (!piece) return null; return <tr key={item.pieceId}><td className="table-primary">{piece.nom}</td><td>{piece.matiere}</td><td><input aria-label={`Quantité ${piece.nom}`} className="quantity-input" type="number" min="1" value={item.quantite} onChange={e => updateQty(item.pieceId, Math.max(1, Number.parseInt(e.target.value, 10) || 1))} /></td><td>{money(piece.coutUnitaire)}</td><td className="table-primary">{money(piece.coutUnitaire * item.quantite)}</td><td><IconButton label={`Retirer ${piece.nom}`} onClick={() => removePiece(item.pieceId)} className="delete-action"><Trash2 size={18} /></IconButton></td></tr>; })}</tbody></table></div> : <div className="inline-empty">Aucun composant. Ajoutez une pièce pour commencer la nomenclature.</div>}<div className="add-component"><label className="select-wrap add-select"><span className="sr-only">Sélectionner une pièce</span><select id="add-piece" defaultValue=""><option value="" disabled>Choisir une pièce à ajouter…</option>{pieces.filter(p => !selectedProd.bom.some(b => b.pieceId === p.id)).map(p => <option key={p.id} value={p.id}>{p.nom} · {money(p.coutUnitaire)}</option>)}</select><ChevronDown size={20} /></label><button className="button button-outline" onClick={() => { const el = document.getElementById('add-piece') as HTMLSelectElement; if (el.value) { addPiece(el.value); el.value = ''; } }}> <Plus size={18} /> Ajouter une pièce</button></div></section>
            <aside className="panel cost-panel"><div className="panel-heading"><div><p className="eyebrow">ANALYSE FINANCIÈRE</p><h2>Chiffrage</h2></div><span className="cost-icon"><BarChart3 size={22} /></span></div><div className="cost-line"><span>Composants BOM</span><strong>{money(calculateBOMTotal(selectedProd))}</strong></div><div className="cost-inputs">{([['coutMatiere', 'Matière première'], ['coutFabrication', 'Fabrication'], ['coutMainOeuvre', 'Main-d’Å“uvre'], ['coutAssemblage', 'Assemblage']] as [keyof Produit['cost'], string][]).map(([field, label]) => <label className="form-label" key={field}>{label}<span className="money-input"><input type="number" min="0" value={selectedProd.cost[field]} onChange={e => updateCost(field, Math.max(0, Number(e.target.value) || 0))} /><span>TND</span></span></label>)}</div><div className="cost-summary"><div><span>Coût de revient</span><strong>{money(calculateTotalCost(selectedProd))}</strong></div><div><span>Prix de vente</span><strong>{money(selectedProd.prixVente)}</strong></div><div className="margin-summary"><span>Marge estimée</span><strong>{money(calculateMargin(selectedProd))}</strong><small>{calculateMarginPct(selectedProd)} % du prix de vente</small></div></div><p className="cost-note"><HelpCircle size={16} /> Estimation basée sur les coûts saisis et la nomenclature actuelle.</p></aside></div>
        </>}

        {isAdmin && activeTab === 'dashboard' && <>
          <PageHeading eyebrow="ADMINISTRATION · PILOTAGE" title="Vue d’ensemble" description="Un aperçu de la gamme et des demandes commerciales." action={<span className="admin-label"><ShieldCheck size={18} /> Vue administrateur</span>} />
          <div className="kpi-grid"><article className="kpi-card"><div className="kpi-heading"><span>Équipements au catalogue</span><span className="kpi-icon"><Package size={20} /></span></div><strong>{produits.length}</strong><small>Références actives</small></article><article className="kpi-card"><div className="kpi-heading"><span>Valeur catalogue</span><span className="kpi-icon"><ShoppingBag size={20} /></span></div><strong>{money(totalRevenue)}</strong><small>Prix de vente cumulés</small></article><article className="kpi-card"><div className="kpi-heading"><span>Coût de revient total</span><span className="kpi-icon"><Settings2 size={20} /></span></div><strong>{money(totalCost)}</strong><small>Selon le chiffrage actuel</small></article><article className="kpi-card kpi-highlight"><div className="kpi-heading"><span>Demandes à traiter</span><span className="kpi-icon"><FileText size={20} /></span></div><strong>{devisList.filter(d => d.statut === 'EN_ATTENTE').length}</strong><button onClick={() => navigate('client')}>Consulter les demandes <ArrowRight size={16} /></button></article></div>
          <div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><p className="eyebrow">PERFORMANCE PAR PRODUIT</p><h2>Prix, coût et marge</h2><p>Comparaison des principaux postes, en TND.</p></div><span className="chart-legend"><i className="legend-price" /> Prix <i className="legend-cost" /> Coût <i className="legend-margin" /> Marge</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 14, right: 12, left: 0, bottom: 8 }} barGap={5}><CartesianGrid stroke="#edf0eb" vertical={false} /><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#69736a', fontSize: 13 }} interval={0} /><YAxis tickLine={false} axisLine={false} tick={{ fill: '#818981', fontSize: 12 }} tickFormatter={v => `${Number(v) / 1000}k`} /><Tooltip formatter={(value: number) => money(value)} contentStyle={{ border: '1px solid #e6eae4', borderRadius: 6, boxShadow: '0 4px 16px #1d2b1814' }} /><Bar dataKey="Prix" fill="#34784a" radius={[4, 4, 0, 0]} maxBarSize={38} /><Bar dataKey="Coût" fill="#aab5a7" radius={[4, 4, 0, 0]} maxBarSize={38} /><Bar dataKey="Marge" fill="#d9e7d5" radius={[4, 4, 0, 0]} maxBarSize={38} /></BarChart></ResponsiveContainer></div></section>
          <section className="panel recent-panel"><div className="panel-heading"><div><p className="eyebrow">ACTIVITÉ COMMERCIALE</p><h2>Dernières demandes</h2></div><button className="text-link" onClick={() => navigate('client')}>Tout voir <ArrowRight size={16} /></button></div>{devisList.length ? <div className="recent-list">{devisList.slice(0, 4).map(d => <button className="recent-item" key={d.id} onClick={() => navigate('client')}><span className="recent-avatar">{d.clientNom.split(' ').map(s => s[0]).slice(0, 2).join('')}</span><span className="recent-copy"><strong>{d.clientNom}</strong><small>{d.produitNom}</small></span><StatusBadge status={d.statut} /></button>)}</div> : <div className="inline-empty">Les nouvelles demandes apparaîtront ici.</div>}</section></div>
        </>}

        {isAdmin && activeTab === 'client' && <>
          <PageHeading eyebrow="ADMINISTRATION · COMMERCIAL" title="Demandes de devis" description="Retrouvez les demandes reçues et les coordonnées de vos prospects." action={<span className="admin-label"><ShieldCheck size={18} /> Vue administrateur</span>} />
          <section className="panel quotes-panel"><div className="quotes-toolbar"><div className="quote-filters">{['Tous', 'À traiter', 'En cours'].map(filter => <button key={filter} className={`filter-chip ${quoteFilter === filter ? 'filter-chip-active' : ''}`} onClick={() => setQuoteFilter(filter)}>{filter}{filter === 'À traiter' && devisList.filter(d => d.statut === 'EN_ATTENTE').length > 0 && <span className="filter-count">{devisList.filter(d => d.statut === 'EN_ATTENTE').length}</span>}</button>)}</div><label className="search-field quote-search"><Search size={18} /><input aria-label="Rechercher une demande" placeholder="Client, entreprise, référence…" value={quoteSearch} onChange={e => setQuoteSearch(e.target.value)} />{quoteSearch && <button onClick={() => setQuoteSearch('')} aria-label="Effacer la recherche"><X size={16} /></button>}</label></div>{visibleQuotes.length ? <div className="table-scroll"><table className="data-table quote-table"><thead><tr><th>Référence</th><th>Client</th><th>Équipement demandé</th><th>Message</th><th>Statut</th><th>Date reçue</th></tr></thead><tbody>{visibleQuotes.map(d => <tr key={d.id}><td className="reference-cell">{d.id}</td><td><strong className="table-primary">{d.clientNom}</strong><span className="table-secondary">{d.clientEntreprise}</span>{d.clientEmail && <span className="table-secondary">{d.clientEmail}</span>}</td><td className="table-primary">{d.produitNom}</td><td className="message-cell" title={d.message}>{d.message}</td><td><StatusBadge status={d.statut} /></td><td>{new Date(`${d.createdAt}T00:00:00`).toLocaleDateString('fr-FR')}</td></tr>)}</tbody></table></div> : <div className="empty-state compact-empty"><span className="empty-icon"><FileText /></span><h3>Aucune demande à afficher</h3><p>Modifiez les filtres ou la recherche pour retrouver une demande.</p></div>}<div className="table-footer">{visibleQuotes.length} demande{visibleQuotes.length > 1 ? 's' : ''}</div></section>
        </>}
        {isAdmin && activeTab === 'agent' && <>
          <PageHeading
            eyebrow={txt.agentEyebrow}
            title={txt.agentTitle}
            description={txt.agentDesc}
            action={<span className="admin-label"><Sparkles size={18} /> {txt.agentAiActive}</span>}
          />

          {/* Formulaire d'upload moderne & stylé */}
          <section className="panel agent-upload-section">
            <form onSubmit={handleAgentUpload} className="agent-upload-form">
              <div
                className={`agent-dropzone ${agentFile ? 'agent-dropzone-has-file' : ''}`}
                onClick={() => agentFileRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={e => { if (e.key === 'Enter') agentFileRef.current?.click(); }}
              >
                <input
                  ref={agentFileRef}
                  id="agent-excel"
                  type="file"
                  accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                  style={{ display: 'none' }}
                  onChange={e => { setAgentFile(e.target.files?.[0] ?? null); setAgentError(''); setAgentResult(null); setAgentMeta(null); }}
                />
                <div className="agent-dropzone-icon">
                  <FileSpreadsheet size={38} />
                </div>
                <div className="agent-dropzone-copy">
                  {agentFile ? (
                    <>
                      <strong>{agentFile.name}</strong>
                      <span>{(agentFile.size / 1024).toFixed(1)} Ko · {txt.agentFileReady}</span>
                    </>
                  ) : (
                    <>
                      <strong>{txt.agentDropPrompt}</strong>
                      <span>{txt.agentDropSub}</span>
                    </>
                  )}
                </div>
                {agentFile && (
                  <button
                    type="button"
                    className="agent-file-change-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      resetAgentAnalysis();
                    }}
                  >
                    <X size={16} /> {txt.agentRemoveFile}
                  </button>
                )}
              </div>

              <div className="agent-upload-actions">
                <button
                  className="button button-primary agent-submit-btn"
                  type="submit"
                  disabled={!agentFile || agentLoading}
                >
                  {agentLoading ? (
                    <><Loader2 size={18} className="animate-spin" /> {txt.agentBtnAnalyzing}</>
                  ) : (
                    <><Upload size={18} /> {txt.agentBtnLaunch}</>
                  )}
                </button>
                {agentResult && (
                  <button
                    type="button"
                    className="button button-outline agent-reset-btn"
                    onClick={resetAgentAnalysis}
                  >
                    <RefreshCw size={16} /> {txt.agentBtnNew}
                  </button>
                )}
              </div>
            </form>
          </section>

          {agentError && (
            <div className="admin-auth-error-banner" role="alert">
              <AlertTriangle size={18} />
              <div>
                <strong>{txt.agentErrorTitle}</strong> {agentError}
              </div>
            </div>
          )}

          {/* Bandeau métadonnées du fichier */}
          {agentMeta && (
            <div className="agent-meta-banner">
              <div className="agent-meta-status">
                <CheckCircle2 size={18} className="agent-meta-check" />
                <span>{txt.agentAuditCompleted}</span>
              </div>
              <div className="agent-meta-tags">
                <span className="agent-meta-tag"><FileSpreadsheet size={14} /> {agentMeta.fileName}</span>
                <span className="agent-meta-tag"><BarChart3 size={14} /> {agentMeta.totalRows} {txt.agentRowsAnalyzed}</span>
                {agentMeta.sheets?.map((s, idx) => (
                  <span key={idx} className="agent-meta-tag agent-meta-sheet">{txt.agentSheet} : {s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Résultats de l'analyse */}
          {agentResult && (
            <div className="agent-results-layout">
              {/* 1. Résumé Exécutif */}
              <section className="agent-result-card agent-summary-card">
                <div className="agent-card-header">
                  <div className="agent-card-icon-title">
                    <span className="agent-icon-badge badge-green"><Sparkles size={18} /></span>
                    <div>
                      <p className="eyebrow">{txt.agentSummaryEyebrow}</p>
                      <h3>{txt.agentSummaryTitle}</h3>
                    </div>
                  </div>
                </div>
                <div className="agent-summary-body">
                  <p>{agentResult.summary}</p>
                </div>
              </section>

              {/* 2. Indicateurs Clés */}
              {agentResult.keyMetrics && agentResult.keyMetrics.length > 0 && (
                <section className="agent-result-card agent-metrics-card">
                  <div className="agent-card-header">
                    <div className="agent-card-icon-title">
                      <span className="agent-icon-badge badge-blue"><BarChart3 size={18} /></span>
                      <div>
                        <p className="eyebrow">{txt.agentKpiEyebrow}</p>
                        <h3>{txt.agentKpiTitle}</h3>
                      </div>
                    </div>
                    <span className="agent-count-pill">{agentResult.keyMetrics.length} {txt.agentKpiCount}</span>
                  </div>
                  <div className="agent-kpis-grid">
                    {agentResult.keyMetrics.map((metric, index) => (
                      <article className="agent-kpi-tile" key={`${metric.label}-${index}`}>
                        <div className="agent-kpi-top">
                          <span className="agent-kpi-label">{metric.label}</span>
                          <TrendingUp size={16} className="agent-kpi-trend" />
                        </div>
                        <strong className="agent-kpi-val">{metric.value}</strong>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* 3. Deux colonnes : Insights & Avertissements */}
              <div className="agent-dual-grid">
                {/* Insights */}
                <section className="agent-result-card agent-insights-card">
                  <div className="agent-card-header">
                    <div className="agent-card-icon-title">
                      <span className="agent-icon-badge badge-emerald"><Target size={18} /></span>
                      <div>
                        <p className="eyebrow">{txt.agentInsightsEyebrow}</p>
                        <h3>{txt.agentInsightsTitle}</h3>
                      </div>
                    </div>
                    <span className="agent-count-pill">{agentResult.insights?.length || 0} {txt.agentInsightsCount}</span>
                  </div>
                  <div className="agent-insights-list">
                    {agentResult.insights?.map((insight, index) => (
                      <div className="agent-insight-item" key={index}>
                        <span className="agent-insight-index">0{index + 1}</span>
                        <p>{insight}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Avertissements & Qualité des données */}
                <section className="agent-result-card agent-warnings-card">
                  <div className="agent-card-header">
                    <div className="agent-card-icon-title">
                      <span className="agent-icon-badge badge-amber"><AlertCircle size={18} /></span>
                      <div>
                        <p className="eyebrow">{txt.agentWarningsEyebrow}</p>
                        <h3>{txt.agentWarningsTitle}</h3>
                      </div>
                    </div>
                    <span className="agent-count-pill">
                      {agentResult.warnings?.length ? `${agentResult.warnings.length} ${txt.agentWarningsCount}` : txt.agentConforme}
                    </span>
                  </div>
                  <div className="agent-warnings-list">
                    {agentResult.warnings && agentResult.warnings.length > 0 ? (
                      agentResult.warnings.map((warning, index) => (
                        <div className="agent-warning-item" key={index}>
                          <AlertTriangle size={18} className="agent-warning-icon" />
                          <p>{warning}</p>
                        </div>
                      ))
                    ) : (
                      <div className="agent-healthy-state">
                        <CheckCircle2 size={32} />
                        <h4>{txt.agentIntegrityOk}</h4>
                        <p>{txt.agentIntegrityOkSub}</p>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}
        </>}

        {isAdmin && activeTab === 'marketplace_admin' && <>
          <PageHeading eyebrow="ADMINISTRATION · CATALOGUE" title="Gestion des Produits" description="Ajoutez de nouveaux équipements au catalogue ou supprimez des références existantes." action={<span className="admin-label"><ShieldCheck size={18} /> Vue administrateur</span>} />
          <div className="marketplace-admin-toolbar">
            <button className="button button-primary" onClick={() => { setShowAddProductModal(true); setAddProductError(''); }}>
              <Plus size={18} /> Ajouter un produit
            </button>
            <span className="table-secondary">{produits.length} produit{produits.length > 1 ? 's' : ''} au catalogue</span>
          </div>
          <div className="marketplace-admin-grid">
            {produits.map(p => (
              <article key={p.id} className="marketplace-admin-card">
                <div className="marketplace-admin-img">
                  <img src={p.photos[0]} alt={p.nom} onError={e => { (e.currentTarget as HTMLImageElement).src = companyLogo; }} />
                  <span className="product-category">{p.categorie}</span>
                </div>
                <div className="marketplace-admin-body">
                  <p className="product-reference">{p.reference}</p>
                  <h3>{p.nom}</h3>
                  <p className="table-secondary" style={{ fontSize: '13px', margin: '4px 0 10px' }}>{p.description.slice(0, 80)}…</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <strong style={{ color: 'var(--green)', fontSize: '15px' }}>{p.prixVente.toLocaleString('fr-FR')} TND</strong>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        className="icon-button edit-action"
                        aria-label={`Modifier ${p.nom}`}
                        title="Modifier ce produit"
                        onClick={() => openEditProduct(p)}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        className="icon-button delete-action"
                        aria-label={`Supprimer ${p.nom}`}
                        title="Supprimer ce produit"
                        onClick={() => handleDeleteProduct(p.id, p.nom)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>}

        {isAdmin && activeTab === 'chatbot_admin' && <>
          <PageHeading
            eyebrow={txt.copilotEyebrow}
            title={txt.copilotTitle}
            description={txt.copilotDesc}
            action={<span className="admin-label"><Bot size={18} /> {txt.copilotActive}</span>}
          />
          <section className="panel admin-copilot-panel">
            <div className="copilot-page-header">
              <div className="copilot-brand-badge">
                <div className="copilot-icon-circle"><Bot size={24} /></div>
                <div>
                  <h3>{txt.copilotSubTitle}</h3>
                  <p>{txt.copilotEngineDesc}</p>
                </div>
              </div>
              <button
                type="button"
                className="button button-outline copilot-clear-btn"
                onClick={() => setChatMessages([])}
                title="Effacer et recommencer la conversation"
              >
                {txt.copilotNewSession}
              </button>
            </div>

            {/* Suggestions de questions rapides */}
            <div className="copilot-quick-prompts">
              <span className="copilot-prompt-title"><Sparkles size={14} /> {txt.copilotQuickPrompts}</span>
              <div className="copilot-prompt-chips">
                {txt.copilotChips.map((prompt, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    className="copilot-chip"
                    onClick={() => {
                      setChatInput(prompt);
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Fenêtre de discussion principale */}
            <div className="copilot-chat-window">
              {chatMessages.length === 0 && (
                <div className="copilot-empty-state">
                  <div className="copilot-empty-icon"><Bot size={44} /></div>
                  <h4>{txt.copilotHello}</h4>
                  <p>{txt.copilotIntro}</p>
                  <p className="copilot-tip-text">{txt.copilotTip}</p>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`copilot-chat-row copilot-row-${msg.role}`}>
                  <div className="copilot-msg-avatar">
                    {msg.role === 'assistant' ? <Bot size={18} /> : <span>AD</span>}
                  </div>
                  <div className="copilot-msg-bubble">
                    <div className="copilot-msg-author">
                      <strong>{msg.role === 'assistant' ? 'SEMIA Copilot' : txt.copilotAdminName}</strong>
                    </div>
                    <div className="copilot-msg-text">
                      {msg.role === 'assistant' ? (
                        <FormattedCopilotMessage content={msg.content} />
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="copilot-chat-row copilot-row-assistant">
                  <div className="copilot-msg-avatar"><Bot size={18} /></div>
                  <div className="copilot-msg-bubble">
                    <div className="copilot-msg-author"><strong>SEMIA Copilot</strong></div>
                    <div className="copilot-typing-indicator">
                      <Loader2 size={16} className="animate-spin" /> {txt.copilotGenerating}
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Zone de saisie */}
            <div className="copilot-input-container">
              <input
                className="copilot-text-input"
                type="text"
                placeholder={txt.copilotPlaceholder}
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChatMessage(); } }}
                disabled={chatLoading}
              />
              <button
                type="button"
                className="button button-primary copilot-send-button"
                onClick={sendChatMessage}
                disabled={!chatInput.trim() || chatLoading}
              >
                {chatLoading ? <Loader2 size={18} className="animate-spin" /> : <><Send size={18} /> {txt.copilotSend}</>}
              </button>
            </div>
          </section>
        </>}

        <footer className="app-footer"><span>{txt.rights}</span><span className="footer-contact"><MapPin size={16} /> {txt.location} <i /> <a href="mailto:commercial@semia.tn">commercial@semia.tn</a><a className="facebook-link" href="https://www.facebook.com/profile.php?id=100083036065526&locale=fr_FR" target="_blank" rel="noopener noreferrer" aria-label="SEMIA sur Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4z" /></svg></a><a className="linkedin-link" href="https://www.linkedin.com/in/semia-semia-5824123a9/?isSelfProfile%3Dtrue" target="_blank" rel="noopener noreferrer" aria-label="SEMIA sur LinkedIn"><Linkedin size={18} /></a></span></footer>
      </main>
    </div>

    {/* ── Modal Ajouter Produit ─────────────────────────────────────────── */}
    {showAddProductModal && (
      <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setShowAddProductModal(false); }}>
        <section className="dialog add-product-dialog" role="dialog" aria-modal="true" aria-labelledby="add-product-title">
          <button className="dialog-close" onClick={() => setShowAddProductModal(false)} aria-label="Fermer"><X size={22} /></button>
          <div style={{ marginBottom: 24 }}>
            <p className="eyebrow">ADMINISTRATION · CATALOGUE</p>
            <h2 id="add-product-title" style={{ margin: '4px 0 6px' }}>Ajouter un produit</h2>
            <p style={{ color: 'var(--muted)', fontSize: '14px' }}>Le produit sera visible immédiatement dans le catalogue.</p>
          </div>
          {addProductError && <div className="admin-auth-error-banner"><AlertTriangle size={15} /> {addProductError}</div>}
          <form className="add-product-form" onSubmit={handleAddProduct}>
            <div className="form-row">
              <label className="form-label">Nom du produit <em>*</em>
                <input required value={newProductForm.nom} onChange={e => setNewProductForm({ ...newProductForm, nom: e.target.value })} placeholder="ex: Charrue brabant 5 corps" />
              </label>
              <label className="form-label">Référence <em>*</em>
                <input required value={newProductForm.reference} onChange={e => setNewProductForm({ ...newProductForm, reference: e.target.value })} placeholder="ex: SEM-CH-2026" />
              </label>
            </div>
            <div className="form-row">
              <label className="form-label">Catégorie <em>*</em>
                <div className="select-wrap" style={{ width: '100%' }}>
                  <select value={newProductForm.categorie} onChange={e => setNewProductForm({ ...newProductForm, categorie: e.target.value })}>
                    <option value="">Choisir une catégorie…</option>
                    {Array.from(new Set(produits.map(p => p.categorie))).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    <option value="Autre">Autre</option>
                  </select>
                  <ChevronDown size={18} />
                </div>
              </label>
              <label className="form-label">Prix de vente (TND)
                <input type="number" min="0" value={newProductForm.prixVente} onChange={e => setNewProductForm({ ...newProductForm, prixVente: e.target.value })} placeholder="ex: 12500" />
              </label>
            </div>
            <label className="form-label">Description
              <textarea rows={3} value={newProductForm.description} onChange={e => setNewProductForm({ ...newProductForm, description: e.target.value })} placeholder="Description de l'équipement…" />
            </label>
            <div className="form-row">
              <label className="form-label">Dimensions
                <input value={newProductForm.dimensions} onChange={e => setNewProductForm({ ...newProductForm, dimensions: e.target.value })} placeholder="ex: L 2800 × l 2200 mm" />
              </label>
              <label className="form-label">Poids (kg)
                <input type="number" min="0" value={newProductForm.poids} onChange={e => setNewProductForm({ ...newProductForm, poids: e.target.value })} placeholder="ex: 850" />
              </label>
            </div>
            <div className="form-row">
              <label className="form-label">Matière principale
                <input value={newProductForm.matiere} onChange={e => setNewProductForm({ ...newProductForm, matiere: e.target.value })} placeholder="ex: Acier au bore 46MnB5" />
              </label>
              <label className="form-label">Version
                <input value={newProductForm.version} onChange={e => setNewProductForm({ ...newProductForm, version: e.target.value })} placeholder="ex: 2.0" />
              </label>
            </div>
            <div className="dialog-actions" style={{ marginTop: 20 }}>
              <button type="button" className="button button-outline" onClick={() => setShowAddProductModal(false)}>Annuler</button>
              <button type="submit" className="button button-primary"><Plus size={18} /> Ajouter au catalogue</button>
            </div>
          </form>
        </section>
      </div>
    )}

    {/* ── Modal Modifier Produit ─────────────────────────────────────────── */}
    {editProductId && (
      <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setEditProductId(null); }}>
        <section className="dialog add-product-dialog" role="dialog" aria-modal="true" aria-labelledby="edit-product-title">
          <button className="dialog-close" onClick={() => setEditProductId(null)} aria-label="Fermer"><X size={22} /></button>
          <div style={{ marginBottom: 24 }}>
            <p className="eyebrow">ADMINISTRATION · ÉDITION</p>
            <h2 id="edit-product-title" style={{ margin: '4px 0 6px' }}>Modifier le produit</h2>
            <p style={{ color: 'var(--muted)', fontSize: '14px' }}>Modifiez les caractéristiques, le prix, la description ou les dimensions.</p>
          </div>
          {editProductError && <div className="admin-auth-error-banner"><AlertTriangle size={15} /> {editProductError}</div>}
          <form className="add-product-form" onSubmit={handleSaveEditProduct}>
            <div className="form-row">
              <label className="form-label">Nom du produit <em>*</em>
                <input required value={editProductForm.nom} onChange={e => setEditProductForm({ ...editProductForm, nom: e.target.value })} placeholder="Nom de l'équipement" />
              </label>
              <label className="form-label">Référence <em>*</em>
                <input required value={editProductForm.reference} onChange={e => setEditProductForm({ ...editProductForm, reference: e.target.value })} placeholder="Référence technique" />
              </label>
            </div>
            <div className="form-row">
              <label className="form-label">Catégorie <em>*</em>
                <div className="select-wrap" style={{ width: '100%' }}>
                  <select value={editProductForm.categorie} onChange={e => setEditProductForm({ ...editProductForm, categorie: e.target.value })}>
                    <option value="">Choisir une catégorie…</option>
                    {Array.from(new Set(produits.map(p => p.categorie))).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    <option value="Autre">Autre</option>
                  </select>
                  <ChevronDown size={18} />
                </div>
              </label>
              <label className="form-label">Prix de vente (TND)
                <input type="number" min="0" value={editProductForm.prixVente} onChange={e => setEditProductForm({ ...editProductForm, prixVente: e.target.value })} placeholder="Prix en TND" />
              </label>
            </div>
            <label className="form-label">Description
              <textarea rows={3} value={editProductForm.description} onChange={e => setEditProductForm({ ...editProductForm, description: e.target.value })} placeholder="Description détaillée de l'équipement…" />
            </label>
            <div className="form-row">
              <label className="form-label">Dimensions
                <input value={editProductForm.dimensions} onChange={e => setEditProductForm({ ...editProductForm, dimensions: e.target.value })} placeholder="ex: L 2800 × l 2200 mm" />
              </label>
              <label className="form-label">Poids (kg)
                <input type="number" min="0" value={editProductForm.poids} onChange={e => setEditProductForm({ ...editProductForm, poids: e.target.value })} placeholder="Poids en kg" />
              </label>
            </div>
            <div className="form-row">
              <label className="form-label">Matière principale
                <input value={editProductForm.matiere} onChange={e => setEditProductForm({ ...editProductForm, matiere: e.target.value })} placeholder="ex: Acier au bore 46MnB5" />
              </label>
              <label className="form-label">Version
                <input value={editProductForm.version} onChange={e => setEditProductForm({ ...editProductForm, version: e.target.value })} placeholder="ex: 2.0" />
              </label>
            </div>
            <div className="dialog-actions" style={{ marginTop: 20 }}>
              <button type="button" className="button button-outline" onClick={() => setEditProductId(null)}>Annuler</button>
              <button type="submit" className="button button-primary"><Check size={18} /> Enregistrer les modifications</button>
            </div>
          </form>
        </section>
      </div>
    )}

    {modalProd && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setModalProd(null); }}><section className="dialog product-dialog" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title"><button className="dialog-close" onClick={() => setModalProd(null)} aria-label="Fermer"><X size={22} /></button>
      <div className="dialog-image">
        <img src={modalProd.photos[modalPhotoIndex] || modalProd.photos[0]} alt={modalProd.nom} onError={e => { (e.currentTarget as HTMLImageElement).src = companyLogo; }} />
        <span className="product-category">{modalProd.categorie}</span>
        {modalProd.photos.length > 1 && (
          <div className="dialog-photo-counter">
            {modalPhotoIndex + 1} / {modalProd.photos.length}
          </div>
        )}
      </div>
      {modalProd.photos.length > 1 && (
        <div className="dialog-thumbnails">
          {modalProd.photos.map((photo, pIdx) => (
            <button
              key={pIdx}
              type="button"
              className={`dialog-thumb ${modalPhotoIndex === pIdx ? 'dialog-thumb-active' : ''}`}
              onClick={() => setModalPhotoIndex(pIdx)}
              aria-label={`Photo ${pIdx + 1}`}
            >
              <img src={photo} alt="" />
            </button>
          ))}
        </div>
      )}
      <div className="dialog-content"><p className="product-reference">{modalProd.reference}<span>Version {modalProd.version}</span></p><h2 id="product-dialog-title">{modalProd.nom}</h2><p className="dialog-description">{modalProd.description}</p><div className="detail-grid"><div><small>Dimensions</small><strong>{modalProd.dimensions}</strong></div><div><small>Poids</small><strong>{modalProd.poids.toLocaleString('fr-FR')} kg</strong></div><div><small>Matière principale</small><strong>{modalProd.matiere}</strong></div><div><small>Documentation</small><strong>{modalProd.fichiersTechniques.length} fichier(s) technique(s)</strong></div></div><div className="dialog-price"><span>{txt.indicativePrice}</span><strong>{money(modalProd.prixVente)}</strong></div><div className="dialog-actions"><button className="button button-outline" onClick={() => setNotice(`Documents disponibles : ${modalProd.fichiersTechniques.join(', ')}`)}><ArrowDownToLine size={18} /> Documentation</button><button className="button button-primary" onClick={() => { setDevisModalProd(modalProd); setModalProd(null); }}>{txt.requestQuote} <ArrowRight size={18} /></button></div></div></section></div>}

    {aboutLightboxImg && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setAboutLightboxImg(null); }}>
      <section className="dialog about-lightbox-dialog" role="dialog" aria-modal="true">
        <button className="dialog-close" onClick={() => setAboutLightboxImg(null)} aria-label="Fermer"><X size={22} /></button>
        <div className="lightbox-image-wrap">
          <img src={aboutLightboxImg.src} alt={aboutLightboxImg.title} />
        </div>
        <div className="lightbox-caption">
          <span className="gallery-badge" style={{ position: 'static', display: 'inline-block', marginBottom: 10 }}>{aboutLightboxImg.badge}</span>
          <h3>{aboutLightboxImg.title}</h3>
          <p>{aboutLightboxImg.desc}</p>
        </div>
      </section>
    </div>}
    {devisModalProd && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setDevisModalProd(null); }}><section className="dialog quote-dialog" role="dialog" aria-modal="true" aria-labelledby="quote-dialog-title"><button className="dialog-close" onClick={() => setDevisModalProd(null)} aria-label="Fermer"><X size={22} /></button>{quoteSuccess ? <div className="success-state"><span><CheckCircle2 size={34} /></span><h2>Demande envoyée</h2><p>Merci pour votre intérêt. Notre équipe commerciale reviendra vers vous prochainement.</p></div> : <><div className="quote-dialog-heading"><p className="eyebrow">PARLONS DE VOTRE PROJET</p><h2 id="quote-dialog-title">{txt.requestQuote}</h2><p>Pour : <strong>{devisModalProd.nom}</strong></p></div><form className="quote-form" onSubmit={submitQuote}><label className="form-label">{txt.formName} <em>*</em><input required autoFocus value={quoteForm.nom} onChange={e => setQuoteForm({ ...quoteForm, nom: e.target.value })} placeholder="Votre nom" /></label><label className="form-label">Entreprise<input value={quoteForm.entreprise} onChange={e => setQuoteForm({ ...quoteForm, entreprise: e.target.value })} placeholder="Nom de votre entreprise" /></label><div className="form-row"><label className="form-label">{txt.formEmail}<input type="email" value={quoteForm.email} onChange={e => setQuoteForm({ ...quoteForm, email: e.target.value })} placeholder="nom@entreprise.tn" /></label><label className="form-label">{txt.formPhone} <em>*</em><input required type="tel" value={quoteForm.tel} onChange={e => setQuoteForm({ ...quoteForm, tel: e.target.value })} placeholder="+216 …" /></label></div><label className="form-label">{txt.formMessage}<textarea rows={4} value={quoteForm.message} onChange={e => setQuoteForm({ ...quoteForm, message: e.target.value })} placeholder="Quantité, lieu de livraison, détails utiles…" /></label><button className="button button-primary submit-button" type="submit"><Send size={18} /> Envoyer ma demande</button><small className="form-privacy">Les informations fournies servent uniquement au traitement de votre demande.</small></form></>}</section></div>}

    {adminModalOpen && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) { setAdminModalOpen(false); setAdminForm({ identifier: '', password: '' }); setAdminConfirmPassword(''); setAdminFormErrors({}); } }}>
      <section className="dialog admin-auth-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-dialog-title">
        <button className="dialog-close" onClick={() => { setAdminModalOpen(false); setAdminForm({ identifier: '', password: '' }); setAdminConfirmPassword(''); setAdminFormErrors({}); }} aria-label="Fermer"><X size={22} /></button>

        <div className="admin-auth-header">
          <div className="admin-auth-icon-wrap"><ShieldCheck size={30} /></div>
          <p className="eyebrow">ACCES SECURISE - SEMIA</p>
          <h2 id="admin-dialog-title">{txt.adminTitle}</h2>
          <p>Entrez vos identifiants pour acceder a l&apos;espace administration.</p>
        </div>

        <form className="admin-auth-form" onSubmit={handleAdminLogin} noValidate>

          {adminFormErrors.general && (
            <div className="admin-auth-error-banner">
              <Lock size={15} /> {adminFormErrors.general}
            </div>
          )}

          <label className="form-label" htmlFor="admin-identifier">CIN ou email <em>*</em>
            <input id="admin-identifier" type="text" autoComplete="off" autoFocus value={adminForm.identifier}
              onChange={e => setAdminForm({ ...adminForm, identifier: e.target.value })} placeholder="CIN ou adresse e-mail" />
          </label>
          <label className="form-label" htmlFor="admin-pw">Mot de passe <em>*</em>
            <div className="pw-input-wrap"><input id="admin-pw" type={adminShowPw ? 'text' : 'password'} required value={adminForm.password}
              onChange={e => setAdminForm({ ...adminForm, password: e.target.value })} placeholder="Mot de passe" />
              <button type="button" className="pw-toggle" onClick={() => setAdminShowPw(v => !v)} aria-label={adminShowPw ? 'Masquer' : 'Afficher'}>
                {adminShowPw ? <Unlock size={16} /> : <Lock size={16} />}
              </button></div>
          </label>
          <label className="form-label" htmlFor="admin-confirm">Vérification mot de passe <em>*</em>
            <div className="pw-input-wrap"><input id="admin-confirm" type={adminShowConfirm ? 'text' : 'password'} required value={adminConfirmPassword}
              onChange={e => setAdminConfirmPassword(e.target.value)} placeholder="Répétez le mot de passe" />
              <button type="button" className="pw-toggle" onClick={() => setAdminShowConfirm(v => !v)} aria-label={adminShowConfirm ? 'Masquer' : 'Afficher'}>
                {adminShowConfirm ? <Unlock size={16} /> : <Lock size={16} />}
              </button></div>
            {adminConfirmPassword && (adminForm.password === adminConfirmPassword ? <span className="field-success"><Check size={13} /> Mots de passe identiques</span> : <span className="field-error">Les mots de passe ne correspondent pas.</span>)}
          </label>

          <button className="button button-primary admin-submit-btn" type="submit">
            <ShieldCheck size={18} /> {txt.adminAccess}
          </button>

          <p className="admin-auth-hint"><Lock size={12} /> Acces reserve aux administrateurs SEMIA.</p>
        </form>
      </section>
    </div>}
  </div>;
}
