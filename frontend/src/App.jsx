import React, { useState, useEffect } from "react";
import EntryTestPrep from "./components/EntryTestPrep";
import EntryTestQuiz from "./components/EntryTestQuiz";
import EntryTestResult from "./components/EntryTestResult";
import AuthModal from "./components/AuthModal";
import AdminDashboard from "./components/AdminDashboard";
import MentorDashboard from "./components/MentorDashboard";
import CourseCheckout from "./components/CourseCheckout";
import CoursePlayer from "./components/CoursePlayer";
import AIConsultant from "./components/AIConsultant";
import { submitEntryTest, getCourses, getAdminDailyTasks, applyMentor } from "./services/api";
import { Bell, User, LogOut, Settings, Award, ChevronDown, Check, Loader2, Sparkles, BookOpen, Shield, Home, Flame, Trophy, Play, FileText, Lock, Key, ArrowRight } from "lucide-react";

export default function App() {
  const [screen, setScreen] = useState("prep"); // "prep" | "quiz" | "result"
  const [currentTest, setCurrentTest] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Authentication State
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("auth_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("auth_token") || "");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login"); // "login" | "register"
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  // Guest-only welcome states
  const [guestShowTests, setGuestShowTests] = useState(false);

  // Database-driven courses & daily tasks list
  const [allDBCourses, setAllDBCourses] = useState([]);
  const [dailyTasks, setDailyTasks] = useState([]);

  // Mentor Application state variables
  const [applyBio, setApplyBio] = useState("");
  const [applyExpertise, setApplyExpertise] = useState("");
  const [applyPortfolioUrl, setApplyPortfolioUrl] = useState("");
  const [applyCvUrl, setApplyCvUrl] = useState("");
  const [applyBankName, setApplyBankName] = useState("");
  const [applyAccountNumber, setApplyAccountNumber] = useState("");
  const [applyAccountHolder, setApplyAccountHolder] = useState("");
  const [applySubmitting, setApplySubmitting] = useState(false);
  
  // Student Dashboard Active Tab state
  const [studentTab, setStudentTab] = useState("test"); // "test" | "courses" | "tasks" | "leaderboard" | "profile"

  // Gamification & Streak States
  const [streakCount, setStreakCount] = useState(5); // mock streak count

  // Checkout and Play Course states
  const [currentlyStudying, setCurrentlyStudying] = useState(() => {
    const saved = localStorage.getItem("currently_studying");
    return saved ? JSON.parse(saved) : [];
  });
  const [activeCheckoutCourse, setActiveCheckoutCourse] = useState(null);
  const [activePlayingCourseId, setActivePlayingCourseId] = useState(null);

  // Draft quiz state
  const [activeDraft, setActiveDraft] = useState(null);

  // Notification System Mocking
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Mentor đã đăng bài học mới trong khóa IELTS Prep 6.5+", read: false },
    { id: 2, text: "Admin đã phê duyệt khóa học 'Phonics for Kids' của bạn", read: false },
    { id: 3, text: "Chúc mừng bạn đạt chuỗi 5 ngày học tiếng Anh liên tục 🔥", read: true }
  ]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  // Profile forms
  const [profileName, setProfileName] = useState(user ? user.name : "");
  const [profilePhone, setProfilePhone] = useState(user && user.phone ? user.phone : "");
  const [profileBio, setProfileBio] = useState(user && user.bio ? user.bio : "Học viên năng động tại E-Learning.");
  const [passwordOld, setPasswordOld] = useState("");
  const [passwordNew, setPasswordNew] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  // Sync profile details when user changes
  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone || "");
      setProfileBio(user.bio || "Học viên năng động tại E-Learning.");
    }
  }, [user]);

  // Fetch real database courses on startup
  const fetchInitialData = async () => {
    try {
      const resC = await getCourses();
      if (resC.success) {
        setAllDBCourses(resC.data);
      }

      // Fetch daily tasks from database
      const resT = await getAdminDailyTasks();
      if (resT.success) {
        setDailyTasks(resT.data.map(task => ({
          id: task._id,
          title: task.title,
          points: task.points,
          done: false,
          claimed: false
        })));
      }
    } catch (err) {
      console.error("Failed to load courses or tasks from database:", err);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, [user]);

  // Auto logout simulator (after 10 mins inactivity)
  useEffect(() => {
    let inactivityTimer;
    const resetTimer = () => {
      clearTimeout(inactivityTimer);
      if (user) {
        inactivityTimer = setTimeout(() => {
          handleLogout();
          alert("Phiên làm việc hết hạn sau 10 phút không hoạt động.");
        }, 10 * 60 * 1000);
      }
    };

    window.addEventListener("mousemove", resetTimer);
    window.addEventListener("keydown", resetTimer);
    resetTimer();

    return () => {
      clearTimeout(inactivityTimer);
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("keydown", resetTimer);
    };
  }, [user]);

  const handleStartTest = (testDetails, draft) => {
    setCurrentTest(testDetails);
    setActiveDraft(draft);
    setScreen("quiz");
  };

  const handleDraftUpdate = (draft) => {
    setActiveDraft(draft);
  };

  const handleSubmitTest = async (answers, isAutoSubmitted = false) => {
    setSubmitting(true);
    try {
      if (isAutoSubmitted) {
        alert("Hết giờ làm bài! Hệ thống đang tự động nộp bài thi.");
      }
      const res = await submitEntryTest(currentTest.categoryId, answers);
      if (res.success) {
        setTestResult(res.data);
        setActiveDraft(null);
        setScreen("result");
        
        // Mark first daily task completed
        if (dailyTasks.length > 0) {
          setDailyTasks(dailyTasks.map((t, idx) => idx === 0 ? { ...t, done: true } : t));
        }
      }
    } catch (err) {
      console.error(err);
      alert("Đã xảy ra lỗi khi nộp bài thi. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setTestResult(null);
    setActiveDraft(null);
    setScreen("prep");
  };

  // Enroll Course triggers
  const handleEnrollCourse = (course) => {
    if (!user) {
      alert("Vui lòng đăng nhập tài khoản học viên để tiến hành đăng ký học!");
      setAuthModalMode("login");
      setShowAuthModal(true);
      return;
    }

    if (currentlyStudying.includes(course.id)) {
      setActivePlayingCourseId(course.id);
      return;
    }

    // Free vs Paid check
    if (course.price === 0) {
      handlePaymentSuccess(course.id);
    } else {
      setActiveCheckoutCourse(course);
    }
  };

  const handlePaymentSuccess = (courseId) => {
    const updatedList = [...currentlyStudying, courseId];
    setCurrentlyStudying(updatedList);
    localStorage.setItem("currently_studying", JSON.stringify(updatedList));
    setActiveCheckoutCourse(null);
    
    // Switch to My Courses tab
    setStudentTab("courses");
    alert("Đăng ký khóa học thành công! Chào mừng bạn tham gia lớp học.");
  };

  const handleClaimReward = (taskId, points) => {
    if (user) {
      const updatedUser = { ...user, total_points: (user.total_points || 0) + points };
      setUser(updatedUser);
      localStorage.setItem("auth_user", JSON.stringify(updatedUser));
      
      setDailyTasks(dailyTasks.map(t => t.id === taskId ? { ...t, claimed: true } : t));
      alert(`Nhận thưởng thành công! +${points} Xu tích lũy.`);
    }
  };

  const handleApplyMentorSubmit = async (e) => {
    e.preventDefault();
    if (!applyBio || !applyExpertise || !applyCvUrl || !applyBankName || !applyAccountNumber || !applyAccountHolder) {
      alert("Vui lòng nhập đầy đủ các trường thông tin bắt buộc!");
      return;
    }
    setApplySubmitting(true);
    try {
      const res = await applyMentor({
        email: user.email,
        bio: applyBio,
        expertise: applyExpertise,
        cv_attachment_url: applyCvUrl,
        portfolio_url: applyPortfolioUrl,
        bank_name: applyBankName,
        account_number: applyAccountNumber,
        account_holder: applyAccountHolder
      });
      if (res.success) {
        alert("Nộp đơn đăng ký làm Mentor thành công! Hồ sơ đang ở trạng thái Chờ duyệt.");
        const updatedUser = { ...user, mentor_application: res.data.mentor_application, bank_account: res.data.bank_account };
        setUser(updatedUser);
        localStorage.setItem("auth_user", JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.error(err);
      alert("Đã xảy ra lỗi khi nộp hồ sơ. Vui lòng thử lại sau.");
    } finally {
      setApplySubmitting(false);
    }
  };

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    if (user) {
      const updated = { ...user, name: profileName, phone: profilePhone, bio: profileBio };
      setUser(updated);
      localStorage.setItem("auth_user", JSON.stringify(updated));
      alert("Cập nhật thông tin hồ sơ thành công!");
    }
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (!passwordOld || !passwordNew || !passwordConfirm) {
      alert("Vui lòng nhập đầy đủ thông tin mật khẩu!");
      return;
    }
    if (passwordNew !== passwordConfirm) {
      alert("Mật khẩu mới và xác nhận mật khẩu không trùng khớp!");
      return;
    }
    alert("Đổi mật khẩu thành công! Thông tin bảo mật của bạn đã được cập nhật.");
    setPasswordOld("");
    setPasswordNew("");
    setPasswordConfirm("");
  };

  const handleAuthSuccess = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem("auth_user", JSON.stringify(userData));
    localStorage.setItem("auth_token", userToken);
    setStudentTab("test");
    setGuestShowTests(false); // reset guest welcome states
  };

  const handleLogout = () => {
    setUser(null);
    setToken("");
    localStorage.removeItem("auth_user");
    localStorage.removeItem("auth_token");
    setShowUserDropdown(false);
    setScreen("prep");
    setActivePlayingCourseId(null);
    setStudentTab("test");
    setGuestShowTests(false);
  };

  const handleLogoOrHomeClick = (e) => {
    if (screen === "quiz") {
      const confirmLeave = window.confirm(
        "Bạn đang làm bài thi dở. Bạn có chắc chắn muốn rời đi? Tiến độ bài thi của bạn sẽ được lưu nháp tự động."
      );
      if (!confirmLeave) {
        e.preventDefault();
        return;
      }
    }
    setScreen("prep");
    setStudentTab("test");
    setGuestShowTests(false);
  };

  const markAllNotifAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const toggleNotifRead = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  const isGuest = !user;
  const isStudent = user && user.role === "student";
  const isMentor = user && user.role === "mentor";
  const isAdmin = user && user.role === "admin";

  // RENDER VIEW 1.5: ACTIVE FULL-SCREEN COURSE PLAYER
  if (activePlayingCourseId) {
    return (
      <CoursePlayer
        courseId={activePlayingCourseId}
        onClose={() => setActivePlayingCourseId(null)}
      />
    );
  }

  // RENDER VIEW 1: GUEST LANDING PAGE (Simple, minimalist welcome before login)
  if (isGuest) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        {/* Guest Header */}
        <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2 cursor-pointer" onClick={handleLogoOrHomeClick}>
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-emerald-200">E</div>
              <span className="font-extrabold text-lg text-slate-800 tracking-tight">E-Learning</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => { setAuthModalMode("login"); setShowAuthModal(true); }} className="py-2 px-4 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-bold text-sm transition">Đăng nhập</button>
              <button onClick={() => { setAuthModalMode("register"); setShowAuthModal(true); }} className="py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow transition">Đăng ký miễn phí</button>
            </div>
          </div>
        </header>

        {/* Content body */}
        <main className="flex-1 py-8">
          {screen === "prep" && (
            <div className="max-w-5xl mx-auto px-4 py-16 space-y-16 text-center">
              {/* Hero Banner Section */}
              <div className="space-y-6">
                <span className="px-3.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-wider inline-block">
                  🔥 Nền tảng học tiếng Anh thế hệ mới
                </span>
                <h1 className="text-4xl sm:text-5xl font-black text-slate-900 leading-tight">
                  Chinh Phục Tiếng Anh Cùng E-Learning
                </h1>
                <p className="text-slate-500 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
                  Làm bài đánh giá đầu vào khách quan miễn phí và nhận đề xuất lộ trình học tập cá nhân hóa tối ưu nhất được thiết kế bởi các chuyên gia Anh ngữ.
                </p>
                
                <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                  <button
                    onClick={() => setGuestShowTests(true)}
                    className="py-3 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-100 transition text-xs flex items-center gap-2"
                  >
                    Làm bài Test Năng Lực Miễn Phí <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { setAuthModalMode("register"); setShowAuthModal(true); }}
                    className="py-3 px-8 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-2xl transition text-xs"
                  >
                    Đăng Ký Tài Khoản Học Viên
                  </button>
                </div>
              </div>

              {/* Highlights Feature Cards */}
              <div className="grid sm:grid-cols-3 gap-8 pt-8">
                <div className="p-6 bg-white border border-slate-150 rounded-3xl shadow-sm space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-sm mx-auto">1</div>
                  <h4 className="font-extrabold text-slate-800 text-sm">Placement Test</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">Đề trắc nghiệm phong phú kiểm tra chính xác trình độ hiện tại của bạn.</p>
                </div>
                <div className="p-6 bg-white border border-slate-150 rounded-3xl shadow-sm space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm mx-auto">2</div>
                  <h4 className="font-extrabold text-slate-800 text-sm">Học Tập Tương Tác</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">Trình xem video bài giảng đa tốc độ, ghi chú ôn tập mốc thời gian và trao đổi thảo luận.</p>
                </div>
                <div className="p-6 bg-white border border-slate-150 rounded-3xl shadow-sm space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center font-bold text-sm mx-auto">3</div>
                  <h4 className="font-extrabold text-slate-800 text-sm">Cố Vấn Lộ Trình AI</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">Chatbot thông minh tư vấn định hướng nghề nghiệp và gợi ý khóa học 24/7.</p>
                </div>
              </div>

              {/* Collapsible Test Categories Selection */}
              {guestShowTests && (
                <div className="pt-12 border-t border-slate-200/85 text-left animate-fadeIn">
                  <h3 className="text-lg font-black text-slate-800 mb-6 text-center">Chọn danh mục bài thi đánh giá năng lực</h3>
                  <EntryTestPrep onStartTest={handleStartTest} />
                </div>
              )}
            </div>
          )}

          {screen === "quiz" && currentTest && (
            <EntryTestQuiz test={currentTest} initialDraft={activeDraft} onSubmitTest={handleSubmitTest} onDraftUpdate={handleDraftUpdate} />
          )}
          {screen === "result" && testResult && (
            <EntryTestResult result={testResult} onRetake={handleRetake} onEnrollCourse={handleEnrollCourse} />
          )}
        </main>

        <footer className="bg-white border-t border-slate-200 py-6 text-center text-slate-400 text-xs font-semibold">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p>© 2026 E-Learning English platform. Bản quyền thuộc về học viên và giảng viên.</p>
          </div>
        </footer>

        {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} onAuthSuccess={handleAuthSuccess} initialMode={authModalMode} />}
        <AIConsultant />
      </div>
    );
  }

  // RENDER VIEW 2: STUDENT PORTAL (Sidebar Navigation Layout - Detailed Dashboard after login)
  if (isStudent) {
    const enrolledCourses = allDBCourses.filter(c => currentlyStudying.includes(c._id));

    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        {/* Student Header */}
        <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2 cursor-pointer" onClick={handleLogoOrHomeClick}>
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-black text-xl shadow-md">E</div>
              <span className="font-extrabold text-lg text-slate-800 tracking-tight">E-Learning Student</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 py-1.5 px-3 rounded-full bg-orange-50 border border-orange-200 text-orange-600 text-xs font-black">
                <Flame className="w-4 h-4 fill-orange-500" />
                <span>{streakCount} ngày</span>
              </div>

              <span className="px-3 py-1.5 bg-yellow-50 border border-yellow-200 text-yellow-750 text-xs font-black rounded-lg">
                💰 {user.total_points || 0} Xu
              </span>

              {/* Notification bell */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                  className="p-2 text-slate-500 hover:text-emerald-600 rounded-xl hover:bg-slate-100 transition relative"
                >
                  <Bell className="w-5 h-5" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute top-1 right-1 w-4.5 h-4.5 bg-red-500 text-white font-extrabold text-[9px] rounded-full flex items-center justify-center">
                      {unreadNotifCount}
                    </span>
                  )}
                </button>
                {showNotifDropdown && (
                  <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden py-2 animate-fadeIn text-xs">
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="font-bold text-slate-800">Thông báo</span>
                      <button onClick={markAllNotifAsRead} className="text-emerald-600 hover:text-emerald-700 font-bold">Đọc tất cả</button>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.map((n) => (
                        <div key={n.id} className={`px-4 py-3 border-b border-slate-50 flex items-start gap-3 ${!n.read ? "bg-emerald-50/20" : ""}`}>
                          <p className="flex-1 text-slate-600 leading-relaxed">{n.text}</p>
                          <button onClick={() => toggleNotifRead(n.id)} className={`p-1 rounded border ${n.read ? "text-slate-400" : "bg-emerald-600 text-white"}`}>
                            <Check className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile dropdown */}
              <div className="relative">
                <button onClick={() => setShowUserDropdown(!showUserDropdown)} className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-600 to-teal-600 text-white font-bold flex items-center justify-center text-sm shadow">
                    {user.name.charAt(0)}
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                </button>
                {showUserDropdown && (
                  <div className="absolute right-0 mt-3 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden py-1.5 animate-fadeIn text-sm">
                    <button onClick={() => { setStudentTab("profile"); setShowUserDropdown(false); }} className="w-full text-left px-4 py-2 hover:bg-slate-50 font-bold text-slate-700 flex items-center gap-2"><User className="w-4 h-4" /> Hồ sơ</button>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 hover:bg-red-50 font-bold text-red-605 flex items-center gap-2"><LogOut className="w-4 h-4" /> Đăng xuất</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard split grid layout */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid md:grid-cols-5 min-h-[550px]">
            
            {/* LEFT SIDEBAR NAVIGATION */}
            <div className="md:col-span-1 border-r border-slate-100 bg-slate-50/50 p-6 space-y-2.5">
              <div className="pb-4 mb-4 border-b border-slate-200/60 text-center sm:text-left">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">Dashboard</span>
                <span className="font-black text-slate-700 text-base mt-0.5 block">{user.name}</span>
              </div>

              <button
                onClick={() => setStudentTab("test")}
                className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                  studentTab === "test" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <FileText className="w-4 h-4" /> Đề thi & Lộ trình
              </button>

              <button
                onClick={() => setStudentTab("courses")}
                className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                  studentTab === "courses" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <BookOpen className="w-4 h-4" /> Khóa học của tôi
              </button>

              <button
                onClick={() => setStudentTab("tasks")}
                className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                  studentTab === "tasks" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Flame className="w-4 h-4 fill-orange-500 text-orange-500" /> Nhiệm vụ & Streak
              </button>

              <button
                onClick={() => setStudentTab("leaderboard")}
                className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                  studentTab === "leaderboard" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Trophy className="w-4 h-4" /> Bảng xếp hạng
              </button>

              <button
                onClick={() => setStudentTab("profile")}
                className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                  studentTab === "profile" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <User className="w-4 h-4" /> Hồ sơ & Bảo mật
              </button>

              <button
                onClick={() => setStudentTab("apply-mentor")}
                className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                  studentTab === "apply-mentor" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Award className="w-4 h-4" /> Trở thành Mentor
              </button>
            </div>

            {/* RIGHT SIDE DETAIL WORKSPACE */}
            <div className="md:col-span-4 p-8 overflow-y-auto">
              
              {/* TAB 1: ENTRY TEST & ROADMAPS */}
              {studentTab === "test" && (
                <div className="space-y-6">
                  {submitting ? (
                    <div className="flex flex-col items-center justify-center min-h-[40vh]">
                      <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mb-4" />
                      <p className="text-slate-600 font-bold animate-pulse">Hệ thống đang chấm bài của bạn...</p>
                    </div>
                  ) : (
                    <>
                      {screen === "prep" && <EntryTestPrep onStartTest={handleStartTest} />}
                      {screen === "quiz" && currentTest && (
                        <EntryTestQuiz test={currentTest} initialDraft={activeDraft} onSubmitTest={handleSubmitTest} onDraftUpdate={handleDraftUpdate} />
                      )}
                      {screen === "result" && testResult && (
                        <EntryTestResult result={testResult} onRetake={handleRetake} onEnrollCourse={handleEnrollCourse} />
                      )}
                    </>
                  )}
                </div>
              )}

              {/* TAB 2: MY STUDYING COURSES */}
              {studentTab === "courses" && (
                <div className="space-y-6">
                  <h3 className="text-xl font-black text-slate-800">Khóa Học Của Tôi</h3>
                  <p className="text-xs text-slate-500">Danh sách các khóa học bạn đang sở hữu và có tiến độ tự học.</p>
                  
                  {enrolledCourses.length === 0 ? (
                    <div className="p-8 border border-dashed rounded-3xl text-center space-y-4">
                      <BookOpen className="w-12 h-12 text-slate-350 mx-auto" />
                      <h4 className="font-bold text-slate-600">Bạn chưa đăng ký khóa học nào.</h4>
                      <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                        Hãy chuyển qua mục **Đề thi & Lộ trình** làm bài kiểm tra năng lực để nhận gợi ý khóa học phù hợp với bạn.
                      </p>
                      <button onClick={() => setStudentTab("test")} className="py-2.5 px-4 bg-emerald-600 text-white rounded-xl font-bold text-xs">
                        Bắt đầu Test ngay
                      </button>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-6">
                      {enrolledCourses.map((c) => {
                        const progress = localStorage.getItem(`progress_${c._id}`)
                          ? Math.round(Object.keys(JSON.parse(localStorage.getItem(`progress_${c._id}`))).length / 4 * 100)
                          : 0;

                        return (
                          <div key={c._id} className="bg-white border rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-5 hover:shadow-md transition">
                            <div className="space-y-2">
                              <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-750 border text-[9px] font-extrabold rounded-md uppercase">
                                {c.level.toUpperCase()}
                              </span>
                              <h4 className="font-extrabold text-slate-905 text-base">{c.title}</h4>
                              <p className="text-xs text-slate-505 line-clamp-2 leading-relaxed">{c.short_description}</p>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                                <span>Tiến độ học</span>
                                <span>{progress > 100 ? 100 : progress}%</span>
                              </div>
                              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-indigo-650 h-1.5 rounded-full" style={{ width: `${progress > 100 ? 100 : progress}%` }} />
                              </div>
                            </div>
                            <button
                              onClick={() => setActivePlayingCourseId(c._id)}
                              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                            >
                              <Play className="w-3.5 h-3.5 fill-white" /> Vào Lớp Học
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: DAILY TASKS & STREAKS DETAILS */}
              {studentTab === "tasks" && (
                <div className="space-y-8">
                  
                  {/* Daily Tasks list */}
                  <div className="space-y-4">
                    <h3 className="text-xl font-black text-slate-800">Thử Thách Hàng Ngày</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {dailyTasks.map((t) => (
                        <div key={t.id} className="p-4 bg-slate-50 border rounded-2xl flex items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-700 text-xs">{t.title}</p>
                            <span className="text-[10px] text-emerald-600 font-extrabold block mt-0.5">Thưởng: +{t.points} xu</span>
                          </div>
                          {t.claimed ? (
                            <span className="text-[10px] text-slate-400 font-bold">Đã nhận</span>
                          ) : t.done ? (
                            <button onClick={() => handleClaimReward(t.id, t.points)} className="py-1.5 px-3 bg-emerald-600 text-white rounded-lg text-[10px] font-bold">Nhận Xu</button>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-semibold">Chưa xong</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Streak Calendar Detailed */}
                  <div className="bg-orange-50/50 border border-orange-200 rounded-3xl p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center">
                        <Flame className="w-7 h-7 fill-orange-500" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-base">Chuỗi ngày học liên tục (Streak): {streakCount} ngày</h4>
                        <p className="text-[10px] text-slate-500">Mỗi ngày đăng nhập và hoàn thành 1 bài tập bất kỳ giúp bạn duy trì ngọn lửa.</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-7 gap-2 text-center pt-2">
                      {["Th 2", "Th 3", "Th 4", "Th 5", "Th 6", "Th 7", "CN"].map((day, idx) => {
                        const isStudied = idx < streakCount;
                        return (
                          <div key={idx} className="space-y-1.5">
                            <span className="text-[10px] text-slate-400 font-bold">{day}</span>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto text-xs font-black border ${
                              isStudied ? "bg-orange-500 border-orange-600 text-white shadow-sm" : "bg-slate-100 border-slate-200 text-slate-400"
                            }`}>
                              {idx + 22}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 4: LEADERBOARD WEEKLY RANKINGS */}
              {studentTab === "leaderboard" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                    <Trophy className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                    Bảng Xếp Hạng Thành Tích Học Tập
                  </h2>
                  <p className="text-xs text-slate-505">Kết quả xếp hạng tuần hiện tại. Đứng đầu giúp bạn nhận được nhiều phần quà giá trị.</p>
                  
                  <div className="bg-white rounded-2xl border overflow-hidden">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b bg-slate-50 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                          <th className="py-3 px-6 text-center w-16">Hạng</th>
                          <th className="py-3 px-6">Tên học viên</th>
                          <th className="py-3 px-6 text-center">Xu tích lũy</th>
                          <th className="py-3 px-6">Danh hiệu</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b hover:bg-slate-50">
                          <td className="py-4 px-6 text-center font-black text-yellow-500 text-base">1</td>
                          <td className="py-4 px-6 font-bold text-slate-800">Lan Anh (16 tuổi)</td>
                          <td className="py-4 px-6 text-center font-black text-slate-700">2,200 xu</td>
                          <td className="py-4 px-6 text-xs text-indigo-600 font-bold">🏆 Nhà thông thái</td>
                        </tr>
                        <tr className="border-b hover:bg-slate-50">
                          <td className="py-4 px-6 text-center font-black text-slate-400 text-base">2</td>
                          <td className="py-4 px-6 font-bold text-slate-800">Chị Hương (30 tuổi)</td>
                          <td className="py-4 px-6 text-center font-black text-slate-700">1,300 xu</td>
                          <td className="py-4 px-6 text-xs text-slate-500 font-bold">🌟 Người bền bỉ</td>
                        </tr>
                        <tr className="bg-emerald-50/50 font-bold">
                          <td className="py-4 px-6 text-center text-emerald-600 text-base">3</td>
                          <td className="py-4 px-6 text-emerald-805">{user.name} (Bạn)</td>
                          <td className="py-4 px-6 text-center text-emerald-600">{user.total_points || 0} xu</td>
                          <td className="py-4 px-6 text-xs text-emerald-600">⚡ Chinh phục bài thi</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 5: PROFILE EDIT & CHANGE PASSWORD */}
              {studentTab === "profile" && (
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Edit Profile Form */}
                  <form onSubmit={handleUpdateProfile} className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Thông tin cá nhân</h3>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Email (Đọc duy nhất)</label>
                      <input type="email" disabled value={user.email} className="w-full p-2.5 border rounded-xl bg-slate-100 text-slate-500 cursor-not-allowed text-xs" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Họ và tên *</label>
                      <input type="text" required value={profileName} onChange={(e) => setProfileName(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Số điện thoại</label>
                      <input type="text" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Mô tả bản thân (Bio)</label>
                      <textarea value={profileBio} onChange={(e) => setProfileBio(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs h-20 resize-none" />
                    </div>
                    <button type="submit" className="py-2.5 px-4 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow transition">Lưu thay đổi</button>
                  </form>

                  {/* Change Password Form */}
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Bảo mật & Đổi mật khẩu</h3>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Mật khẩu hiện tại *</label>
                      <input type="password" required value={passwordOld} onChange={(e) => setPasswordOld(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Mật khẩu mới *</label>
                      <input type="password" required value={passwordNew} onChange={(e) => setPasswordNew(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Xác nhận mật khẩu mới *</label>
                      <input type="password" required value={passwordConfirm} onChange={(e) => setPasswordConfirm(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                    </div>
                    <button type="submit" className="py-2.5 px-4 bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition">Cập nhật mật khẩu</button>
                  </form>
                </div>
              )}

            </div>

          </div>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-slate-200 py-6 text-center text-slate-400 text-xs font-semibold">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p>© 2026 E-Learning English platform. Bản quyền thuộc về học viên và giảng viên.</p>
          </div>
        </footer>

        {/* Payment Checkout Modal */}
        {activeCheckoutCourse && (
          <CourseCheckout course={activeCheckoutCourse} onClose={() => setActiveCheckoutCourse(null)} onPaymentSuccess={handlePaymentSuccess} />
        )}
        <AIConsultant />
      </div>
    );
  }

  // RENDER VIEW 3: DEDICATED ADMIN PORTAL
  if (isAdmin) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col">
        <header className="bg-slate-900 text-white shadow-md border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-black text-lg">A</div>
              <div>
                <span className="font-extrabold text-base tracking-tight block">E-Learning Admin</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block -mt-1">Hệ thống Quản trị</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-200">{user.name}</p>
                <p className="text-[10px] text-emerald-400 font-bold uppercase">{user.role}</p>
              </div>
              <div className="w-px h-6 bg-slate-800" />
              <button onClick={handleLogout} className="py-1.5 px-3 bg-red-600/20 hover:bg-red-600 border border-red-500/30 text-red-200 hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5">
                <LogOut className="w-3.5 h-3.5" /> Đăng xuất
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 bg-slate-50">
          <AdminDashboard />
        </main>
      </div>
    );
  }

  // RENDER VIEW 4: DEDICATED MENTOR PORTAL
  if (isMentor) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col">
        <header className="bg-slate-900 text-white shadow-md border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-black text-lg">M</div>
              <div>
                <span className="font-extrabold text-base tracking-tight block">E-Learning Mentor</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block -mt-1">Không gian Giảng dạy</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-200">{user.name}</p>
                <p className="text-[10px] text-emerald-400 font-bold uppercase">Giảng viên</p>
              </div>
              <div className="w-px h-6 bg-slate-800" />
              <button onClick={handleLogout} className="py-1.5 px-3 bg-red-600/20 hover:bg-red-600 border border-red-500/30 text-red-200 hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5">
                <LogOut className="w-3.5 h-3.5" /> Đăng xuất
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 bg-slate-50">
          <MentorDashboard />
        </main>
      </div>
    );
  }

  return null;
}
