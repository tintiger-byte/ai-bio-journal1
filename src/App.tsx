import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from './context/AuthContext';
import { 
  LogIn, GraduationCap, UserCircle, Camera, Send, 
  Award, BookOpen, MessageSquare, Plus, Trash2, 
  ChevronRight, Star, Brain, Search, Mic, X, 
  Filter, Settings, LayoutDashboard, List, Book
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  collection, addDoc, query, where, onSnapshot, 
  orderBy, serverTimestamp, doc, updateDoc, deleteDoc,
  getDocs, setDoc
} from 'firebase/firestore';
import { db } from './lib/firebase';
import ReactMarkdown from 'react-markdown';
import { Toaster, toast } from 'sonner';
import confetti from 'canvas-confetti';

export default function App() {
  const { user, profile, loading, teacherSignIn, studentSignIn, logout } = useAuth();
  const [loginMode, setLoginMode] = useState<'select' | 'student' | 'teacher'>('select');
  const [studentInfo, setStudentInfo] = useState({ className: '', number: '', name: '' });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 p-4 font-sans">
        <Toaster position="top-center" />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-stone-200"
        >
          <div className="w-20 h-20 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <GraduationCap className="w-12 h-12 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold text-stone-900 mb-2 text-center">AI 생물 관찰일지</h1>
          <p className="text-stone-600 mb-8 text-center">우리 주변의 생물을 관찰하고 AI 박사님과 함께 배워요!</p>

          {loginMode === 'select' && (
            <div className="space-y-4">
              <button 
                onClick={() => setLoginMode('student')}
                className="w-full py-4 px-6 bg-sky-500 hover:bg-sky-600 text-white rounded-2xl font-semibold flex items-center justify-center gap-3 transition-all"
              >
                <UserCircle className="w-5 h-5" />
                학생으로 시작하기
              </button>
              <button 
                onClick={() => setLoginMode('teacher')}
                className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-semibold flex items-center justify-center gap-3 transition-all"
              >
                <GraduationCap className="w-5 h-5" />
                선생님으로 시작하기
              </button>
            </div>
          )}

          {loginMode === 'student' && (
            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="학급명 (예: 3학년 1반)"
                value={studentInfo.className}
                onChange={e => setStudentInfo({...studentInfo, className: e.target.value})}
                className="w-full p-4 bg-stone-50 border border-stone-200 rounded-2xl outline-none focus:ring-2 focus:ring-sky-500"
              />
              <input 
                type="text" 
                placeholder="번호"
                value={studentInfo.number}
                onChange={e => setStudentInfo({...studentInfo, number: e.target.value})}
                className="w-full p-4 bg-stone-50 border border-stone-200 rounded-2xl outline-none focus:ring-2 focus:ring-sky-500"
              />
              <input 
                type="text" 
                placeholder="이름"
                value={studentInfo.name}
                onChange={e => setStudentInfo({...studentInfo, name: e.target.value})}
                className="w-full p-4 bg-stone-50 border border-stone-200 rounded-2xl outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button 
                onClick={() => studentSignIn(studentInfo.className, studentInfo.number, studentInfo.name)}
                className="w-full py-4 bg-sky-500 text-white rounded-2xl font-semibold"
              >
                로그인
              </button>
              <button onClick={() => setLoginMode('select')} className="w-full text-stone-400 text-sm">뒤로가기</button>
            </div>
          )}

          {loginMode === 'teacher' && (
            <div className="space-y-4">
              <button 
                onClick={async () => {
                  try {
                    await teacherSignIn();
                  } catch (e) {
                    toast.error('선생님 로그인에 실패했습니다. 팝업 차단 여부를 확인해주세요.');
                  }
                }}
                className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-semibold flex items-center justify-center gap-3 transition-all"
              >
                <LogIn className="w-5 h-5" />
                Google 계정으로 로그인
              </button>
              <button onClick={() => setLoginMode('select')} className="w-full text-stone-400 text-sm">뒤로가기</button>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 font-sans">
      <Toaster position="top-center" richColors />
      <nav className="bg-white border-b border-stone-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-stone-900">AI Bio Journal</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-stone-900">{profile.displayName}</p>
            <p className="text-xs text-stone-500">{profile.role === 'student' ? `${profile.className} ${profile.studentNumber}번` : '선생님'}</p>
          </div>
          <button 
            onClick={logout}
            className="px-4 py-2 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors"
          >
            로그아웃
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        {profile.role === 'student' ? <StudentDashboard /> : <TeacherDashboard />}
      </main>

      <ChatbotPopup />
    </div>
  );
}

function StudentDashboard() {
  const { profile } = useAuth();
  const [view, setView] = useState<'write' | 'list' | 'encyclopedia' | 'badges'>('write');
  const [journals, setJournals] = useState<any[]>([]);

  useEffect(() => {
    if (!profile) return;
    const q = query(
      collection(db, 'journals'), 
      where('className', '==', profile.className),
      where('studentName', '==', profile.displayName)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort in memory to avoid index requirement
      data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setJournals(data);
    });
    return () => unsubscribe();
  }, [profile]);

  return (
    <div className="space-y-8">
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        <NavBtn active={view === 'write'} onClick={() => setView('write')} icon={<Plus />} label="일지 쓰기" />
        <NavBtn active={view === 'list'} onClick={() => setView('list')} icon={<List />} label="나의 기록" />
        <NavBtn active={view === 'encyclopedia'} onClick={() => setView('encyclopedia')} icon={<Book />} label="생물 도감" />
        <NavBtn active={view === 'badges'} onClick={() => setView('badges')} icon={<Award />} label="나의 배지" />
      </div>

      <AnimatePresence mode="wait">
        {view === 'write' && <JournalWriter key="write" />}
        {view === 'list' && <JournalList key="list" journals={journals} />}
        {view === 'encyclopedia' && <Encyclopedia key="ency" />}
        {view === 'badges' && <BadgeGallery key="badges" journalsCount={journals.length} />}
      </AnimatePresence>
    </div>
  );
}

