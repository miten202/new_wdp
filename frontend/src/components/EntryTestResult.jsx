import React, { useState } from "react";
import { Award, ArrowRight, BookOpen, Check, X, ChevronDown, ChevronUp, Sparkles, RefreshCw } from "lucide-react";

export default function EntryTestResult({ result, onRetake, onEnrollCourse }) {
  const [showReview, setShowReview] = useState(false);

  const getLevelBadgeStyles = (level) => {
    switch (level) {
      case "Starter":
        return "bg-amber-50 text-amber-705 border-amber-200";
      case "Elementary":
        return "bg-emerald-50 text-emerald-705 border-emerald-200";
      case "Intermediate":
        return "bg-teal-50 text-teal-705 border-teal-200";
      case "Advanced":
        return "bg-purple-50 text-purple-705 border-purple-200";
      default:
        return "bg-slate-50 text-slate-707 border-slate-200";
    }
  };

  const getLevelTitleColor = (level) => {
    switch (level) {
      case "Starter": return "text-amber-600";
      case "Elementary": return "text-emerald-600";
      case "Intermediate": return "text-teal-600";
      case "Advanced": return "text-purple-600";
      default: return "text-slate-600";
    }
  };

  const {
    correctCount,
    totalQuestions,
    scorePercentage,
    level,
    levelDesc,
    questionsBreakdown,
    roadmap,
    categoryName
  } = result;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
      
      {/* Top Banner Result Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl shadow-slate-100 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-400/10 rounded-full blur-3xl -z-10" />

        {/* Circular Progress Gauge */}
        <div className="relative shrink-0 flex items-center justify-center">
          <svg className="w-40 h-40 transform -rotate-90">
            <circle
              cx="80"
              cy="80"
              r="70"
              className="text-slate-100"
              strokeWidth="12"
              stroke="currentColor"
              fill="transparent"
            />
            <circle
              cx="80"
              cy="80"
              r="70"
              className="text-emerald-600 transition-all duration-1000 ease-out"
              strokeWidth="12"
              strokeDasharray={440}
              strokeDashoffset={440 - (440 * scorePercentage) / 100}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-3xl font-extrabold text-slate-805">{scorePercentage}%</span>
            <span className="text-xs text-slate-500 font-semibold">{correctCount}/{totalQuestions} câu đúng</span>
          </div>
        </div>

        {/* Level tag and info */}
        <div className="flex-1 space-y-4 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <span className={`px-4 py-1.5 rounded-2xl text-sm font-extrabold border ${getLevelBadgeStyles(level)}`}>
              TRÌNH ĐỘ: {level.toUpperCase()}
            </span>
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{categoryName}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
            Kết quả của bạn đã sẵn sàng!
          </h2>
          <p className="text-base text-slate-600 leading-relaxed max-w-xl">
            <strong className={getLevelTitleColor(level)}>{levelDesc.split(" - ")[0]}:</strong>{" "}
            {levelDesc.split(" - ")[1]}
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
            <button
              onClick={() => setShowReview(!showReview)}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition flex items-center gap-1.5"
            >
              {showReview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              Xem chi tiết đáp án
            </button>
            <button
              onClick={onRetake}
              className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-650 rounded-xl font-bold text-sm transition flex items-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" />
              Làm lại bài test
            </button>
          </div>
        </div>
      </div>

      {/* Review Questions Breakdown */}
      {showReview && (
        <div className="space-y-6 animate-fadeIn">
          <h3 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-600" />
            Chi Tiết Từng Câu Hỏi
          </h3>
          <div className="space-y-4">
            {questionsBreakdown.map((q, idx) => (
              <div
                key={q.id}
                className={`p-6 rounded-3xl border bg-white shadow-sm space-y-4 ${
                  q.isCorrect ? "border-emerald-250" : "border-red-200"
                }`}
              >
                {/* Question Header status */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase">Câu {idx + 1}</span>
                  {q.isCorrect ? (
                    <span className="flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold">
                      <Check className="w-3.5 h-3.5" /> Đúng
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-808 rounded-full text-xs font-bold">
                      <X className="w-3.5 h-3.5" /> Sai
                    </span>
                  )}
                </div>

                {/* Content */}
                <h4 className="font-bold text-slate-800 text-base">{q.content}</h4>

                {/* Options and choices */}
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  {q.options.map((opt, optIdx) => {
                    const isUserSelected = q.userSelected.includes(optIdx);
                    const isCorrectOption = q.correctAnswers.includes(optIdx);

                    let optionStyle = "border-slate-100 bg-slate-50/50 text-slate-600";
                    if (isCorrectOption) {
                      optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
                    } else if (isUserSelected && !isCorrectOption) {
                      optionStyle = "border-red-500 bg-red-50 text-red-900 font-semibold";
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`p-3.5 rounded-xl border flex items-center justify-between ${optionStyle}`}
                      >
                        <span>{opt}</span>
                        {isCorrectOption && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {isUserSelected && !isCorrectOption && <X className="w-4 h-4 text-red-650 shrink-0" />}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation */}
                <div className="p-4 bg-emerald-50/20 rounded-2xl border border-emerald-100 text-slate-600 text-xs leading-relaxed">
                  <strong className="text-emerald-800 block mb-1">💡 Giải thích chi tiết:</strong>
                  {q.explanation}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive learning path roadmap */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-emerald-600" />
          <h3 className="text-xl font-extrabold text-slate-800">
            Lộ Trình Học Tập Đề Xuất Cho Bạn (Roadmap)
          </h3>
        </div>

        <p className="text-sm text-slate-505 max-w-xl">
          Được thiết kế tuần tự dựa trên kết quả thi của bạn. Hoàn thành lộ trình này giúp bạn bứt phá trình độ nhanh chóng.
        </p>

        {/* Roadmap Nodes Layout */}
        <div className="grid md:grid-cols-3 gap-6 relative">
          {roadmap.map((course, idx) => {
            const isFree = course.price === 0;

            return (
              <React.Fragment key={course.id}>
                {/* Course Card */}
                <div className="bg-white rounded-3xl border border-slate-200 hover:border-emerald-400 overflow-hidden shadow-lg shadow-slate-100/60 hover:shadow-xl transition-all duration-300 flex flex-col group relative">
                  {/* Step Badge */}
                  <div className="absolute top-4 left-4 z-10 w-8 h-8 rounded-full bg-emerald-600 text-white font-extrabold text-sm flex items-center justify-center shadow-md">
                    {idx + 1}
                  </div>

                  {/* Thumbnail */}
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <img
                      src={course.thumb}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                      {isFree ? (
                        <span className="text-emerald-700">Miễn Phí</span>
                      ) : (
                        <span className="text-slate-800">
                          {course.price.toLocaleString("vi-VN")} đ
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${getLevelBadgeStyles(course.level)}`}>
                        {course.level.toUpperCase()}
                      </span>
                      <h4 className="font-extrabold text-slate-900 text-base group-hover:text-emerald-600 transition-colors line-clamp-1">
                        {course.title}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {course.desc}
                      </p>
                    </div>

                    <button
                      onClick={() => onEnrollCourse && onEnrollCourse(course)}
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-600 group-hover:bg-emerald-600 text-emerald-700 group-hover:text-white font-bold text-xs transition-all duration-200 flex items-center justify-center gap-1.5 mt-2"
                    >
                      Đăng Ký Học Ngay
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Connecting arrow - Only between cards on desktop */}
                {idx < roadmap.length - 1 && (
                  <div className="hidden md:flex items-center justify-center absolute top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-400 shadow-sm z-20 pointer-events-none"
                       style={{ left: `calc(${(idx + 1) * 33.33}% - 16px)` }}>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

    </div>
  );
}
