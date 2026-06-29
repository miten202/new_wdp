import React, { useState, useEffect, useRef } from "react";
import { Play, FileText, CheckCircle, ArrowLeft, ChevronRight, ChevronLeft, Plus, MessageSquare, BookOpen, Clock, Award, Star, Loader2, CornerDownRight } from "lucide-react";
import { getCourseDetail } from "../services/api";

export default function CoursePlayer({ courseId, onClose }) {
  const [loading, setLoading] = useState(true);
  const [courseData, setCourseData] = useState(null);
  
  // Active Navigation States
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  // Lesson progress tracking
  const [completedSteps, setCompletedSteps] = useState({}); // stepId -> boolean
  const [showCelebration, setShowCelebration] = useState(false);

  // Video Speed State
  const [playSpeed, setPlaySpeed] = useState(1);
  const videoRef = useRef(null);

  // Notes system states
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");

  // Discussions Forum states
  const [discussions, setDiscussions] = useState([
    { id: "disc-1", author: "Nguyễn Văn A", avatar: "A", time: "2 giờ trước", text: "Bài giảng rất dễ hiểu! Thầy Alex dạy phát âm cực chuẩn.", replies: [{ id: "rep-1", author: "Teacher Alex", text: "Cảm ơn em! Hãy cố gắng luyện tập nghe đĩa CD hàng ngày nhé." }] },
    { id: "disc-2", author: "Trần Thị B", avatar: "B", time: "5 giờ trước", text: "Phần ngữ pháp câu hỏi đuôi có mẹo nào học nhanh không ạ?", replies: [] }
  ]);
  const [newDiscussionText, setNewDiscussionText] = useState("");
  const [replyTargetId, setReplyTargetId] = useState(null);
  const [replyText, setReplyText] = useState("");

  // Course rating state
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [hasRated, setHasRated] = useState(false);

  // Database Fetch
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        const res = await getCourseDetail(courseId);
        if (res.success) {
          setCourseData(res.data);
        }
      } catch (error) {
        console.error("Error loading course:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
    
    // Load saved notes & completed steps
    const savedNotes = localStorage.getItem(`notes_${courseId}`);
    if (savedNotes) setNotes(JSON.parse(savedNotes));

    const savedProgress = localStorage.getItem(`progress_${courseId}`);
    if (savedProgress) setCompletedSteps(JSON.parse(savedProgress));
  }, [courseId]);

  // Quiz submission state inside course player
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Sync progress
  const markStepComplete = (stepId) => {
    const updated = { ...completedSteps, [stepId]: true };
    setCompletedSteps(updated);
    localStorage.setItem(`progress_${courseId}`, JSON.stringify(updated));

    // Check if course completed 100%
    const total = getTotalStepsCount();
    const completed = Object.keys(updated).length;
    if (completed === total && !showCelebration) {
      setShowCelebration(true);
      
      // Award 500 points mock to local storage
      const userObj = JSON.parse(localStorage.getItem("auth_user") || "{}");
      if (userObj.role === "student") {
        userObj.total_points = (userObj.total_points || 0) + 500;
        localStorage.setItem("auth_user", JSON.stringify(userObj));
      }
    }
  };

  const getTotalStepsCount = () => {
    if (!courseData) return 0;
    let count = 0;
    courseData.sections.forEach(s => {
      s.lessons.forEach(l => {
        count += l.steps.length;
      });
    });
    return count;
  };

  const getCompletedStepsCount = () => {
    return Object.keys(completedSteps).length;
  };

  const progressPercentage = courseData
    ? Math.round((getCompletedStepsCount() / getTotalStepsCount()) * 100)
    : 0;

  // Video Events
  const handleVideoSpeedChange = (speed) => {
    setPlaySpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const handleVideoEnded = (stepId) => {
    markStepComplete(stepId);
    // Auto-advance
    handleNextStep();
  };

  // Navigation Logic
  const getCurrentStep = () => {
    if (!courseData) return null;
    return courseData.sections[activeSectionIdx]?.lessons[activeLessonIdx]?.steps[activeStepIdx];
  };

  const handleNextStep = () => {
    const currentLesson = courseData.sections[activeSectionIdx].lessons[activeLessonIdx];
    if (activeStepIdx < currentLesson.steps.length - 1) {
      setActiveStepIdx(activeStepIdx + 1);
    } else {
      // Go to next lesson
      const currentSection = courseData.sections[activeSectionIdx];
      if (activeLessonIdx < currentSection.lessons.length - 1) {
        setActiveLessonIdx(activeLessonIdx + 1);
        setActiveStepIdx(0);
      } else {
        // Go to next section
        if (activeSectionIdx < courseData.sections.length - 1) {
          setActiveSectionIdx(activeSectionIdx + 1);
          setActiveLessonIdx(0);
          setActiveStepIdx(0);
        }
      }
    }
    // reset quiz states
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handlePrevStep = () => {
    if (activeStepIdx > 0) {
      setActiveStepIdx(activeStepIdx - 1);
    } else {
      if (activeLessonIdx > 0) {
        const prevLesson = courseData.sections[activeSectionIdx].lessons[activeLessonIdx - 1];
        setActiveLessonIdx(activeLessonIdx - 1);
        setActiveStepIdx(prevLesson.steps.length - 1);
      } else {
        if (activeSectionIdx > 0) {
          const prevSection = courseData.sections[activeSectionIdx - 1];
          const lastLessonIdx = prevSection.lessons.length - 1;
          const lastLesson = prevSection.lessons[lastLessonIdx];
          setActiveSectionIdx(activeSectionIdx - 1);
          setActiveLessonIdx(lastLessonIdx);
          setActiveStepIdx(lastLesson.steps.length - 1);
        }
      }
    }
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  // Add Timestamp Note
  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    let timeStr = "00:00";
    let seconds = 0;
    if (videoRef.current) {
      seconds = Math.floor(videoRef.current.currentTime);
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }

    const newNote = {
      id: `note-${Date.now()}`,
      time: timeStr,
      seconds,
      text: noteText,
      stepTitle: getCurrentStep()?.title || "Lưu ý"
    };

    const updatedNotes = [...notes, newNote];
    setNotes(updatedNotes);
    setNoteText("");
    localStorage.setItem(`notes_${courseId}`, JSON.stringify(updatedNotes));
  };

  const handleSeekVideo = (seconds) => {
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
      videoRef.current.play();
    }
  };

  // Discussion forum reply flow
  const handleAddDiscussion = (e) => {
    e.preventDefault();
    if (!newDiscussionText.trim()) return;

    const newDisc = {
      id: `disc-${Date.now()}`,
      author: "Học Viên Mới",
      avatar: "H",
      time: "Vừa xong",
      text: newDiscussionText,
      replies: []
    };

    setDiscussions([newDisc, ...discussions]);
    setNewDiscussionText("");
  };

  const handleAddReply = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !replyTargetId) return;

    setDiscussions(discussions.map(d => {
      if (d.id === replyTargetId) {
        return {
          ...d,
          replies: [...d.replies, { id: `rep-${Date.now()}`, author: "Học Viên Mới", text: replyText }]
        };
      }
      return d;
    }));
    setReplyText("");
    setReplyTargetId(null);
  };

  // Rate course flow
  const handleSubmitRating = (e) => {
    e.preventDefault();
    if (rating === 0) return;
    setHasRated(true);
    alert(`Cảm ơn bạn đã chấm ${rating} sao và đóng góp ý kiến nâng cấp khóa học!`);
  };

  const currentStep = getCurrentStep();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white">
        <Loader2 className="w-14 h-14 text-blue-500 animate-spin mb-4" />
        <p className="text-slate-400 font-bold animate-pulse">Đang đồng bộ phòng học E-Learning...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden">
      
      {/* Header bar */}
      <header className="h-16 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between z-10">
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-slate-400 hover:text-white font-bold text-sm transition"
        >
          <ArrowLeft className="w-4 h-4" /> Thoát lớp học
        </button>
        <span className="font-extrabold text-base text-slate-200 line-clamp-1 max-w-lg">
          {courseData.title}
        </span>
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-yellow-500" />
          <span className="text-xs font-bold text-slate-300">Reward: +500 Xu</span>
        </div>
      </header>

      {/* Main Workspace split */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* Left Side: Learning Player + Tabs (75% Width) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 lg:max-h-[calc(100vh-4rem)]">
          
          {/* PLAYER VIEWPORT CONTAINER */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            
            {currentStep?.type === "video" && (
              <div className="relative aspect-video bg-black">
                <video
                  ref={videoRef}
                  src={currentStep.url}
                  controls
                  className="w-full h-full"
                  onEnded={() => handleVideoEnded(currentStep.id)}
                />
                
                {/* Custom Play Speed Buttons */}
                <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-2 border border-slate-700/50 text-xs font-bold shadow">
                  <span className="text-[10px] text-slate-400">Tốc độ:</span>
                  {[0.75, 1, 1.5, 2].map((s) => (
                    <button
                      key={s}
                      onClick={() => handleVideoSpeedChange(s)}
                      className={`px-1.5 py-0.5 rounded transition ${
                        playSpeed === s ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentStep?.type === "text" && (
              <div className="p-8 space-y-6">
                <div
                  className="prose prose-invert max-w-none text-slate-300 leading-relaxed text-sm"
                  dangerouslySetInnerHTML={{ __html: currentStep.content }}
                />
                <div className="pt-6 border-t border-slate-800 flex justify-end">
                  <button
                    onClick={() => markStepComplete(currentStep.id)}
                    disabled={completedSteps[currentStep.id]}
                    className={`py-2.5 px-5 rounded-xl font-bold text-xs shadow-md transition flex items-center gap-1.5 ${
                      completedSteps[currentStep.id]
                        ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white"
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    {completedSteps[currentStep.id] ? "Đã học xong" : "Đánh dấu đã học xong"}
                  </button>
                </div>
              </div>
            )}

            {currentStep?.type === "quiz" && (
              <div className="p-8 space-y-6">
                <div className="bg-emerald-950/40 border border-emerald-900/60 rounded-2xl p-4 flex gap-3 text-xs text-emerald-200">
                  <Clock className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Đây là bài test kiểm tra tiến độ học của bạn. Vui lòng hoàn thành đạt điểm tối đa để mở khóa tích xanh bài học.</span>
                </div>

                <div className="space-y-6">
                  {currentStep.questions.map((q, qIdx) => (
                    <div key={qIdx} className="space-y-3">
                      <p className="font-bold text-slate-200 text-sm">{qIdx + 1}. {q.question}</p>
                      <div className="grid sm:grid-cols-2 gap-3 text-xs">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = quizAnswers[qIdx] === optIdx;
                          const showResult = quizSubmitted;
                          const isCorrect = q.correctIdx === optIdx;

                          let btnStyle = "border-slate-800 bg-slate-900/50 hover:bg-slate-850";
                          if (isSelected) btnStyle = "border-emerald-600 bg-emerald-950/20 text-emerald-300 ring-1 ring-emerald-500/20";
                          
                          if (showResult) {
                            if (isCorrect) btnStyle = "border-emerald-600 bg-emerald-950/30 text-emerald-300";
                            else if (isSelected && !isCorrect) btnStyle = "border-red-600 bg-red-950/30 text-red-300";
                          }

                          return (
                            <button
                              key={optIdx}
                              disabled={quizSubmitted}
                              onClick={() => setQuizAnswers({ ...quizAnswers, [qIdx]: optIdx })}
                              className={`p-3.5 rounded-xl border text-left font-semibold transition ${btnStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-3 bg-slate-850 rounded-xl text-[11px] text-slate-400 border border-slate-800 leading-relaxed">
                          <strong className="text-emerald-500">Giải thích:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-slate-800 flex justify-end gap-3">
                  {quizSubmitted ? (
                    <button
                      onClick={() => { setQuizAnswers({}); setQuizSubmitted(false); }}
                      className="py-2.5 px-4 border border-slate-800 hover:bg-slate-850 text-slate-300 rounded-xl font-bold text-xs transition"
                    >
                      Làm lại Quiz
                    </button>
                  ) : (
                    <button
                      onClick={() => { setQuizSubmitted(true); markStepComplete(currentStep.id); }}
                      className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md transition"
                    >
                      Nộp bài & Chấm điểm tự động
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Bottom Nav Controller */}
            <div className="h-14 bg-slate-900 border-t border-slate-800 px-6 flex items-center justify-between text-xs">
              <button
                onClick={handlePrevStep}
                className="py-1.5 px-3 border border-slate-700 hover:bg-slate-850 rounded-lg text-slate-300 font-bold transition flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Bài trước
              </button>
              <button
                onClick={handleNextStep}
                className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold transition flex items-center gap-1"
              >
                Bài tiếp theo <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* STUDY NOTE-TAKING TOOL (TIMESTAMPS MODULE) */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
            <h4 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-500" />
              Tạo Ghi Chú Ôn Tập Bằng Thời Gian Video (Notes)
            </h4>

            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Nhập ghi chú kiến thức (Ví dụ: Thầy giải thích cấu trúc tự giới thiệu rất hay...)"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-600"
              />
              <button
                type="submit"
                className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs transition"
              >
                Lưu Ghi Chú
              </button>
            </form>

            {notes.length > 0 && (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 bg-slate-950/80 border border-slate-850 rounded-xl flex items-center justify-between text-xs hover:border-indigo-600/40 transition cursor-pointer"
                    onClick={() => handleSeekVideo(n.seconds)}
                  >
                    <div className="min-w-0 pr-4">
                      <span className="text-[10px] text-indigo-400 font-bold block">{n.stepTitle}</span>
                      <p className="font-semibold text-slate-300 mt-0.5 line-clamp-1">{n.text}</p>
                    </div>
                    <span className="px-2.5 py-1 bg-indigo-950 border border-indigo-900 text-indigo-300 rounded-md font-mono text-[10px] font-bold">
                      ⏱️ {n.time}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* DISCUSSION FORUMS MODULE */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
            <h4 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-500" />
              Diễn Đàn Thảo Luận Bài Học (Discussion Thread)
            </h4>

            {/* Post new discussion */}
            <form onSubmit={handleAddDiscussion} className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Đặt câu hỏi thảo luận về bài học này..."
                value={newDiscussionText}
                onChange={(e) => setNewDiscussionText(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-600"
              />
              <button
                type="submit"
                className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs transition"
              >
                Gửi câu hỏi
              </button>
            </form>

            {/* Discussions List */}
            <div className="space-y-4">
              {discussions.map((d) => (
                <div key={d.id} className="p-4 bg-slate-950 border border-slate-850 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-slate-800 text-slate-200 font-bold text-xs flex items-center justify-center">
                      {d.avatar}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-300">{d.author}</p>
                      <span className="text-[10px] text-slate-500">{d.time}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-350 leading-relaxed pl-9">{d.text}</p>
                  
                  {/* Replies List */}
                  {d.replies.map((r) => (
                    <div key={r.id} className="ml-9 p-3 bg-slate-900 border border-slate-850 rounded-xl flex items-start gap-2.5">
                      <CornerDownRight className="w-4 h-4 text-slate-500 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-bold text-emerald-400">{r.author}</p>
                        <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{r.text}</p>
                      </div>
                    </div>
                  ))}

                  {/* Reply Action */}
                  {replyTargetId === d.id ? (
                    <form onSubmit={handleAddReply} className="pl-9 flex gap-2 pt-2">
                      <input
                        type="text"
                        required
                        placeholder="Nhập nội dung phản hồi..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-600"
                      />
                      <button type="submit" className="py-1.5 px-3 bg-emerald-600 text-white rounded-lg text-[10px] font-bold">Trả lời</button>
                      <button onClick={() => setReplyTargetId(null)} className="text-[10px] text-slate-500 font-bold hover:underline">Hủy</button>
                    </form>
                  ) : (
                    <div className="pl-9 pt-1">
                      <button
                        onClick={() => setReplyTargetId(d.id)}
                        className="text-[10px] text-slate-500 font-bold hover:underline hover:text-emerald-500"
                      >
                        ↩️ Phản hồi thảo luận
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* COURSE REVIEW AND RATING BOX */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
            <h4 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              Đánh Giá & Phản Hồi Khóa Học (Reviews)
            </h4>

            {hasRated ? (
              <div className="p-4 bg-emerald-950/20 border border-emerald-900 text-emerald-300 text-xs rounded-2xl flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                <span>Cảm ơn bạn đã phản hồi thành công! Chúc bạn hoàn thành tốt các bài học tiếp theo.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitRating} className="space-y-4">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-slate-400 font-semibold mr-2">Chấm điểm sao:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 text-yellow-500 hover:scale-110 transition"
                    >
                      <Star className={`w-6 h-6 ${rating >= star ? "fill-yellow-500" : "text-slate-600"}`} />
                    </button>
                  ))}
                </div>
                <textarea
                  required
                  placeholder="Viết nhận xét của bạn về bài giảng..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-200 focus:outline-none focus:border-yellow-600 h-20 resize-none"
                />
                <button
                  type="submit"
                  disabled={rating === 0}
                  className="py-2.5 px-5 bg-yellow-600 hover:bg-yellow-700 text-slate-900 rounded-xl font-bold text-xs shadow transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Gửi đánh giá sao
                </button>
              </form>
            )}
          </div>

        </div>

        {/* Right Side: Curriculum Sidebar + Progress (25% Width) */}
        <div className="w-full lg:w-80 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 p-6 space-y-6 flex flex-col justify-between overflow-y-auto lg:max-h-[calc(100vh-4rem)]">
          
          <div className="space-y-6">
            {/* Progress Card */}
            <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl space-y-2">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-400">Tiến độ khóa học</span>
                <span className="text-indigo-400">{progressPercentage}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500 font-semibold block text-center">
                Đã học: {getCompletedStepsCount()}/{getTotalStepsCount()} bước
              </span>
            </div>

            {/* Curriculum index */}
            <div className="space-y-4">
              <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Mục lục giáo trình</h4>
              <div className="space-y-3">
                {courseData.sections.map((section, sIdx) => (
                  <div key={sIdx} className="space-y-2">
                    <p className="text-[11px] font-bold text-indigo-400 tracking-wide uppercase px-2">
                      {section.title}
                    </p>
                    
                    <div className="space-y-1">
                      {section.lessons.map((lesson, lIdx) => (
                        <div key={lIdx} className="space-y-1">
                          <p className="text-xs font-semibold text-slate-400 px-2 py-0.5 leading-snug">
                            {lesson.title}
                          </p>
                          <div className="pl-4 space-y-0.5">
                            {lesson.steps.map((step, stIdx) => {
                              const isActive =
                                sIdx === activeSectionIdx &&
                                lIdx === activeLessonIdx &&
                                stIdx === activeStepIdx;
                              const isCompleted = completedSteps[step.id];

                              return (
                                <button
                                  key={step.id}
                                  onClick={() => {
                                    setActiveSectionIdx(sIdx);
                                    setActiveLessonIdx(lIdx);
                                    setActiveStepIdx(stIdx);
                                    setQuizAnswers({});
                                    setQuizSubmitted(false);
                                  }}
                                  className={`w-full text-left py-2 px-3 rounded-lg text-xs transition flex items-center justify-between ${
                                    isActive
                                      ? "bg-emerald-600 text-white font-bold"
                                      : "text-slate-400 hover:bg-slate-800"
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5 min-w-0">
                                    {step.type === "video" ? (
                                      <Play className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                                    ) : (
                                      <FileText className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                                    )}
                                    <span className="truncate">{step.title}</span>
                                  </span>
                                  {isCompleted && (
                                    <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-white" : "text-emerald-500"}`} />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 text-center">
            <span className="text-[10px] text-slate-500 font-semibold block">E-Learning Studio 2026</span>
          </div>

        </div>

      </div>

      {/* FULL SCREEN 100% COMPLETION POPUP MODAL (CONFETTI EFFECT SIMULATOR) */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center relative overflow-hidden animate-scaleUp">
            
            {/* Floating stars details */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-30 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-600/10 via-transparent to-transparent" />

            <div className="w-16 h-16 bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-slow">
              <Award className="w-9 h-9" />
            </div>

            <h3 className="text-2xl font-black text-slate-100">🏆 KHÓA HỌC HOÀN THÀNH!</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed px-4">
              Chúc mừng bạn đã hoàn thành xuất sắc toàn bộ bài học và bài kiểm tra trắc nghiệm của khóa học này!
            </p>

            <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 my-6 space-y-2 text-xs font-bold text-slate-300">
              <div className="flex justify-between items-center">
                <span>Xu Thưởng tích lũy</span>
                <span className="text-yellow-500">+500 Xu</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Danh hiệu Profile</span>
                <span className="text-indigo-400">🌟 Chinh phục khóa học</span>
              </div>
            </div>

            <button
              onClick={() => { setShowCelebration(false); onClose(); }}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-emerald-200 transition"
            >
              Nhận phần thưởng & Đóng lớp học
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
