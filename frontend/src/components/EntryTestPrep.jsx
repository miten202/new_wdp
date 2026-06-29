import React, { useState, useEffect } from "react";
import { getCategories, getEntryTest } from "../services/api";
import { BookOpen, Clock, FileText, CheckCircle2, ChevronRight, AlertCircle, Loader2, Sparkles, RefreshCw } from "lucide-react";

export default function EntryTestPrep({ onStartTest }) {
  const [categories, setCategories] = useState([]);
  const [selectedCatId, setSelectedCatId] = useState("");
  const [loading, setLoading] = useState(true);
  const [testDetails, setTestDetails] = useState(null);
  const [loadingTest, setLoadingTest] = useState(false);
  const [error, setError] = useState("");

  // Draft Recovery states
  const [hasDraft, setHasDraft] = useState(false);
  const [draftData, setDraftData] = useState(null);
  const [showDraftModal, setShowDraftModal] = useState(false);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await getCategories();
        if (res.success && res.data.length > 0) {
          setCategories(res.data);
          setSelectedCatId(res.data[0].id); // Select first by default
        }
      } catch (err) {
        setError("Không thể tải danh mục kiểm tra. Hãy kiểm tra kết nối Server.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCats();
  }, []);

  // Check for saved draft when category or testDetails change
  useEffect(() => {
    if (!selectedCatId) return;

    const checkDraft = () => {
      const saved = localStorage.getItem(`draft_entry_test_${selectedCatId}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setDraftData(parsed);
          setHasDraft(true);
        } catch (e) {
          setHasDraft(false);
          setDraftData(null);
        }
      } else {
        setHasDraft(false);
        setDraftData(null);
      }
    };

    checkDraft();
  }, [selectedCatId, testDetails]);

  useEffect(() => {
    if (!selectedCatId) return;

    const fetchTestDetails = async () => {
      setLoadingTest(true);
      setError("");
      try {
        const res = await getEntryTest(selectedCatId);
        if (res.success) {
          setTestDetails(res.data);
        }
      } catch (err) {
        setTestDetails(null);
        setError("Không tìm thấy bài test cho danh mục này.");
        console.error(err);
      } finally {
        setLoadingTest(false);
      }
    };

    fetchTestDetails();
  }, [selectedCatId]);

  const handleStartNew = () => {
    // Clear draft if it exists and start a fresh test
    localStorage.removeItem(`draft_entry_test_${selectedCatId}`);
    setHasDraft(false);
    setShowDraftModal(false);
    onStartTest(testDetails, null);
  };

  const handleRestoreDraft = () => {
    setShowDraftModal(false);
    onStartTest(testDetails, draftData);
  };

  const handleStartButtonClick = () => {
    if (hasDraft) {
      setShowDraftModal(true);
    } else {
      onStartTest(testDetails, null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mb-4" />
        <p className="text-slate-600 font-medium animate-pulse">Đang tải danh mục thi...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Hero Header */}
      <div className="text-center mb-10">
        <span className="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-100 text-emerald-705 inline-block mb-3">
          Kiểm Tra Năng Lực Đầu Vào
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          Xác Định Trình Độ - Nhận Ngay Lộ Trình Học
        </h1>
        <p className="mt-3 text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Làm bài trắc nghiệm nhanh 15-25 phút để hệ thống E-Learning tự động phân tích điểm mạnh, điểm yếu và gợi ý các khóa học phù hợp nhất cho bạn.
        </p>
      </div>

      <div className="grid md:grid-cols-5 gap-8 items-start">
        {/* Left Side: Select Category */}
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            1. Chọn Chương Trình Học
          </h2>
          <div className="space-y-3">
            {categories.map((cat) => {
              const isSelected = cat.id === selectedCatId;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCatId(cat.id)}
                  className={`w-full text-left p-4 rounded-2xl transition-all duration-300 border ${
                    isSelected
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-250 translate-x-1"
                      : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-slate-50"
                  }`}
                >
                  <p className="font-bold text-base">{cat.name}</p>
                  <p className={`text-xs mt-1 leading-relaxed ${isSelected ? "text-emerald-100" : "text-slate-500"}`}>
                    {cat.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Instructions and Ready Box */}
        <div className="md:col-span-3">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-100 overflow-hidden">
            {/* Header Box */}
            <div className="p-6 bg-gradient-to-r from-emerald-700 to-slate-900 text-white">
              <h3 className="text-xl font-bold">
                {testDetails ? testDetails.title : "Đang chuẩn bị đề..."}
              </h3>
              <p className="text-emerald-100 text-sm mt-1">Hệ thống chấm điểm tự động & gợi ý lộ trình ngay lập tức</p>
            </div>

            {/* Error handling */}
            {error && (
              <div className="mx-6 mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                <AlertCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Details Box */}
            <div className="p-6 space-y-6">
              {loadingTest ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mr-3" />
                  <span className="text-slate-500">Đang đồng bộ đề thi...</span>
                </div>
              ) : testDetails ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-semibold">Thời Gian</p>
                        <p className="text-base font-bold text-slate-800">{testDetails.duration} phút</p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-indigo-100 text-indigo-600">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-semibold">Số Câu Hỏi</p>
                        <p className="text-base font-bold text-slate-800">{testDetails.questions.length} câu</p>
                      </div>
                    </div>
                  </div>

                  {/* Draft Notification Banner */}
                  {hasDraft && (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-slate-700 text-xs flex items-start gap-3">
                      <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="space-y-1 flex-1">
                        <p className="font-bold text-amber-900 text-sm">Phát hiện bài làm dở!</p>
                        <p>Hệ thống tìm thấy kết quả làm bài trước đó chưa nộp của bạn cho đề thi này.</p>
                      </div>
                    </div>
                  )}

                  {/* Rules list */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Quy chế làm bài test:</h4>
                    <ul className="space-y-2.5 text-sm text-slate-600">
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>Trắc nghiệm khách quan tự động chấm điểm ngay sau khi nộp.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>Đồng hồ đếm ngược sẽ chạy ngay khi bấm vào thi.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>Tiến độ bài làm được tự động lưu tránh lỡ tay bấm nhầm.</span>
                      </li>
                    </ul>
                  </div>

                  {/* Submit/Start block */}
                  <button
                    onClick={handleStartButtonClick}
                    className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-650 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-base shadow-lg shadow-emerald-150 transition-all duration-300 transform active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    {hasDraft ? "Tiếp Tục Bài Thi Đang Dở" : "Bắt Đầu Làm Bài Ngay"}
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <div className="text-center py-6 text-slate-400">
                  <AlertCircle className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                  <p>Vui lòng lựa chọn chương trình học để hiển thị đề test tương ứng.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Restore Draft Modal Confirmation Popup */}
      {showDraftModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-7 max-w-md w-full shadow-2xl border border-slate-100 text-center animate-bounce-slow">
            <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <RefreshCw className="w-7 h-7 animate-spin" />
            </div>
            
            <h3 className="text-xl font-bold text-slate-900">Tiếp Tục Làm Bài Dở?</h3>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Bạn có một bài làm chưa hoàn thành trước đó. Bạn muốn tiếp tục khôi phục và làm tiếp hay muốn xóa đi làm bài thi hoàn toàn mới?
            </p>

            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={handleStartNew}
                className="flex-1 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-sm transition"
              >
                Làm Bài Mới
              </button>
              <button
                onClick={handleRestoreDraft}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md transition"
              >
                Tiếp Tục Làm Nốt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
