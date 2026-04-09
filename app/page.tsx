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
  Save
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

  const handleSave = () => {
    if (!analysisResult) return;
    // Logic for Google Sheets integration will go here
    alert("일기가 성공적으로 저장되었습니다!");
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
            <button className="flex items-center gap-2 bg-white px-6 py-3 rounded-full shadow-sm hover:shadow-md transition-all text-[#4A5568] font-semibold border border-gray-100">
              <BookOpen className="w-5 h-5 text-[#7C5CFF]" />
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
    </div>
  );
}
