import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Globe } from "lucide-react";
import { loginUser } from "./authservice";
import { useAuth } from "../context/AuthContext";

type Lang = "en" | "te" | "hi";

const translations: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    namePlaceholder: string;
    passwordPlaceholder: string;
    login: string;
    loggingIn: string;
    errorInvalid: string;
    errorEmpty: string;
    errorNetwork: string;
    adminPrompt: string;
    adminLink: string;
    newUser: string;
    create: string;
  }
> = {
  en: {
    title: "Women's Health Intelligence",
    subtitle: "Secure Login for Health Monitoring",
    namePlaceholder: "Name / Roll Number",
    passwordPlaceholder: "Password",
    login: "Login",
    loggingIn: "Logging in...",
    errorInvalid: "Invalid credentials. Please try again.",
    errorEmpty: "Please enter both Name / Roll Number and Password.",
    errorNetwork: "Cannot connect to backend server (http://localhost:5000). Please start the backend.",
    adminPrompt: "Admin user?",
    adminLink: "Go to admin login",
    newUser: "New user?",
    create: "Create an account",
  },
  te: {
    title: "మహిళల ఆరోగ్య మేధస్సు",
    subtitle: "ఆరోగ్య పర్యవేక్షణకు సురక్షిత లాగిన్",
    namePlaceholder: "పేరు / రోల్ నంబర్",
    passwordPlaceholder: "పాస్‌వర్డ్",
    login: "లాగిన్",
    loggingIn: "లాగిన్ అవుతోంది...",
    errorInvalid: "తప్పు వివరాలు. మళ్లీ ప్రయత్నించండి.",
    errorEmpty: "దయచేసి పేరు / రోల్ నంబర్ మరియు పాస్‌వర్డ్ నమోదు చేయండి.",
    errorNetwork: "బ్యాకెండ్ సర్వర్ (http://localhost:5000) కు కనెక్ట్ కాలేకపోయింది.",
    adminPrompt: "అడ్మిన్ వినియోగదారా?",
    adminLink: "అడ్మిన్ లాగిన్‌కు వెళ్లండి",
    newUser: "కొత్త వినియోగదారా?",
    create: "ఖాతా సృష్టించండి",
  },
  hi: {
    title: "महिला स्वास्थ्य बुद्धिमत्ता",
    subtitle: "स्वास्थ्य निगरानी के लिए सुरक्षित लॉगिन",
    namePlaceholder: "नाम / रोल नंबर",
    passwordPlaceholder: "पासवर्ड",
    login: "लॉगिन",
    loggingIn: "लॉगिन हो रहा है...",
    errorInvalid: "गलत जानकारी। कृपया पुनः प्रयास करें।",
    errorEmpty: "कृपया नाम / रोल नंबर और पासवर्ड दोनों दर्ज करें।",
    errorNetwork: "बैकएंड सर्वर (http://localhost:5000) से कनेक्ट नहीं हो पा रहा है।",
    adminPrompt: "एडमिन उपयोगकर्ता?",
    adminLink: "एडमिन लॉगिन पर जाएं",
    newUser: "नए उपयोगकर्ता?",
    create: "खाता बनाएं",
  },
};

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const initialLang = (localStorage.getItem("lang") as Lang) || "en";
  const [lang, setLang] = useState<Lang>(
    initialLang in translations ? initialLang : "en"
  );
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    identifier: "",
    password: "",
  });
  const [error, setError] = useState("");

  const t = translations[lang];

  const handleLanguageChange = (nextLang: Lang) => {
    setLang(nextLang);
    localStorage.setItem("lang", nextLang);
    setShowLangMenu(false);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError("");

    if (!form.identifier.trim() || !form.password) {
      setError(t.errorEmpty);
      return;
    }

    try {
      setLoading(true);
      const response = await loginUser({
        identifier: form.identifier.trim(),
        password: form.password,
      });
      const loggedInUser = response.user || (response as any);
      login(loggedInUser);

      if (loggedInUser.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err: any) {
      if (!err?.response) {
        setError(t.errorNetwork);
      } else {
        setError(err.response?.data?.error || t.errorInvalid);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-white px-4">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-purple-100">
        {/* Language Selector */}
        <div className="absolute top-4 right-4">
          <button
            type="button"
            onClick={() => setShowLangMenu((prev) => !prev)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-gray-700 text-xs font-semibold transition"
          >
            <Globe className="w-3.5 h-3.5 text-purple-600" />
            {lang.toUpperCase()}
          </button>

          {showLangMenu && (
            <div className="absolute right-0 mt-1 w-28 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-20">
              {(["en", "te", "hi"] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleLanguageChange(code)}
                  className={`w-full text-left px-3 py-1.5 text-xs hover:bg-purple-50 ${
                    lang === code
                      ? "font-semibold text-purple-600"
                      : "text-gray-700"
                  }`}
                >
                  {code === "en"
                    ? "EN - English"
                    : code === "te"
                    ? "TE - తెలుగు"
                    : "HI - हिंदी"}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Header */}
        <div className="text-center mb-7 pt-2">
          <div className="mx-auto w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-md">
            <img src="/images/qubitedge-logo.png" alt="qubitedge" className="w-16" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-gray-900">{t.title}</h1>
          <p className="text-sm text-gray-500 mt-1">{t.subtitle}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={form.identifier}
            placeholder={t.namePlaceholder}
            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
            onChange={(e) =>
              setForm({ ...form, identifier: e.target.value })
            }
          />

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={form.password}
              placeholder={t.passwordPlaceholder}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {error && (
            <p className="text-xs text-red-500 font-medium">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-1 py-2.5 rounded-lg text-white text-sm font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 disabled:opacity-60 transition shadow-sm"
          >
            {loading ? t.loggingIn : t.login}
          </button>
        </form>

        {/* Footer Links */}
        <div className="mt-5 text-center space-y-2 text-sm text-gray-500">
          <p>
            {t.adminPrompt}{" "}
            <button
              type="button"
              onClick={() => navigate("/admin-login")}
              className="font-semibold text-purple-600 hover:underline"
            >
              {t.adminLink}
            </button>
          </p>
          <p>
            {t.newUser}{" "}
            <button
              type="button"
              onClick={() => navigate("/signup")}
              className="font-semibold text-purple-600 hover:underline"
            >
              {t.create}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
