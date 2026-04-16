"use client";

import { useState, useEffect } from "react";
import { 
  Smile, 
  Frown, 
  Angry, 
  Meh, 
  Sparkles,
  BookOpen,
  RotateCcw,
  Save,
  X,
  Loader2
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const sentiments = [
  { id: "happy", icon: Smile, label: "기쁨", color: "text-yellow-500", bg: "bg-yellow-50" },
  { id: "sad", icon: Frown, label: "슬픔", color: "text-blue-500", bg: "bg-blue-50" },
  { id: "angry", icon: Angry, label: "분노", color: "text-red-500", bg: "bg-red-50" },
  { id: "surprised", icon: Sparkles, label: "놀람", color: "text-purple-500", bg: "bg-purple-50" },
  { id: "neutral", icon: Meh, label: "평온", color: "text-emerald-500", bg: "bg-emerald-50" },
];

export default function Home() {
  const [diary, setDiary] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    title?: string;
    sentiment: string;
    analysis: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState({
    day: "",
    date: "",
    time: ""
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [diaryList, setDiaryList] = useState<{datetime: string, diary: string}[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const weekdays = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
      
      setCurrentDate({
        day: `${now.getMonth() + 1}월 ${now.getDate()}일`,
        date: `${weekdays[now.getDay()]}`,
        time: now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: true })
      });
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAnalyze = async () => {
    if (!diary.trim()) return;
    
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ diary }),
      });

      if (response.ok) {
        const data = await response.json();
        setAnalysisResult(data); // toJsonResponse() returns the object directly
      } else {
        const errData = await response.json();
        setError(errData.error || "분석에 실패했습니다.");
      }
    } catch (error) {
      console.error("Analysis failed:", error);
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRestart = () => {
    setDiary("");
    setAnalysisResult(null);
    setError(null);
  };

  const handleSave = async () => {
    if (!analysisResult || !diary.trim()) {
      alert("분석된 내용이 없거나 일기가 비어있습니다.");
      return;
    }

    try {
      const response = await fetch("/api/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          datetime: new Date().toLocaleString('ko-KR'),
          diary: diary
        }),
      });

      const result = await response.json();
      
      if (result.result === "success") {
        alert("일기가 구글 시트에 성공적으로 저장되었습니다!");
        handleRestart(); // 초기 화면으로 리셋
      } else {
        throw new Error(result.error || "저장 실패");
      }
    } catch (error) {
      console.error("Save failed:", error);
      alert("저장 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    }
  };

  const fetchDiaries = async () => {
    setIsLoadingList(true);
    try {
      const response = await fetch("/api/list");
      if (!response.ok) throw new Error("목록 로드 실패");
      const data = await response.json();
      setDiaryList(Array.isArray(data) ? data : []);
      setIsModalOpen(true);
    } catch (error) {
      console.error("Fetch failed:", error);
      alert("일기 목록을 불러오는 데 실패했습니다.");
    } finally {
      setIsLoadingList(false);
    }
  };

  const selectDiary = (item: {datetime: string, diary: string}) => {
    setDiary(item.diary);
    
    // 날짜 문자열 파싱 예: "2024. 4. 16. 오후 2:05:30"
    const parts = item.datetime.split(". ");
    if (parts.length >= 3) {
      setCurrentDate({
        day: `${parts[1]}월 ${parts[2]}일`,
        date: "과거 기록",
        time: parts[3]?.split(" ")[0] + " " + parts[3]?.split(" ")[1] || ""
      });
    } else {
      setCurrentDate({
        day: item.datetime.split(" ")[0],
        date: "과거 기록",
        time: ""
      });
    }
    
    setAnalysisResult(null);
    setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] p-8 md:p-16 flex flex-col items-center font-sans">
      <div className="w-full max-w-4xl flex flex-col gap-10">
        
        {/* Header Area */}
        <header className="flex justify-between items-start w-full">
          <div className="flex flex-col">
            <h1 className="text-6xl font-black text-[#1A2B47] mb-2">{currentDate.day}</h1>
            <p className="text-[#8E9AAF] text-lg font-medium">
              {currentDate.date} <span className="mx-2">•</span> {currentDate.time}
            </p>
          </div>
          <div className="flex flex-col items-end gap-4">
            <button 
              onClick={fetchDiaries}
              disabled={isLoadingList}
              className="flex items-center gap-2 bg-white px-6 py-3 rounded-full shadow-sm hover:shadow-md transition-all text-[#4A5568] font-semibold border border-gray-100 disabled:opacity-50"
            >
              {isLoadingList ? (
                <Loader2 className="w-5 h-5 text-[#7C5CFF] animate-spin" />
              ) : (
                <BookOpen className="w-5 h-5 text-[#7C5CFF]" />
              )}
              <span>일기 목록</span>
            </button>
            <h2 className="text-3xl font-bold text-[#1A2B47]">오늘의 일기 회고</h2>
          </div>
        </header>

        {/* Diary Editor Area */}
        <div className="relative bg-white rounded-[2.5rem] shadow-xl shadow-blue-900/5 p-10 min-h-[400px] flex flex-col border border-white">
          <textarea
            className="flex-1 w-full text-xl text-[#2D3748] placeholder-[#C4CCD8] resize-none outline-none leading-relaxed"
            placeholder="오늘 하루는 어떠셨나요? 당신의 마음을 들려주세요."
            value={diary}
            onChange={(e) => setDiary(e.target.value)}
          />
          
          {error && (
            <p className="text-red-500 font-medium mb-4 animate-pulse">
              ⚠️ {error}
            </p>
          )}
          
          <div className="flex justify-end mt-4">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !diary.trim()}
              className={cn(
                "flex items-center gap-2 bg-[#7C5CFF] text-white px-8 py-4 rounded-3xl font-bold text-lg shadow-lg shadow-[#7C5CFF]/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100",
                isAnalyzing && "animate-pulse"
              )}
            >
              <Sparkles className="w-5 h-5" />
              <span>{isAnalyzing ? "분석 중..." : "AI 분석하기"}</span>
            </button>
          </div>
        </div>

        {/* Sentiment & Result Area */}
        <div className="flex flex-col gap-8">
          {/* AI Generated Title */}
          {analysisResult?.title && (
            <div className="flex flex-col items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-700">
              <span className="text-[#8E9AAF] text-sm font-bold uppercase tracking-widest">오늘의 주제</span>
              <h3 className="text-4xl font-black text-[#1A2B47] text-center">
                "{analysisResult.title}"
              </h3>
            </div>
          )}

          {/* Sentiment Emojis */}
          <div className={cn(
            "bg-white/80 backdrop-blur-md rounded-[2.5rem] p-6 shadow-lg shadow-blue-900/5 border border-white flex justify-around items-center transition-all duration-700",
            analysisResult ? "opacity-100 translate-y-0" : "opacity-90"
          )}>
            {sentiments.map((s) => {
              const isSelected = analysisResult?.sentiment === s.id;
              const Icon = s.icon;
              return (
                <div 
                  key={s.id}
                  className="flex flex-col items-center gap-3"
                >
                  <div className={cn(
                    "w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500",
                    isSelected ? cn(s.bg, "scale-125 shadow-lg shadow-black/5") : "bg-gray-50 opacity-30 grayscale scale-100"
                  )}>
                    <Icon className={cn(
                      "w-10 h-10",
                      isSelected ? s.color : "text-gray-400"
                    )} />
                  </div>
                  <span className={cn(
                    "font-bold text-sm transition-all duration-500",
                    isSelected ? s.color : "text-gray-300 opacity-0"
                  )}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Analysis Text Result */}
          {analysisResult && (
            <div className="bg-white rounded-3xl p-10 shadow-lg border border-white animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-2 h-8 bg-[#7C5CFF] rounded-full" />
                <h3 className="text-2xl font-black text-[#1A2B47]">AI 일기 감성 분석 결과</h3>
              </div>
              <p className="text-xl text-[#4A5568] leading-[2] whitespace-pre-wrap font-medium">
                {analysisResult.analysis}
              </p>

              {/* Action Buttons */}
              <div className="flex gap-4 mt-10">
                <button
                  onClick={handleRestart}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#F4F7FB] text-[#8E9AAF] px-6 py-4 rounded-2xl font-bold hover:bg-[#E2E8F0] hover:text-[#4A5568] transition-all"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>재시작</span>
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#7C5CFF] text-white px-6 py-4 rounded-2xl font-bold shadow-lg shadow-[#7C5CFF]/20 hover:scale-[1.02] transition-all active:scale-[0.98]"
                >
                  <Save className="w-5 h-5" />
                  <span>일기 저장</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Diary List Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl flex flex-col max-h-[80vh] overflow-hidden border border-white">
            <div className="p-8 border-b border-gray-50 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black text-[#1A2B47]">일기 기록함</h3>
                <p className="text-[#8E9AAF] text-sm">그동안 작성하신 소중한 기록들입니다.</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-gray-400" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
              {diaryList.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-4">
                  <BookOpen className="w-12 h-12 opacity-20" />
                  <p>아직 작성된 일기가 없습니다.</p>
                </div>
              ) : (
                diaryList.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => selectDiary(item)}
                    className="w-full text-left p-6 rounded-3xl hover:bg-[#F4F7FB] transition-all border border-transparent hover:border-[#7C5CFF]/10 group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold text-[#7C5CFF] bg-[#7C5CFF]/5 px-3 py-1 rounded-full">
                        {item.datetime}
                      </span>
                    </div>
                    <p className="text-[#4A5568] font-medium line-clamp-2 leading-relaxed">
                      {item.diary}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