function NavBtn({ active, onClick, icon, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-semibold transition-all whitespace-nowrap ${
        active ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
      }`}
    >
      {React.cloneElement(icon, { size: 18 })}
      {label}
    </button>
  );
}

function JournalWriter() {
  const { profile } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSpeech = () => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('이 브라우저는 음성 인식을 지원하지 않습니다.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'ko-KR';
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setContent(prev => prev + ' ' + transcript);
    };
    recognition.start();
  };

  const handleOCR = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('image', file);

    const promise = fetch('/api/ai/ocr', { method: 'POST', body: formData })
      .then(res => res.json())
      .then(data => setContent(prev => prev + '\n' + data.text));

    toast.promise(promise, {
      loading: '손글씨를 분석하고 있어요...',
      success: '분석 완료!',
      error: '분석에 실패했습니다.'
    });
  };

  const handleSave = async () => {
    if (!content.trim()) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      
      const analysis = await res.json();

      if (!res.ok) {
        throw new Error(analysis.error || 'AI 분석에 실패했습니다.');
      }

      await addDoc(collection(db, 'journals'), {
        studentName: profile?.displayName,
        className: profile?.className,
        studentNumber: profile?.studentNumber,
        title: title || '제목 없음',
        content,
        date: new Date().toISOString(),
        aiFeedback: analysis,
        speciesName: analysis.speciesName,
        createdAt: serverTimestamp()
      });

      toast.success('일지가 저장되었습니다!');
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      setTitle('');
      setContent('');
    } catch (error: any) {
      console.error('Save error:', error);
      toast.error(`저장에 실패했습니다: ${error.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <motion.section 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="bg-white p-8 rounded-3xl shadow-sm border border-stone-200"
    >
      <div className="space-y-6">
        <input 
          type="text" 
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="관찰 제목을 입력하세요"
          className="w-full text-2xl font-bold bg-transparent border-b-2 border-stone-100 focus:border-emerald-500 outline-none pb-2 transition-all"
        />
        <div className="relative">
          <textarea 
            rows={8}
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="무엇을 관찰했나요? 음성이나 손글씨 사진으로도 입력할 수 있어요!"
            className="w-full p-6 bg-stone-50 border border-stone-200 rounded-3xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all resize-none text-lg"
          />
          <div className="absolute bottom-4 right-4 flex gap-2">
            <button 
              onClick={handleSpeech}
              className={`p-3 rounded-full transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-white text-stone-600 shadow-md hover:bg-stone-50'}`}
            >
              <Mic size={20} />
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-3 bg-white text-stone-600 rounded-full shadow-md hover:bg-stone-50 transition-all"
            >
              <Camera size={20} />
            </button>
            <input type="file" ref={fileInputRef} onChange={handleOCR} className="hidden" accept="image/*" />
          </div>
        </div>
        <button 
          onClick={handleSave}
          disabled={isAnalyzing || !content.trim()}
          className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-stone-300 text-white rounded-2xl font-bold text-xl transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-3"
        >
          {isAnalyzing ? <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white" /> : <><Brain /> 저장 및 AI 분석받기</>}
        </button>
      </div>
    </motion.section>
  );
}

function JournalList({ journals }: { journals: any[] }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-1 md:grid-cols-2 gap-6"
    >
      {journals.map(j => (
        <div key={j.id} className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200 hover:shadow-md transition-all">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-stone-900">{j.title}</h3>
              <p className="text-sm text-stone-400">{new Date(j.date).toLocaleDateString()}</p>
            </div>
            <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">
              {j.speciesName}
            </div>
          </div>
          <p className="text-stone-600 mb-6 line-clamp-3 leading-relaxed">{j.content}</p>
          {j.aiFeedback && (
            <div className="bg-stone-50 p-4 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-emerald-600">
                <Star size={16} fill="currentColor" />
                <span className="text-sm font-bold">AI 선생님의 피드백</span>
              </div>
              <p className="text-sm text-stone-700 leading-relaxed italic">"{j.aiFeedback.praise}"</p>
              <p className="text-xs text-stone-500">💡 {j.aiFeedback.advice}</p>
            </div>
          )}
        </div>
      ))}
      {journals.length === 0 && (
        <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-stone-300">
          <p className="text-stone-400">아직 작성한 일지가 없어요.</p>
        </div>
      )}
    </motion.div>
  );
}

function Encyclopedia() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleIdentify = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setLoading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/ai/encyclopedia', { method: 'POST', body: formData });
      const data = await res.json();
      setResult(data);
    } catch (error) {
      toast.error('분석에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.section 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-8 rounded-3xl shadow-sm border border-stone-200 text-center"
    >
      <div className="max-w-md mx-auto space-y-8">
        <div className="w-24 h-24 bg-sky-100 rounded-full flex items-center justify-center mx-auto">
          <Search className="w-12 h-12 text-sky-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-stone-900 mb-2">AI 생물 도감</h2>
          <p className="text-stone-500">사진을 찍으면 어떤 생물인지 알려줘요!</p>
        </div>
        
        {result ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-sky-50 p-8 rounded-3xl text-left space-y-4">
            <h3 className="text-2xl font-bold text-sky-900">{result.name}</h3>
            <p className="text-sky-800 leading-relaxed">{result.description}</p>
            <button onClick={() => setResult(null)} className="w-full py-3 bg-white text-sky-600 rounded-2xl font-bold">다른 생물 찾기</button>
          </motion.div>
        ) : (
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="w-full py-6 bg-sky-500 hover:bg-sky-600 disabled:bg-stone-200 text-white rounded-3xl font-bold text-xl shadow-lg shadow-sky-100 flex items-center justify-center gap-3 transition-all"
          >
            {loading ? <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white" /> : <><Camera /> 사진 찍어보기</>}
          </button>
        )}
        <input type="file" ref={fileInputRef} onChange={handleIdentify} className="hidden" accept="image/*" />
      </div>
    </motion.section>
  );
}

