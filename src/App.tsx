import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Search, BookOpen, Info, Home as HomeIcon, History, Loader2, ChevronLeft, Quote, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { searchIslamicQuestion, IslamicAnswer } from './services/geminiService';
import { cn } from './lib/utils';
import ChatPage from './chat-module/ChatPage';

// --- Components ---

const Navbar = () => (
  <nav className="bg-islamic-green text-white shadow-lg sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between h-16 items-center">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <BookOpen className="text-islamic-green w-6 h-6" />
          </div>
          <span className="text-xl font-bold hidden sm:block">أسئلة دينية إسلامية</span>
        </Link>
        <div className="flex gap-6">
          <Link to="/" className="flex items-center gap-1 hover:text-islamic-accent transition-colors">
            <HomeIcon size={20} />
            <span>الرئيسية</span>
          </Link>
          <Link to="/chat" className="flex items-center gap-1 hover:text-islamic-accent transition-colors">
            <MessageSquare size={20} />
            <span>الدردشة</span>
          </Link>
          <Link to="/about" className="flex items-center gap-1 hover:text-islamic-accent transition-colors">
            <Info size={20} />
            <span>عن الموقع</span>
          </Link>
        </div>
      </div>
    </div>
  </nav>
);

const Footer = () => (
  <footer className="bg-gray-50 border-t border-gray-200 py-8 mt-auto">
    <div className="max-w-7xl mx-auto px-4 text-center text-gray-600">
      <p className="mb-2">جميع الحقوق محفوظة © {new Date().getFullYear()} أسئلة دينية إسلامية</p>
      <p className="text-sm">المصادر: صحيح البخاري، صحيح مسلم، تفسير ابن كثير، وغيرها من الكتب المعتبرة.</p>
    </div>
  </footer>
);

const SearchBar = ({ onSearch, initialValue = "" }: { onSearch: (q: string) => void, initialValue?: string }) => {
  const [query, setQuery] = useState(initialValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) onSearch(query);
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full max-w-3xl mx-auto">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="اسأل سؤالاً دينياً... (مثال: ما فضل صيام عرفة؟)"
        className="w-full px-6 py-4 pr-14 rounded-full border-2 border-islamic-green/20 focus:border-islamic-green focus:outline-none shadow-sm text-lg transition-all bg-white"
        dir="rtl"
      />
      <button
        type="submit"
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-islamic-green text-white p-3 rounded-full hover:bg-islamic-green/90 transition-colors"
      >
        <Search size={24} />
      </button>
    </form>
  );
};

// --- Pages ---

