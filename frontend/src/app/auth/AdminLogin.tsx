import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Globe, ShieldCheck } from "lucide-react";
import { loginUser, logoutUser } from "./authservice";
import { useAuth } from "../context/AuthContext";

type Lang = "en" | "te" | "hi";

const translations: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    idPlaceholder: string;
    passwordPlaceholder: string;
    login: string;
    loggingIn: string;
    errorInvalid: string;
    errorNotAdmin: string;
    errorEmpty: string;
    errorNetwork: string;
    userPrompt: string;
    userLink: string;
  }
> = {
  en: {
    title: "Admin Login",
    subtitle: "Women's Health Intelligence Dashboard",
    idPlaceholder: "Admin Name / ID",
    passwordPlaceholder: "Password",
    login: "Login as Admin",
    loggingIn: "Verifying...",
    errorInvalid: "Invalid admin credentials.",
    errorNotAdmin: "Access denied. This account does not have admin privileges.",
    errorEmpty: "Please enter both Admin Name / ID and Password.",
    errorNetwork: "Cannot connect to backend server (http://localhost:5000). Please start the backend.",
    userPrompt: "Regular user?",
    userLink: "Back to user login",
  },
  te: {
    title: "అడ్మిన్ లాగిన్",
    subtitle: "మహిళల ఆరోగ్య మేధస్సు డ్యాష్‌బోర్డ్",
    idPlaceholder: "అడ్మిన్ పేరు / ఐడి",
    passwordPlaceholder: "పాస్‌వర్డ్",
    login: "అడ్మిన్‌గా లాగిన్",
    loggingIn: "తనిఖీ చేస్తోంది...",
    errorInvalid: "తప్పు అడ్మిన్ వివరాలు.",
    errorNotAdmin: "అనుమతి నిరాకరించబడింది. ఈ ఖాతాకు అడ్మిన్ అధికారాలు లేవు.",
    errorEmpty: "దయచేసి అడ్మిన్ పేరు / ఐడి మరియు పాస్‌వర్డ్ నమోదు చేయండి.",
    errorNetwork: "బ్యాకెండ్ సర్వర్ (http://localhost:5000) కు కనెక్ట్ కాలేకపోయింది.",
    userPrompt: "సాధారణ వినియోగదారా?",
    userLink: "యూజర్ లాగిన్‌కు తిరిగి వెళ్లండి",
  },
  hi: {
    title: "एडमिन लॉगिन",
    subtitle: "महिला स्वास्थ्य बुद्धिमत्ता डैशबोर्ड",
    idPlaceholder: "एडमिन नाम / आईडी",
    passwordPlaceholder: "पासवर्ड",
    login: "एडमिन लॉगिन",
    loggingIn: "जाँच हो रही है...",
    errorInvalid: "गलत एडमिन विवरण।",
    errorNotAdmin: "पहुँच अस्वीकृत। इस खाते में एडमिन अधिकार नहीं हैं।",
    errorEmpty: "कृपया एडमिन नाम / आईडी और पासवर्ड दोनों दर्ज करें।",
    errorNetwork: "बैकएंड सर्वर (http://localhost:5000) से कनेक्ट नहीं हो पा रहा है।",
    userPrompt: "सामान्य उपयोगकर्ता?",
    userLink: "यूज़र लॉगिन पर वापस जाएं",
  },
};

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login, logout } = useAuth();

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

      if (loggedInUser.role !== "admin") {
        await logoutUser().catch(() => {});
        logout();
        setError(t.errorNotAdmin);
        return;
      }

      login(loggedInUser);
      navigate("/admin");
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
          <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-gray-900">{t.title}</h1>
          <p className="text-sm text-gray-500 mt-1">{t.subtitle}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={form.identifier}
            placeholder={t.idPlaceholder}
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
            className="w-full mt-1 py-2.5 rounded-lg text-white text-sm font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 disabled:opacity-60 transition shadow-sm"
          >
            {loading ? t.loggingIn : t.login}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-5 text-center text-sm text-gray-500">
          {t.userPrompt}{" "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="font-semibold text-purple-600 hover:underline"
          >
            {t.userLink}
          </button>
        </div>
      </div>
    </div>
  );
}