function BadgeGallery({ journalsCount }: { journalsCount: number }) {
  const badges = [
    { emoji: '🌱', name: '새싹 관찰자', req: 1 },
    { emoji: '🌿', name: '초록 친구', req: 3 },
    { emoji: '🌳', name: '숲의 수호자', req: 5 },
    { emoji: '🌸', name: '꽃 박사', req: 10 },
    { emoji: '🦋', name: '나비 전문가', req: 15 },
    { emoji: '🐝', name: '꿀벌 대장', req: 20 },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4"
    >
      {badges.map((b, i) => {
        const unlocked = journalsCount >= b.req;
        return (
          <div key={i} className={`bg-white p-6 rounded-3xl border border-stone-200 text-center space-y-3 transition-all ${unlocked ? 'opacity-100 shadow-md' : 'opacity-30 grayscale'}`}>
            <div className="text-4xl">{b.emoji}</div>
            <p className="text-xs font-bold text-stone-900">{b.name}</p>
            <p className="text-[10px] text-stone-400">일지 {b.req}개</p>
          </div>
        );
      })}
    </motion.div>
  );
}

function TeacherDashboard() {
  const { profile } = useAuth();
  const [journals, setJournals] = useState<any[]>([]);
  const [filter, setFilter] = useState('');
  const [activeBadges, setActiveBadges] = useState<string[]>(['🌱', '🌿', '🌳']);

  useEffect(() => {
    const q = query(collection(db, 'journals'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort in memory
      data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setJournals(data);
    });
    return () => unsubscribe();
  }, []);

  const filteredJournals = journals.filter(j => 
    j.studentName.includes(filter) || j.className.includes(filter) || j.speciesName.includes(filter)
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white p-8 rounded-3xl shadow-sm border border-stone-200">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <h2 className="text-2xl font-bold text-stone-900">학급 관찰 현황</h2>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input 
                  type="text" 
                  placeholder="학생 이름, 생물 검색..."
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                  className="pl-12 pr-6 py-3 bg-stone-50 border border-stone-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 w-full md:w-64"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b border-stone-100">
                    <th className="pb-4 font-semibold text-stone-500 text-sm">학급/번호</th>
                    <th className="pb-4 font-semibold text-stone-500 text-sm">이름</th>
                    <th className="pb-4 font-semibold text-stone-500 text-sm">최근 관찰</th>
                    <th className="pb-4 font-semibold text-stone-500 text-sm">날짜</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50">
                  {filteredJournals.map((j, i) => (
                    <tr key={i} className="hover:bg-stone-50 transition-all">
                      <td className="py-4 text-sm text-stone-500">{j.className} {j.studentNumber}번</td>
                      <td className="py-4 font-bold text-stone-900">{j.studentName}</td>
                      <td className="py-4">
                        <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">{j.speciesName}</span>
                      </td>
                      <td className="py-4 text-sm text-stone-400">{new Date(j.date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="bg-white p-8 rounded-3xl shadow-sm border border-stone-200">
            <div className="flex items-center gap-2 mb-6">
              <Award className="text-amber-500" />
              <h3 className="text-xl font-bold text-stone-900">배지 관리</h3>
            </div>
            <div className="space-y-4">
              {['🌱', '🌿', '🌳', '🌸', '🦋', '🐝'].map(emoji => (
                <div key={emoji} className="flex items-center justify-between p-4 bg-stone-50 rounded-2xl">
                  <span className="text-2xl">{emoji}</span>
                  <button 
                    onClick={() => {
                      setActiveBadges(prev => 
                        prev.includes(emoji) ? prev.filter(e => e !== emoji) : [...prev, emoji]
                      );
                      toast.success('배지 설정이 업데이트되었습니다.');
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      activeBadges.includes(emoji) ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-500'
                    }`}
                  >
                    {activeBadges.includes(emoji) ? '활성화' : '비활성화'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function ChatbotPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([{ role: 'assistant', text: '안녕! 나는 AI 생물박사야. 무엇이 궁금하니?' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMsg,
          history: messages.map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.text }]
          }))
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setMessages(prev => [...prev, { role: 'assistant', text: data.text }]);
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('답변을 가져오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="bg-white w-[350px] h-[500px] rounded-3xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden mb-4"
          >
            <div className="bg-emerald-600 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Brain size={20} />
                <span className="font-bold">AI 생물박사</span>
              </div>
              <button onClick={() => setIsOpen(false)}><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-white text-stone-800 shadow-sm rounded-tl-none'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && <div className="text-xs text-stone-400 animate-pulse">생각 중...</div>}
              <div ref={scrollRef} />
            </div>
            <div className="p-4 bg-white border-t border-stone-100 flex gap-2">
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="질문을 입력하세요..."
                className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button onClick={handleSend} className="bg-emerald-600 text-white p-2 rounded-xl"><Send size={18} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-emerald-600 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-all"
      >
        <MessageSquare size={28} />
      </button>
    </div>
  );
}