const HomePage = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('search_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const handleSearch = (q: string) => {
    const newHistory = [q, ...history.filter(h => h !== q)].slice(0, 5);
    localStorage.setItem('search_history', JSON.stringify(newHistory));
    navigate(`/results?q=${encodeURIComponent(q)}`);
  };

  const examples = [
    "ما هي أركان الإسلام؟",
    "كيفية صلاة الاستخارة",
    "فضل قراءة سورة الكهف يوم الجمعة",
    "ما حكم صيام الست من شوال؟"
  ];

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 min-h-[70vh]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl md:text-6xl font-bold text-islamic-green mb-4">
          ابحث عن إجابتك من المصادر الموثوقة
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          نظام ذكي للبحث في كتب الحديث والتفسير والفقه لتقديم إجابات دقيقة مدعمة بالأدلة.
        </p>
      </motion.div>

      <SearchBar onSearch={handleSearch} />

      <div className="mt-12 w-full max-w-3xl">
        <h3 className="text-gray-500 font-medium mb-4 flex items-center gap-2">
          <Quote size={18} className="text-islamic-accent" />
          أسئلة شائعة:
        </h3>
        <div className="flex flex-wrap gap-3">
          {examples.map((ex, i) => (
            <button
              key={i}
              onClick={() => handleSearch(ex)}
              className="px-4 py-2 bg-islamic-light text-islamic-green rounded-lg hover:bg-islamic-green hover:text-white transition-all text-sm font-medium border border-islamic-green/10"
            >
              {ex}
            </button>
          ))}
        </div>

        {history.length > 0 && (
          <div className="mt-8">
            <h3 className="text-gray-500 font-medium mb-4 flex items-center gap-2">
              <History size={18} className="text-islamic-accent" />
              عمليات البحث الأخيرة:
            </h3>
            <div className="flex flex-wrap gap-3">
              {history.map((h, i) => (
                <button
                  key={i}
                  onClick={() => handleSearch(h)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all text-sm"
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ResultsPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || "";
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<IslamicAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchIslamicQuestion(query);
      setResult(data);
    } catch (err) {
      setError("حدث خطأ أثناء البحث. يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-islamic-green animate-spin mb-4" />
        <p className="text-xl text-gray-600">جاري البحث في المصادر الموثوقة...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 text-center">
        <div className="bg-red-50 text-red-700 p-8 rounded-2xl border border-red-100">
          <h2 className="text-2xl font-bold mb-4">لم يتم العثور على إجابة موثوقة</h2>
          <p className="mb-6">نعتذر، لم نتمكن من العثور على إجابة دقيقة لهذا السؤال في مصادرنا الحالية.</p>
          <button
            onClick={() => navigate('/')}
            className="bg-islamic-green text-white px-6 py-2 rounded-full hover:bg-islamic-green/90 transition-colors"
          >
            العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="mb-8">
        <SearchBar onSearch={(q) => navigate(`/results?q=${encodeURIComponent(q)}`)} initialValue={query} />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100"
      >
        <div className="bg-islamic-green p-6 text-white">
          <h2 className="text-2xl font-bold">الإجابة الشرعية</h2>
        </div>
        
        <div className="p-8">
          <div className="prose prose-lg max-w-none mb-10">
            <div className="markdown-body">
              <Markdown>{result.answer}</Markdown>
            </div>
          </div>

          <div className="space-y-8">
            <section className="bg-islamic-light/30 p-6 rounded-2xl border-r-4 border-islamic-accent">
              <h3 className="text-islamic-green font-bold text-xl mb-3 flex items-center gap-2">
                <Quote size={20} className="text-islamic-accent" />
                الدليل الشرعي:
              </h3>
              <p className="text-gray-800 leading-relaxed text-lg italic">
                {result.dalil}
              </p>
              {result.narrator && (
                <p className="mt-3 text-sm text-gray-500 font-medium">
                  الراوي: {result.narrator}
                </p>
              )}
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl flex items-center gap-3">
                <BookOpen className="text-islamic-green" size={24} />
                <div>
                  <p className="text-xs text-gray-500">اسم الكتاب</p>
                  <p className="font-bold text-gray-800">{result.bookName}</p>
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl flex items-center gap-3">
                <Info className="text-islamic-green" size={24} />
                <div>
                  <p className="text-xs text-gray-500">المرجع / رقم الصفحة</p>
                  <p className="font-bold text-gray-800">{result.reference}</p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 flex justify-end">
              <Link
                to={`/details?q=${encodeURIComponent(query)}`}
                state={{ result }}
                className="flex items-center gap-2 text-islamic-green font-bold hover:text-islamic-accent transition-colors"
              >
                <span>عرض التفاصيل الكاملة والمصدر</span>
                <ChevronLeft size={20} />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const DetailsPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const result = location.state?.result as IslamicAnswer;

  if (!result) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 text-center">
        <p>لم يتم العثور على بيانات. يرجى البدء ببحث جديد.</p>
        <button onClick={() => navigate('/')} className="mt-4 text-islamic-green font-bold">العودة للرئيسية</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-gray-500 hover:text-islamic-green transition-colors"
      >
        <ChevronLeft size={20} className="rotate-180" />
        <span>العودة للنتائج</span>
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100"
      >
        <h1 className="text-3xl font-bold text-islamic-green mb-8 border-b pb-4">تفاصيل المصدر والمرجع</h1>
        
        <div className="space-y-8">
          <section>
            <h3 className="text-xl font-bold text-gray-800 mb-4">النص الكامل من المصدر:</h3>
            <div className="bg-gray-50 p-6 rounded-2xl text-gray-700 leading-loose text-lg whitespace-pre-wrap">
              {result.fullText || result.dalil}
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 border rounded-2xl">
              <h4 className="text-sm text-gray-500 mb-1">الكتاب</h4>
              <p className="font-bold text-islamic-green">{result.bookName}</p>
            </div>
            <div className="p-4 border rounded-2xl">
              <h4 className="text-sm text-gray-500 mb-1">المرجع</h4>
              <p className="font-bold text-islamic-green">{result.reference}</p>
            </div>
            <div className="p-4 border rounded-2xl">
              <h4 className="text-sm text-gray-500 mb-1">الراوي / المؤلف</h4>
              <p className="font-bold text-islamic-green">{result.narrator || "غير محدد"}</p>
            </div>
          </section>

          <section className="bg-islamic-light/20 p-6 rounded-2xl">
            <h3 className="font-bold text-islamic-green mb-2">حول هذا المصدر:</h3>
            <p className="text-gray-600 text-sm">
              يتم استخراج هذه المعلومات باستخدام تقنيات الذكاء الاصطناعي المتقدمة التي تحلل كتب التراث الإسلامي المعتبرة. نحن نحرص على تقديم أدق المراجع لضمان الموثوقية.
            </p>
          </section>
        </div>
      </motion.div>
    </div>
  );
};

const AboutPage = () => (
  <div className="max-w-4xl mx-auto py-12 px-4">
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white rounded-3xl shadow-xl p-8 md:p-12 border border-gray-100"
    >
      <h1 className="text-4xl font-bold text-islamic-green mb-8 text-center">عن منصة أسئلة دينية إسلامية</h1>
      
      <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed space-y-6">
        <p>
          منصة <strong>أسئلة دينية إسلامية</strong> هي مشروع يهدف إلى تسهيل الوصول إلى الإجابات الشرعية الموثوقة من أمهات الكتب الإسلامية. في عصر كثرت فيه الفتاوى غير المستندة إلى دليل، نسعى لربط المسلم بمصادره الأصلية مباشرة.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-12">
          <div className="bg-islamic-light/30 p-6 rounded-2xl">
            <h3 className="text-islamic-green font-bold text-xl mb-3">رؤيتنا</h3>
            <p className="text-sm">أن نكون المرجع الأول والأسفل للباحث عن الحقيقة الشرعية المدعمة بالدليل من الكتاب والسنة.</p>
          </div>
          <div className="bg-islamic-light/30 p-6 rounded-2xl">
            <h3 className="text-islamic-green font-bold text-xl mb-3">منهجنا</h3>
            <p className="text-sm">الاعتماد الكلي على الكتب المعتبرة عند أهل السنة والجماعة مثل صحيح البخاري ومسلم وتفاسير الأئمة الأعلام.</p>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-islamic-green">كيف يعمل الموقع؟</h2>
        <p>
          نستخدم تقنيات الذكاء الاصطناعي لفهم أسئلة المستخدمين باللغة العربية، ثم نقوم بعملية بحث ومطابقة دقيقة في قاعدة بيانات ضخمة من النصوص الدينية الموثوقة لاستخراج الإجابة والدليل والمرجع بدقة عالية.
        </p>

        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 text-sm italic">
          ملاحظة: هذا الموقع هو أداة مساعدة للبحث والاطلاع، ولا يغني عن استشارة العلماء والفقهاء في المسائل المعقدة والنوازل.
        </div>
      </div>
    </motion.div>
  </div>
);

// --- Main App ---

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-gray-50 font-sans selection:bg-islamic-green selection:text-white">
        <Navbar />
        <main className="flex-grow">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/details" element={<DetailsPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/about" element={<AboutPage />} />
            </Routes>
          </AnimatePresence>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
