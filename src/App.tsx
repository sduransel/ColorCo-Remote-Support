import { useState } from "react";
import { Copy, MessageCircle, RefreshCcw, Download, Monitor, ShieldCheck, Check, Globe, Mail } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SupportFormState } from "./types";
import { translations } from "./translations";

export default function App() {
  const [lang, setLang] = useState<keyof typeof translations>('TR');
  const t = translations[lang];

  const [formData, setFormData] = useState<SupportFormState>({
    companyName: "",
    fullName: "",
    phone: "",
    email: "",
    program: "",
    connectionId: "",
    password: "",
    product: "",
    serialNo: "",
    description: ""
  });
  const [copied, setCopied] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProgramSelect = (program: 'AnyDesk' | 'RustDesk' | 'TeamViewer' | 'Alpemix') => {
    setFormData((prev) => ({ ...prev, program }));
  };

  const isFormValid = Object.entries(formData).every(([key, val]) => key === 'serialNo' || val.trim() !== "");

  const generateMessageText = () => {
    return `${t.whatsappMessagePrefix}

${t.companyName}: ${formData.companyName}
${t.fullName}: ${formData.fullName}
${t.phone}: ${formData.phone}
${t.email}: ${formData.email}
Bağlantı Programı: ${formData.program}
${t.connectionId}: ${formData.connectionId}
${t.password}: ${formData.password}
${t.product}: ${formData.product}
${t.serialNo}: ${formData.serialNo}
${t.descriptionField}: ${formData.description}`;
  };

  const handleWhatsApp = () => {
    if (!isFormValid) {
      alert(t.alertFillAll);
      return;
    }
    const text = encodeURIComponent(generateMessageText());
    window.open(`https://wa.me/905326599500?text=${text}`, "_blank");
  };

  const handleEmail = () => {
    if (!isFormValid) {
      alert(t.alertFillAll);
      return;
    }
    const subject = encodeURIComponent(`ColorCo Global Technical Support - ${formData.companyName}`);
    const body = encodeURIComponent(generateMessageText());
    window.location.href = `mailto:support@colorcoglobal.com?subject=${subject}&body=${body}`;
  };

  const handleCopy = () => {
    if (!isFormValid) {
      alert(t.alertFillAll);
      return;
    }
    navigator.clipboard.writeText(generateMessageText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    if (window.confirm(t.confirmClear)) {
      setFormData({
        companyName: "",
        fullName: "",
        phone: "",
        email: "",
        program: "",
        connectionId: "",
        password: "",
        product: "",
        serialNo: "",
        description: ""
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-orange-200">
      
      {/* Language Bar */}
      <div className="w-full bg-white border-b border-slate-200 px-4 py-3 flex justify-end items-center gap-2 sm:gap-4 shadow-sm z-50 relative">
        <Globe className="w-5 h-5 text-slate-400 mr-2" />
        {(['TR', 'EN', 'RU', 'UZ', 'PT'] as const).map((l) => {
          const flags = { TR: '🇹🇷', EN: '🇬🇧', RU: '🇷🇺', UZ: '🇺🇿', PT: '🇵🇹' };
          return (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`flex items-center gap-2 text-lg font-bold px-3 py-1.5 rounded-lg transition-all ${
                lang === l ? 'bg-slate-100 text-slate-900 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <span className="text-2xl leading-none">{flags[l]}</span>
              {l}
            </button>
          );
        })}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* Left Column - Information & Setup */}
          <div className="lg:col-span-5 flex flex-col">
            {/* Custom Logo (Fallback/CSS representation) */}
            <div className="mb-10 flex flex-col items-center">
              <div className="flex flex-col items-center select-none w-max">
                <span className="text-[3.5rem] font-extrabold tracking-tighter text-slate-900 leading-none">ColorCo.</span>
                <span className="text-[1rem] font-bold tracking-[0.35em] text-slate-900 mt-1 text-center">GLOBAL</span>
              </div>
            </div>

            <h1 className="text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">ColorCo Remote Support</h1>
            <h2 className="text-lg font-bold text-orange-500 mb-8 uppercase tracking-widest">{t.title}</h2>
            
            <p className="text-slate-600 text-lg leading-relaxed mb-8">
              {t.description}
            </p>

            <div className="bg-sky-50 p-6 rounded-2xl border border-sky-100 flex gap-4 mb-8">
              <ShieldCheck className="w-8 h-8 text-sky-600 shrink-0" />
              <p className="text-sm text-sky-800 leading-relaxed font-medium">
                <strong className="block text-sky-900 mb-1">{t.securityNoteTitle}</strong> 
                {t.securityNote}
              </p>
            </div>

            {/* Desktop Footer */}
            <div className="hidden lg:block mb-8 text-sm">
              <p className="font-bold text-slate-700 mb-6">{t.footer}</p>
              <div className="flex flex-col items-center w-full gap-y-3 pt-6 border-t border-slate-200">
                <div className="flex justify-center items-center gap-4 w-full">
                  <span className="text-xs xl:text-[13px] font-black text-slate-400 uppercase tracking-widest text-center">ColorSuit</span>
                  <span className="text-slate-200">•</span>
                  <span className="text-xs xl:text-[13px] font-black text-slate-400 uppercase tracking-widest text-center">Konica Minolta</span>
                </div>
                <div className="flex justify-center items-center gap-3 xl:gap-4 w-full flex-wrap">
                  <span className="text-xs xl:text-[13px] font-black text-slate-400 uppercase tracking-widest text-center">Roaches</span>
                  <span className="text-slate-200 hidden xl:inline">•</span>
                  <span className="text-xs xl:text-[13px] font-black text-slate-400 uppercase tracking-widest text-center">Thouslite</span>
                  <span className="text-slate-200 hidden xl:inline">•</span>
                  <span className="text-xs xl:text-[13px] font-black text-slate-400 uppercase tracking-widest text-center">Daelim</span>
                  <span className="text-slate-200 hidden xl:inline">•</span>
                  <span className="text-xs xl:text-[13px] font-black text-slate-400 uppercase tracking-widest text-center">c-tex</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 mb-8 lg:mb-0">
              <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-4 text-xl">
                <span className="bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-md shadow-orange-500/30">1</span>
                {t.step1Title}
              </h3>
              
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => handleProgramSelect('AnyDesk')}
                  className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                    formData.program === 'AnyDesk' 
                      ? 'border-orange-500 bg-orange-50 text-orange-700' 
                      : 'border-slate-100 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <Monitor className={`w-8 h-8 ${formData.program === 'AnyDesk' ? 'text-orange-500' : 'text-slate-400'}`} />
                  <span className="font-bold">AnyDesk</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleProgramSelect('RustDesk')}
                  className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                    formData.program === 'RustDesk' 
                      ? 'border-orange-500 bg-orange-50 text-orange-700' 
                      : 'border-slate-100 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <Monitor className={`w-8 h-8 ${formData.program === 'RustDesk' ? 'text-orange-500' : 'text-slate-400'}`} />
                  <span className="font-bold">RustDesk</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleProgramSelect('TeamViewer')}
                  className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                    formData.program === 'TeamViewer' 
                      ? 'border-orange-500 bg-orange-50 text-orange-700' 
                      : 'border-slate-100 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <Monitor className={`w-8 h-8 ${formData.program === 'TeamViewer' ? 'text-orange-500' : 'text-slate-400'}`} />
                  <span className="font-bold">TeamViewer</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleProgramSelect('Alpemix')}
                  className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                    formData.program === 'Alpemix' 
                      ? 'border-orange-500 bg-orange-50 text-orange-700' 
                      : 'border-slate-100 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <Monitor className={`w-8 h-8 ${formData.program === 'Alpemix' ? 'text-orange-500' : 'text-slate-400'}`} />
                  <span className="font-bold">Alpemix</span>
                </button>
              </div>

              <AnimatePresence>
                {formData.program && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-6 pt-6 border-t border-slate-100">
                      <p className="text-sm text-slate-500 mb-3">{t.downloadPrompt}</p>
                      <a
                        href={
                          formData.program === 'AnyDesk' ? "https://download.anydesk.com/AnyDesk.exe" :
                          formData.program === 'RustDesk' ? "https://github.com/rustdesk/rustdesk/releases/download/1.4.8/rustdesk-1.4.8-x86_64.exe" :
                          formData.program === 'TeamViewer' ? "https://download.teamviewer.com/download/TeamViewer_Setup_x64.exe" :
                          "https://alpemix.com/site/Alpemix.exe"
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white py-3 px-5 rounded-xl font-semibold transition-colors text-sm w-full"
                      >
                        <Download className="w-4 h-4" />
                        {formData.program} {t.download}
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col items-center gap-1">
                <a href="https://www.colorcoglobal.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors p-2">
                  <Globe className="w-4 h-4" />
                  https://www.colorcoglobal.com
                </a>
                <a href="mailto:info@colorcoglobal.com" className="inline-flex items-center justify-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors px-2 pb-2">
                  <Mail className="w-4 h-4" />
                  info@colorcoglobal.com
                </a>
              </div>
            </div>
          </div>

          {/* Right Column - Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 p-8 sm:p-10">
              
              <div className="mb-10">
                <h3 className="font-bold text-slate-900 flex items-center gap-4 text-xl sm:text-2xl mb-2">
                  <span className="bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-md shadow-orange-500/30 shrink-0">2</span>
                  {t.step2Title}
                </h3>
                <p className="text-slate-500 text-sm ml-12">{t.step2Desc}</p>
              </div>

              <form className="space-y-6">
                
                {/* Form Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.companyName} <span className="text-orange-500">*</span></label>
                    <input required type="text" name="companyName" value={formData.companyName} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400 font-medium" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.fullName} <span className="text-orange-500">*</span></label>
                    <input required type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400 font-medium" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.phone} <span className="text-orange-500">*</span></label>
                    <input required type="tel" name="phone" value={formData.phone} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400 font-medium" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.email} <span className="text-orange-500">*</span></label>
                    <input required type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400 font-medium" />
                  </div>
                </div>

                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">
                        {t.connectionId} <span className="text-orange-500">*</span>
                      </label>
                      <input required type="text" name="connectionId" value={formData.connectionId} onChange={handleInputChange} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 font-mono font-bold tracking-wider placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">
                        {t.password} <span className="text-orange-500">*</span>
                      </label>
                      <input required type="text" name="password" value={formData.password} onChange={handleInputChange} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-orange-600 font-mono font-bold tracking-wider placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.product} <span className="text-orange-500">*</span></label>
                    <input required type="text" name="product" value={formData.product} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400 font-medium" placeholder="Örn: Konica Minolta / CM-36d" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.serialNo}</label>
                    <input type="text" name="serialNo" value={formData.serialNo} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400 font-medium" placeholder={t.serialNoPlaceholder} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">{t.descriptionField} <span className="text-orange-500">*</span></label>
                  <textarea required name="description" value={formData.description} onChange={handleInputChange} rows={3} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all resize-none text-slate-900 placeholder:text-slate-400 font-medium" placeholder={t.descPlaceholder}></textarea>
                </div>

                {/* Submit Area */}
                <div className="mt-10 pt-10 border-t border-slate-100">
                  <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-4 text-xl sm:text-2xl">
                    <span className="bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-md shadow-orange-500/30 shrink-0">3</span>
                    {t.step3Title}
                  </h3>

                  <div className="flex flex-col gap-4">
                    {!isFormValid && (
                      <p className="text-orange-600 text-sm font-bold bg-orange-50 p-4 rounded-xl border border-orange-100 text-center mb-2">
                        {t.alertFillAll}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={handleWhatsApp}
                      disabled={!isFormValid}
                      className={`flex items-center justify-center gap-3 py-4 sm:py-5 px-6 rounded-2xl font-bold transition-all ${
                        isFormValid 
                          ? 'bg-[#25D366] hover:bg-[#20bd5a] text-white shadow-xl shadow-green-200 hover:-translate-y-0.5' 
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <MessageCircle className="w-6 h-6" />
                      <span className="text-lg">{t.whatsapp}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleEmail}
                      disabled={!isFormValid}
                      className={`flex items-center justify-center gap-3 py-4 sm:py-5 px-6 rounded-2xl font-bold transition-all ${
                        isFormValid 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-200 hover:-translate-y-0.5' 
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Mail className="w-6 h-6" />
                      <span className="text-lg">{t.emailButton}</span>
                    </button>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={handleCopy}
                        disabled={!isFormValid}
                        className={`flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-bold transition-all ${
                          isFormValid
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                        }`}
                      >
                        {copied ? <Check className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5" />}
                        {copied ? t.copied : t.copyInfo}
                      </button>
                      <button
                        type="button"
                        onClick={handleClear}
                        className="flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-bold transition-all bg-white border-2 border-slate-100 hover:border-red-200 hover:bg-red-50 text-slate-500 hover:text-red-600"
                      >
                        <RefreshCcw className="w-5 h-5" />
                        {t.clearForm}
                      </button>
                    </div>
                  </div>
                </div>

              </form>
            </div>
          </div>
          
          {/* Mobile Footer */}
          <div className="lg:hidden col-span-1 mt-8 text-center bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <p className="font-bold text-slate-700 mb-6 text-sm">{t.footer}</p>
            <div className="flex flex-col justify-center items-center gap-y-4 pt-6 border-t border-slate-100">
              <div className="flex justify-center items-center gap-3">
                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">ColorSuit</span>
                <span className="text-slate-200 text-xs">•</span>
                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Konica Minolta</span>
              </div>
              <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-2">
                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Roaches</span>
                <span className="text-slate-200 text-xs">•</span>
                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Thouslite</span>
                <span className="text-slate-200 text-xs">•</span>
                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Daelim</span>
                <span className="text-slate-200 text-xs">•</span>
                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">c-tex</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

