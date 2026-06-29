import React, { useState, useEffect, useRef } from "react";
import { Clock, ChevronLeft, ChevronRight, Send, CheckSquare, Square, Circle, AlertTriangle } from "lucide-react";

export default function EntryTestQuiz({ test, initialDraft, onSubmitTest, onDraftUpdate }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  
  // Initialize state from initialDraft if it exists
  const [answers, setAnswers] = useState(initialDraft ? initialDraft.answers : {});
  const [timeLeft, setTimeLeft] = useState(initialDraft ? initialDraft.timeLeft : test.duration * 60);
  
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const timerRef = useRef(null);

  // Countdown timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, []);

  // Sync state to local storage draft
  useEffect(() => {
    const draft = {
      answers,
      timeLeft,
      categoryId: test.categoryId
    };
    
    // Save locally
    localStorage.setItem(`draft_entry_test_${test.categoryId}`, JSON.stringify(draft));
    
    // Notify parent component about current test state for leaving guards
    if (onDraftUpdate) {
      onDraftUpdate(draft);
    }
  }, [answers, timeLeft, test.categoryId]);

  // Hook browser native leave / refresh warnings
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "Bạn đang làm bài thi dở. Tiến độ bài thi của bạn có thể bị mất nếu rời trang.";
      return e.returnValue;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  const clearDraftFromStorage = () => {
    localStorage.removeItem(`draft_entry_test_${test.categoryId}`);
    if (onDraftUpdate) {
      onDraftUpdate(null);
    }
  };

  const handleAutoSubmit = () => {
    clearDraftFromStorage();
    const formattedAnswers = Object.entries(answers).map(([questionId, selectedOptions]) => ({
      questionId,
      selectedOptions
    }));
    onSubmitTest(formattedAnswers, true); // Auto submitted
  };

  const handleManualSubmit = () => {
    clearDraftFromStorage();
    const formattedAnswers = Object.entries(answers).map(([questionId, selectedOptions]) => ({
      questionId,
      selectedOptions
    }));
    onSubmitTest(formattedAnswers, false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const currentQuestion = test.questions[currentIdx];
  const answeredCount = Object.keys(answers).filter(key => answers[key].length > 0).length;
  const progressPercent = Math.round((answeredCount / test.questions.length) * 100);

  const handleOptionSelect = (optionIndex) => {
    const qId = currentQuestion.id;
    const qType = currentQuestion.type;
    const currentSelections = answers[qId] || [];

    if (qType === "single" || qType === "boolean") {
      setAnswers({
        ...answers,
        [qId]: [optionIndex]
      });
    } else if (qType === "multiple") {
      if (currentSelections.includes(optionIndex)) {
        setAnswers({
          ...answers,
          [qId]: currentSelections.filter(idx => idx !== optionIndex)
        });
      } else {
        setAnswers({
          ...answers,
          [qId]: [...currentSelections, optionIndex]
        });
      }
    }
  };

  const isUrgent = timeLeft < 60;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Top Banner: Progress and Timer */}
      <div className="sticky top-4 z-40 bg-white/95 backdrop-blur border border-slate-200 shadow-lg rounded-2xl p-4 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Progress Info */}
        <div className="w-full sm:w-auto flex-1">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-slate-700">
              Tiến độ làm bài: {answeredCount}/{test.questions.length} câu ({progressPercent}%)
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-emerald-600 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Timer Module */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-lg font-bold border transition-all duration-300 ${
              isUrgent
                ? "bg-red-50 text-red-600 border-red-200 animate-pulse-slow"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            <Clock className={`w-5 h-5 ${isUrgent ? "text-red-500 animate-spin" : "text-slate-500"}`} />
            {formatTime(timeLeft)}
          </div>
          
          <button
            onClick={() => setShowConfirmSubmit(true)}
            className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md shadow-emerald-100 transition duration-150 flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            Nộp bài
          </button>
        </div>
      </div>

      {/* Main Body Grid */}
      <div className="grid md:grid-cols-4 gap-8">
        {/* Question Panel */}
        <div className="md:col-span-3 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold uppercase tracking-wider">
                Câu {currentIdx + 1}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {currentQuestion.type === "multiple" ? "Chọn tất cả đáp án đúng" : "Chọn một đáp án đúng"}
              </span>
            </div>

            <div className="p-8">
              {/* Question Text */}
              <h3 className="text-xl font-bold text-slate-900 leading-snug mb-8">
                {currentQuestion.content}
              </h3>

              {/* Options Grid */}
              <div className="space-y-4">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = (answers[currentQuestion.id] || []).includes(idx);
                  const isMultiple = currentQuestion.type === "multiple";

                  return (
                    <button
                      key={idx}
                      onClick={() => handleOptionSelect(idx)}
                      className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 flex items-center gap-4 group ${
                        isSelected
                          ? "bg-emerald-50/40 border-emerald-500 ring-2 ring-emerald-500/20 text-emerald-900"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50/80 hover:border-slate-300"
                      }`}
                    >
                      {/* Checkbox / Radio Icon */}
                      <div className="shrink-0">
                        {isMultiple ? (
                          isSelected ? (
                            <CheckSquare className="w-5 h-5 text-emerald-600 fill-emerald-50" />
                          ) : (
                            <Square className="w-5 h-5 text-slate-400 group-hover:text-slate-500" />
                          )
                        ) : (
                          isSelected ? (
                            <Circle className="w-5 h-5 text-emerald-600 fill-emerald-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-400 group-hover:text-slate-500" />
                          )
                        )}
                      </div>
                      <span className="text-base font-semibold">{option}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigation buttons */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                disabled={currentIdx === 0}
                className="py-2.5 px-4 border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-700 rounded-xl font-bold text-sm transition flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                Câu trước
              </button>

              <button
                onClick={() => setCurrentIdx(prev => Math.min(test.questions.length - 1, prev + 1))}
                disabled={currentIdx === test.questions.length - 1}
                className="py-2.5 px-4 border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-700 rounded-xl font-bold text-sm transition flex items-center gap-1.5"
              >
                Câu sau
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar Navigation Grid */}
        <div className="md:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-md">
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Danh Sách Câu Hỏi</h4>
            <div className="grid grid-cols-4 gap-2.5">
              {test.questions.map((q, idx) => {
                const hasAnswer = (answers[q.id] || []).length > 0;
                const isCurrent = idx === currentIdx;

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-11 rounded-xl text-sm font-bold flex items-center justify-center transition-all ${
                      isCurrent
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-100 ring-2 ring-emerald-600/30"
                        : hasAnswer
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-xs font-semibold text-slate-505">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-emerald-600 inline-block" />
                <span>Đang xem</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-emerald-105 inline-block" />
                <span>Đã trả lời</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-slate-100 inline-block" />
                <span>Chưa trả lời</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Manual Submit Confirmation Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-7 max-w-md w-full shadow-2xl border border-slate-100 text-center animate-bounce-slow">
            <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-7 h-7" />
            </div>
            
            <h3 className="text-xl font-bold text-slate-900">Xác Nhận Nộp Bài?</h3>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Bạn đã hoàn thành <strong className="text-slate-800">{answeredCount}/{test.questions.length}</strong> câu hỏi.
              {answeredCount < test.questions.length && (
                <span className="text-red-505 font-semibold block mt-1">
                  Cảnh báo: Bạn còn {test.questions.length - answeredCount} câu hỏi chưa trả lời!
                </span>
              )}
            </p>

            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={() => setShowConfirmSubmit(false)}
                className="flex-1 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-sm transition"
              >
                Hủy, Làm Tiếp
              </button>
              <button
                onClick={handleManualSubmit}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-750 text-white rounded-xl font-bold text-sm shadow-md transition"
              >
                Nộp Bài Đi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
