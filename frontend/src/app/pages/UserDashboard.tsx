import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  Droplets,
  Activity,
  Globe,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  Check,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = 'http://localhost:5000/api';

type Lang = 'en' | 'te' | 'hi';

interface TipCard {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  image: string;
  tips: string[];
}

export default function HealthDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTip, setSelectedTip] = useState<TipCard | null>(null);

  const initialLang = (localStorage.getItem('lang') as Lang) || 'en';
  const [lang, setLang] = useState<Lang>(
    ['en', 'te', 'hi'].includes(initialLang) ? initialLang : 'en'
  );

  const translations = {
    en: {
      appTitle: "Women's Health Intelligence",
      subtitle: 'AI-Powered Anaemia & PCOD Care Platform',
      welcome: 'Welcome back',
      welcomeDesc:
        'Empowering adolescent girls with AI-driven health insights for early detection and prevention of Anaemia & PCOD',
      weeklyTips: 'Weekly Health Tips',
      explore: 'Tap to explore →',
      tools: 'Health Screening Tools',
      loading: 'Loading your dashboard...',
      profile: 'Profile',
      logout: 'Logout',
      footer: 'Built for preventive healthcare using AI',
      disclaimer: 'AI predictions are assistive and not a medical diagnosis',
      features: {
        anaemia: {
          title: 'Anaemia Detector',
          desc: 'AI-based screening using haemoglobin levels and body parameters for early detection.',
          btn: 'Check Anaemia',
        },
        pcod: {
          title: 'PCOD Detector',
          desc: 'AI-based risk prediction using menstrual patterns and health indicators for preventive care.',
          btn: 'Check PCOD',
        },
        combined: {
          title: 'Combined Health Assessment',
          desc: 'Integrated Anaemia and PCOD health analysis for comprehensive screening and wellness insights.',
          btn: 'Check Overall Health',
        },
      },
      tips: [
        {
          id: 'yoga',
          emoji: '🧘',
          title: 'Yoga & Meditation',
          subtitle: 'Mind-body wellness',
          image: '/images/yoga.jpg',
          tips: [
            'Practice 10 minutes of deep diaphragmatic breathing daily to reduce cortisol and stress.',
            'Try gentle poses like Butterfly (Baddha Konasana) and Child’s Pose to support pelvic blood flow.',
            'Maintain a consistent sleep schedule (7–8 hours) to help regulate menstrual hormones.',
          ],
        },
        {
          id: 'nutrition',
          emoji: '🥗',
          title: 'Nutrition Guide',
          subtitle: 'Healthy foods for women',
          image: '/images/nutrition.jpg',
          tips: [
            'Include iron-rich foods like spinach, lentils, beetroot, dates, and jaggery.',
            'Pair plant-based iron with Vitamin C (citrus, amla, bell peppers) to boost absorption.',
            'Choose low-GI whole foods and avoid tea/coffee immediately after meals.',
          ],
        },
        {
          id: 'exercise',
          emoji: '🏃‍♀️',
          title: 'Exercise Routines',
          subtitle: 'Stay active, stay healthy',
          image: '/images/exercise.jpg',
          tips: [
            'Aim for at least 30 minutes of brisk walking, cycling, or light strength training 5 days a week.',
            'Regular movement improves insulin sensitivity — especially helpful for PCOD management.',
            'Stay well hydrated before, during, and after every workout.',
          ],
        },
      ],
    },
    te: {
      appTitle: 'మహిళల ఆరోగ్య మేధస్సు',
      subtitle: 'AI ఆధారిత అనీమియా & PCOD సంరక్షణ',
      welcome: 'మళ్లీ స్వాగతం',
      welcomeDesc:
        'అనీమియా మరియు PCOD ను ముందుగా గుర్తించేందుకు AI ఆధారిత ఆరోగ్య సమాచారం',
      weeklyTips: 'వారపు ఆరోగ్య చిట్కాలు',
      explore: 'తెలుసుకోవడానికి నొక్కండి →',
      tools: 'ఆరోగ్య స్క్రీనింగ్ సాధనాలు',
      loading: 'డ్యాష్‌బోర్డ్ లోడ్ అవుతోంది...',
      profile: 'ప్రొఫైల్',
      logout: 'లాగ్ అవుట్',
      footer: 'AI ఆధారిత నివారణ ఆరోగ్య సంరక్షణ',
      disclaimer: 'ఇవి వైద్య నిర్ధారణలు కావు',
      features: {
        anaemia: {
          title: 'అనీమియా పరీక్ష',
          desc: 'హిమోగ్లోబిన్ ఆధారంగా AI స్క్రీనింగ్ ద్వారా మెరుగైన ఆరోగ్య ఫలితాలు పొందండి.',
          btn: 'అనీమియా తనిఖీ',
        },
        pcod: {
          title: 'PCOD పరీక్ష',
          desc: 'మాసిక ధర్మ సూచకాల ఆధారంగా ముందస్తు అంచనా మరియు నివారణ సంరక్షణ.',
          btn: 'PCOD తనిఖీ',
        },
        combined: {
          title: 'సంపూర్ణ ఆరోగ్య పరీక్ష',
          desc: 'అనీమియా & PCOD సమగ్ర విశ్లేషణ మరియు సంపూర్ణ ఆరోగ్య సమాచారం.',
          btn: 'ఆరోగ్య స్థితి చూడండి',
        },
      },
      tips: [
        {
          id: 'yoga',
          emoji: '🧘',
          title: 'యోగా & ధ్యానం',
          subtitle: 'మనసు-శరీర ఆరోగ్యం',
          image: '/images/yoga.jpg',
          tips: [
            'ఒత్తిడి తగ్గించుకోవడానికి రోజుకు 10 నిమిషాలు లోతైన శ్వాస వ్యాయామాలు చేయండి.',
            'బటర్‌ఫ్లై పోజ్, చైల్డ్స్ పోజ్ వంటి సులభమైన ఆసనాలు రక్తప్రసరణను మెరుగుపరుస్తాయి.',
            'రోజుకు 7–8 గంటల నిద్ర హార్మోన్ల సమతుల్యతకు సహాయపడుతుంది.',
          ],
        },
        {
          id: 'nutrition',
          emoji: '🥗',
          title: 'పోషకాహార మార్గదర్శి',
          subtitle: 'మహిళలకు ఆరోగ్యకరమైన ఆహారం',
          image: '/images/nutrition.jpg',
          tips: [
            'పాలకూర, పప్పులు, బీట్‌రూట్, ఖర్జూరం, బెల్లం వంటి ఐరన్ అధిక ఆహారం తీసుకోండి.',
            'ఐరన్ బాగా శోషణ కోసం విటమిన్ సి (నిమ్మ, ఉసిరి) కలిపి తినండి.',
            'భోజనం చేసిన వెంటనే టీ/కాఫీ తాగకండి.',
          ],
        },
        {
          id: 'exercise',
          emoji: '🏃‍♀️',
          title: 'వ్యాయామ దినచర్య',
          subtitle: 'చురుకుగా, ఆరోగ్యంగా ఉండండి',
          image: '/images/exercise.jpg',
          tips: [
            'వారానికి 5 రోజులు కనీసం 30 నిమిషాలు నడక లేదా తేలికపాటి వ్యాయామం చేయండి.',
            'నిత్య వ్యాయామం PCOD నియంత్రణకు చాలా సహాయపడుతుంది.',
            'వ్యాయామం ముందు, తర్వాత తగినంత నీరు త్రాగండి.',
          ],
        },
      ],
    },
    hi: {
      appTitle: 'महिला स्वास्थ्य बुद्धिमत्ता',
      subtitle: 'AI आधारित एनीमिया और PCOD देखभाल',
      welcome: 'स्वागत है',
      welcomeDesc:
        'एनीमिया और PCOD की प्रारंभिक पहचान हेतु AI आधारित स्वास्थ्य जानकारी',
      weeklyTips: 'साप्ताहिक स्वास्थ्य सुझाव',
      explore: 'देखने के लिए टैप करें →',
      tools: 'स्वास्थ्य जांच उपकरण',
      loading: 'डैशबोर्ड लोड हो रहा है...',
      profile: 'प्रोफ़ाइल',
      logout: 'लॉगआउट',
      footer: 'AI आधारित निवारक स्वास्थ्य सेवा',
      disclaimer: 'यह चिकित्सीय निदान नहीं है',
      features: {
        anaemia: {
          title: 'एनीमिया जांच',
          desc: 'बेहतर स्वास्थ्य परिणामों के लिए हीमोग्लोबिन आधारित AI स्क्रीनिंग।',
          btn: 'एनीमिया जांचें',
        },
        pcod: {
          title: 'PCOD जांच',
          desc: 'मासिक धर्म संकेतकों पर आधारित निवारक देखभाल और प्रारंभिक स्क्रीनिंग।',
          btn: 'PCOD जांचें',
        },
        combined: {
          title: 'संयुक्त स्वास्थ्य जांच',
          desc: 'एनीमिया और PCOD का व्यापक विश्लेषण और समग्र स्वास्थ्य जानकारी।',
          btn: 'स्वास्थ्य जांचें',
        },
      },
      tips: [
        {
          id: 'yoga',
          emoji: '🧘',
          title: 'योग और ध्यान',
          subtitle: 'मन-शरीर कल्याण',
          image: '/images/yoga.jpg',
          tips: [
            'तनाव कम करने के लिए रोज़ाना 10 मिनट गहरी साँस लेने का अभ्यास करें।',
            'बटरफ्लाई पोज़ और चाइल्ड पोज़ जैसे हल्के आसन रक्त प्रवाह सुधारते हैं।',
            'हार्मोन संतुलन के लिए रोज़ 7–8 घंटे की नींद लें।',
          ],
        },
        {
          id: 'nutrition',
          emoji: '🥗',
          title: 'पोषण मार्गदर्शिका',
          subtitle: 'महिलाओं के लिए स्वस्थ भोजन',
          image: '/images/nutrition.jpg',
          tips: [
            'पालक, दालें, चुकंदर, खजूर और गुड़ जैसे आयरन युक्त आहार लें।',
            'बेहतर आयरन अवशोषण के लिए विटामिन C (नींबू, आंवला) साथ में लें।',
            'भोजन के तुरंत बाद चाय/कॉफी से बचें।',
          ],
        },
        {
          id: 'exercise',
          emoji: '🏃‍♀️',
          title: 'व्यायाम दिनचर्या',
          subtitle: 'सक्रिय रहें, स्वस्थ रहें',
          image: '/images/exercise.jpg',
          tips: [
            'हफ्ते में 5 दिन कम से कम 30 मिनट तेज़ चलना या हल्का व्यायाम करें।',
            'नियमित व्यायाम PCOD प्रबंधन में विशेष रूप से मददगार है।',
            'व्यायाम के दौरान पर्याप्त पानी पिएं।',
          ],
        },
      ],
    },
  };

  const t = translations[lang];

  const features = [
    {
      id: 1,
      icon: Droplets,
      title: t.features.anaemia.title,
      description: t.features.anaemia.desc,
      buttonText: t.features.anaemia.btn,
      iconBg: 'bg-purple-50 text-purple-600',
      route: '/anaemia-check',
    },
    {
      id: 2,
      icon: Heart,
      title: t.features.pcod.title,
      description: t.features.pcod.desc,
      buttonText: t.features.pcod.btn,
      iconBg: 'bg-pink-50 text-pink-600',
      route: '/pcod-check',
    },
    {
      id: 3,
      icon: Activity,
      title: t.features.combined.title,
      description: t.features.combined.desc,
      buttonText: t.features.combined.btn,
      iconBg: 'bg-indigo-50 text-indigo-600',
      route: '/combined-check',
    },
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('auth_token');
        if (!token) {
          navigate('/login');
          return;
        }
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          setUserData(JSON.parse(storedUser));
        }
        const userResponse = await fetch(`${API_BASE_URL}/auth/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (userResponse.ok) {
          const payload = await userResponse.json();
          const profileUser = payload.user || payload;
          setUserData(profileUser);
          localStorage.setItem('user', JSON.stringify(profileUser));
        } else if (userResponse.status === 401) {
          logout();
          navigate('/login');
          return;
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        logout();
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [navigate, logout]);

  const handleProfileClick = async (action: 'profile' | 'logout') => {
    if (action === 'logout') {
      try {
        const token = localStorage.getItem('auth_token');
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      } catch (err) {
        console.error('Logout error:', err);
      } finally {
        logout();
        navigate('/login');
      }
    } else {
      navigate('/profile');
    }
    setShowProfileMenu(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-white">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-sm text-gray-600 font-medium">{t.loading}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#faf5ff] via-[#fdf2f8] to-[#f8f4ff]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-purple-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-3.5 flex items-center justify-between">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate('/dashboard')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-md">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-tight">
                {t.appTitle}
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">{t.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const next: Lang = lang === 'en' ? 'te' : lang === 'te' ? 'hi' : 'en';
                setLang(next);
                localStorage.setItem('lang', next);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-purple-50 transition"
            >
              <Globe className="w-4 h-4 text-purple-600" />
              {lang.toUpperCase()}
            </button>

            <div className="relative">
              <button
                onClick={() => setShowProfileMenu((prev) => !prev)}
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-purple-50 transition"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-white text-sm font-bold flex items-center justify-center">
                  {userData?.full_name?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="hidden sm:block text-sm font-semibold text-gray-800">
                  {userData?.full_name || 'User'}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-gray-500 transition-transform ${
                    showProfileMenu ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl border border-purple-100 shadow-lg overflow-hidden z-50">
                  <button
                    onClick={() => handleProfileClick('profile')}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-purple-50 transition"
                  >
                    <User className="w-4 h-4 text-purple-600" />
                    {t.profile}
                  </button>
                  <button
                    onClick={() => handleProfileClick('logout')}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 border-t border-gray-100 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    {t.logout}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 md:px-8 py-6 space-y-8">
        {/* Welcome Banner */}
        <section className="rounded-2xl border border-purple-200/80 bg-gradient-to-r from-[#f5ecff] via-[#f9efff] to-[#fce7f3] px-6 py-5 shadow-sm">
          <div className="flex items-start gap-3">
            <Sparkles className="w-6 h-6 text-purple-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-xl md:text-2xl font-extrabold text-gray-900">
                {t.welcome}, {userData?.full_name || 'User'}! 👋
              </h2>
              <p className="text-sm text-purple-800/80 mt-1">{t.welcomeDesc}</p>
            </div>
          </div>
        </section>

        {/* Weekly Health Tips */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-extrabold text-gray-900">{t.weeklyTips}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {t.tips.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setSelectedTip(card)}
                className="group relative h-64 rounded-2xl overflow-hidden text-left shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-2 border-transparent hover:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
              >
                <img
                  src={card.image}
                  alt={card.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-purple-900/20" />
                <div className="relative h-full p-5 flex flex-col justify-end text-white">
                  <span className="text-3xl mb-2 drop-shadow">{card.emoji}</span>
                  <h4 className="text-xl font-extrabold leading-tight">{card.title}</h4>
                  <p className="text-sm text-white/85 mt-0.5">{card.subtitle}</p>
                  <span className="text-xs font-semibold text-white/95 mt-2.5 group-hover:translate-x-1 transition-transform inline-block">
                    {t.explore}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Health Screening Tools */}
        <section className="space-y-4">
          <h3 className="text-lg font-extrabold text-gray-900">{t.tools}</h3>

          <div className="space-y-3.5">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.id}
                  className="bg-white rounded-2xl border border-purple-100 shadow-sm hover:shadow-md transition p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${feature.iconBg}`}
                    >
                      <Icon className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-gray-900">
                        {feature.title}
                      </h4>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {feature.description}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(feature.route)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-95 shadow-sm transition shrink-0"
                  >
                    <Check className="w-4 h-4" />
                    {feature.buttonText}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 px-4 text-xs text-gray-500 border-t border-purple-100/70">
        <p className="font-medium text-gray-600">{t.footer}</p>
        <p className="mt-1">{t.disclaimer}</p>
      </footer>

      {/* Wellness Tip Modal */}
      {selectedTip && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedTip(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-44">
              <img
                src={selectedTip.image}
                alt={selectedTip.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
              <button
                onClick={() => setSelectedTip(null)}
                aria-label="Close"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-gray-700 flex items-center justify-center hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-5 text-white">
                <span className="text-2xl">{selectedTip.emoji}</span>
                <h4 className="text-xl font-bold">{selectedTip.title}</h4>
              </div>
            </div>
            <div className="p-5 space-y-3">
              {selectedTip.tips.map((tip, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                  <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{tip}</span>
                </div>
              ))}
              <button
                onClick={() => setSelectedTip(null)}
                className="w-full mt-2 py-2.5 rounded-xl text-white text-sm font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-95"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
