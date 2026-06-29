import React, { useState, useEffect } from "react";
import {
  getAdminUsers,
  toggleUserBlockStatus,
  getMentorRequests,
  approveMentorRequest,
  rejectMentorRequest,
  getAdminDailyTasks,
  createDailyTask,
  deleteDailyTask,
  getCourses,
  toggleCourseStatus
} from "../services/api";
import { Users, BookOpen, ShieldAlert, Award, Search, Ban, CheckCircle, XCircle, Plus, AlertCircle, Trash2, Key, User, Loader2 } from "lucide-react";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("users");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // DB-backed states
  const [users, setUsers] = useState([]);
  const [mentorRequests, setMentorRequests] = useState([]);
  const [dailyTasks, setDailyTasks] = useState([]);
  const [courses, setCourses] = useState([]);

  // Stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMentors: 0,
    pendingRequests: 0,
    totalCourses: 0
  });

  // Daily task form
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPoints, setNewTaskPoints] = useState(20);

  // Profile forms
  const [adminName, setAdminName] = useState("Admin Nguyễn");
  const [adminPhone, setAdminPhone] = useState("0987654321");
  const [adminBio, setAdminBio] = useState("Quản trị viên tối cao của hệ thống E-Learning.");
  const [passOld, setPassOld] = useState("");
  const [passNew, setPassNew] = useState("");
  const [passConfirm, setPassConfirm] = useState("");

  // Load dashboard data
  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const resUsers = await getAdminUsers();
      const resMentors = await getMentorRequests();
      const resTasks = await getAdminDailyTasks();
      const resCourses = await getCourses();

      if (resUsers.success) setUsers(resUsers.data);
      if (resMentors.success) setMentorRequests(resMentors.data);
      if (resTasks.success) setDailyTasks(resTasks.data);
      if (resCourses.success) setCourses(resCourses.data);

      // Calculate stats
      const totalU = resUsers.data ? resUsers.data.length : 0;
      const totalM = resUsers.data ? resUsers.data.filter(u => u.role === "mentor").length : 0;
      const totalC = resCourses.data ? resCourses.data.length : 0;
      const pendingR = resMentors.data ? resMentors.data.length : 0;

      setStats({
        totalUsers: totalU,
        totalMentors: totalM,
        pendingRequests: pendingR,
        totalCourses: totalC
      });
    } catch (err) {
      console.error("Error loading admin dashboard data:", err);
      setError("Không thể đồng bộ dữ liệu từ MongoDB Atlas. Vui lòng kiểm tra kết nối.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleBlock = async (userId) => {
    try {
      const res = await toggleUserBlockStatus(userId);
      if (res.success) {
        alert("Đã thay đổi trạng thái hoạt động của tài khoản trong database!");
        loadData();
      }
    } catch (err) {
      alert("Lỗi khi thay đổi trạng thái khóa tài khoản.");
    }
  };

  const handleApproveMentor = async (reqId) => {
    try {
      const res = await approveMentorRequest(reqId);
      if (res.success) {
        alert("Đã phê duyệt hồ sơ. Tài khoản đã được nâng cấp thành Mentor trong database!");
        loadData();
      }
    } catch (err) {
      alert("Lỗi khi phê duyệt giảng viên.");
    }
  };

  const handleRejectMentor = async (reqId) => {
    const reason = prompt("Nhập lý do từ chối hồ sơ Mentor:", "Thiếu bằng cấp chứng chỉ.");
    if (reason === null) return;
    
    try {
      const res = await rejectMentorRequest(reqId, reason);
      if (res.success) {
        alert(`Đã từ chối hồ sơ. Lý do gửi về email: ${reason}`);
        loadData();
      }
    } catch (err) {
      alert("Lỗi khi từ chối giảng viên.");
    }
  };

  const handleAddDailyTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const res = await createDailyTask(newTaskTitle, newTaskPoints);
      if (res.success) {
        alert("Đã thêm nhiệm vụ mới vào database!");
        setNewTaskTitle("");
        loadData();
      }
    } catch (err) {
      alert("Lỗi khi tạo nhiệm vụ hàng ngày.");
    }
  };

  const handleDeleteDailyTask = async (taskId) => {
    try {
      const res = await deleteDailyTask(taskId);
      if (res.success) {
        alert("Đã xóa nhiệm vụ khỏi database!");
        loadData();
      }
    } catch (err) {
      alert("Lỗi khi xóa nhiệm vụ.");
    }
  };

  const handleToggleCourseReview = async (courseId) => {
    try {
      const res = await toggleCourseStatus(courseId);
      if (res.success) {
        alert("Đã duyệt chuyển đổi trạng thái phê duyệt của khóa học trong database!");
        loadData();
      }
    } catch (err) {
      alert("Lỗi khi thay đổi trạng thái duyệt khóa học.");
    }
  };

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    alert("Cập nhật thông tin hồ sơ Admin thành công!");
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (passNew !== passConfirm) {
      alert("Mật khẩu mới không trùng khớp!");
      return;
    }
    alert("Đổi mật khẩu Admin thành công!");
    setPassOld("");
    setPassNew("");
    setPassConfirm("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-slate-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl" />
        <span className="px-3 py-1 bg-emerald-500 text-white rounded-full text-xs font-bold uppercase tracking-wider">
          Admin Portal
        </span>
        <h1 className="text-3xl font-extrabold mt-3">Trang Quản Trị Hệ Thống E-Learning</h1>
        <p className="text-emerald-100 text-sm mt-1.5 leading-relaxed max-w-xl">
          Đồng bộ trực tiếp với MongoDB Atlas. Quản lý tài khoản, kiểm duyệt giảng viên, quản trị khóa học và Gamification.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Admin Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><Users className="w-6 h-6" /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Tổng Người Dùng</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{stats.totalUsers}</p>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-xl"><BookOpen className="w-6 h-6" /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Tổng Giảng Viên</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{stats.totalMentors}</p>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><ShieldAlert className="w-6 h-6" /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Mentor Chờ Duyệt</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{stats.pendingRequests}</p>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-xl"><Award className="w-6 h-6" /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Tổng Khóa Học</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{stats.totalCourses}</p>
          </div>
        </div>
      </div>

      {/* Main Tabs Layout */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden grid md:grid-cols-5 min-h-[500px]">
        
        {/* Left Side Tab Menu */}
        <div className="md:col-span-1 border-r border-slate-100 bg-slate-50/50 p-4 space-y-2">
          <button
            onClick={() => setActiveTab("users")}
            className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all ${
              activeTab === "users" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Quản lý Người dùng
          </button>
          
          <button
            onClick={() => setActiveTab("mentors")}
            className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-between ${
              activeTab === "mentors" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>Yêu cầu Mentor</span>
            {mentorRequests.length > 0 && (
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-black ${activeTab === "mentors" ? "bg-white text-emerald-600" : "bg-red-500 text-white"}`}>
                {mentorRequests.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("courses_review")}
            className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all ${
              activeTab === "courses_review" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Kiểm duyệt Khóa học
          </button>

          <button
            onClick={() => setActiveTab("gamification")}
            className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all ${
              activeTab === "gamification" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Quản lý Gamification
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all ${
              activeTab === "profile" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Hồ sơ & Bảo mật
          </button>
        </div>

        {/* Right Side Content Panel */}
        <div className="md:col-span-4 p-8">
          
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mr-2" />
              <span className="text-xs text-slate-500 font-bold">Đang đồng bộ dữ liệu MongoDB Atlas...</span>
            </div>
          )}

          {/* TAB 1: USER LIST MANAGEMENT */}
          {!loading && activeTab === "users" && (
            <div className="space-y-6">
              <h3 className="text-lg font-black text-slate-800">Danh Sách Thành Viên</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-4">Tên</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Vai Trò</th>
                      <th className="py-3 px-4">Trạng Thái</th>
                      <th className="py-3 px-4 text-center">Hành Động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition">
                        <td className="py-4 px-4 font-bold text-slate-800">{u.name}</td>
                        <td className="py-4 px-4 font-mono text-slate-550">{u.email}</td>
                        <td className="py-4 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                            u.role === "admin" ? "bg-indigo-100 text-indigo-700" : u.role === "mentor" ? "bg-teal-100 text-teal-700" : "bg-emerald-100 text-emerald-700"
                          }`}>
                            {u.role.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-black ${
                            u.status === "Active" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          {u.role !== "admin" && (
                            <button
                              onClick={() => handleToggleBlock(u.id)}
                              className={`py-1.5 px-3 rounded-lg text-[10px] font-bold transition-all border ${
                                u.status === "Active"
                                  ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white"
                                  : "border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white"
                              }`}
                            >
                              {u.status === "Active" ? "Block" : "Unblock"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: MENTOR REQUESTS */}
          {!loading && activeTab === "mentors" && (
            <div className="space-y-6">
              <h3 className="text-lg font-black text-slate-800">Yêu Cầu Xét Duyệt Mentor</h3>
              
              {mentorRequests.length === 0 ? (
                <div className="p-8 border border-dashed rounded-3xl text-center space-y-2">
                  <ShieldAlert className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-xs text-slate-500 font-semibold">Hiện tại không có đơn đăng ký giảng viên nào chờ duyệt.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {mentorRequests.map((req) => (
                    <div key={req._id} className="p-6 bg-slate-50 border rounded-2xl space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h4 className="font-extrabold text-slate-800 text-sm">{req.full_name || req.name}</h4>
                          <p className="text-xs text-slate-500">{req.email} • SĐT: {req.phone || "N/A"}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => handleApproveMentor(req._id)}
                            className="py-1.5 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-sm transition"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Phê duyệt
                          </button>
                          <button
                            onClick={() => handleRejectMentor(req._id)}
                            className="py-1.5 px-3.5 bg-red-50 hover:bg-red-600 border border-red-200 text-red-600 hover:text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Từ chối
                          </button>
                        </div>
                      </div>
                      <div className="p-3 bg-white border rounded-xl text-xs text-slate-600 leading-relaxed">
                        <strong className="text-slate-850 block mb-1">📝 Hồ sơ giới thiệu:</strong>
                        {req.bio || "Không có hồ sơ giới thiệu."}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: COURSE REVIEW WORKFLOW */}
          {!loading && activeTab === "courses_review" && (
            <div className="space-y-6">
              <h3 className="text-lg font-black text-slate-800">Kiểm Duyệt Khóa Học</h3>
              <p className="text-xs text-slate-500">Xem xét chất lượng khóa học do Mentor cập nhật trước khi hiển thị rộng rãi.</p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-4">Tên khóa học</th>
                      <th className="py-3 px-4">Học phí</th>
                      <th className="py-3 px-4">Cấp độ</th>
                      <th className="py-3 px-4">Trạng thái</th>
                      <th className="py-3 px-4 text-center">Kiểm duyệt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((c) => (
                      <tr key={c._id} className="border-b border-slate-100 hover:bg-slate-50/50 transition">
                        <td className="py-4 px-4 font-bold text-slate-850">{c.title}</td>
                        <td className="py-4 px-4 font-semibold text-slate-600">{c.price.toLocaleString("vi-VN")} đ</td>
                        <td className="py-4 px-4 font-bold text-slate-500 uppercase">{c.level}</td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-black ${
                            c.status === "published" ? "bg-emerald-100 text-emerald-800" : "bg-yellow-100 text-yellow-800"
                          }`}>
                            {c.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <button
                            onClick={() => handleToggleCourseReview(c._id)}
                            className={`py-1.5 px-3 rounded-lg text-[10px] font-bold transition border ${
                              c.status === "published"
                                ? "border-yellow-200 bg-yellow-50 text-yellow-700 hover:bg-yellow-600 hover:text-white"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                            }`}
                          >
                            {c.status === "published" ? "Thu hồi (Draft)" : "Phê duyệt (Publish)"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: GAMIFICATION DAILY TASKS */}
          {!loading && activeTab === "gamification" && (
            <div className="space-y-8">
              
              {/* Daily Task Creation Form */}
              <form onSubmit={handleAddDailyTask} className="bg-slate-50 border p-6 rounded-3xl space-y-4">
                <h4 className="font-extrabold text-slate-800 text-sm">Tạo Nhiệm Vụ Hàng Ngày Mới</h4>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Nội dung nhiệm vụ *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Đăng nhập học tiếng Anh liên tục..."
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      className="w-full p-2.5 border rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Xu thưởng *</label>
                    <input
                      type="number"
                      required
                      value={newTaskPoints}
                      onChange={(e) => setNewTaskPoints(e.target.value)}
                      className="w-full p-2.5 border rounded-xl text-xs font-bold text-slate-800"
                    />
                  </div>
                </div>
                <button type="submit" className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow flex items-center gap-1.5 transition">
                  <Plus className="w-4 h-4" /> Thêm vào MongoDB
                </button>
              </form>

              {/* Tasks List */}
              <div className="space-y-4">
                <h4 className="font-extrabold text-slate-800 text-sm">Nhiệm Vụ Đang Kích Hoạt</h4>
                <div className="space-y-2">
                  {dailyTasks.map((task) => (
                    <div key={task._id} className="p-4 bg-white border rounded-2xl flex items-center justify-between text-xs hover:border-slate-300 transition shadow-sm">
                      <div>
                        <p className="font-bold text-slate-800">{task.title}</p>
                        <span className="text-[10px] text-emerald-600 font-extrabold">Thưởng: +{task.points} xu</span>
                      </div>
                      <button
                        onClick={() => handleDeleteDailyTask(task._id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition border border-transparent hover:border-red-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: PROFILE & SECURITY */}
          {!loading && activeTab === "profile" && (
            <div className="grid md:grid-cols-2 gap-8">
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5"><User className="w-4 h-4 text-emerald-600" /> Hồ sơ Admin</h3>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Email</label>
                  <input type="email" disabled value="admin@englishschool.com" className="w-full p-2.5 border rounded-xl bg-slate-100 text-slate-500 cursor-not-allowed text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Họ tên *</label>
                  <input type="text" required value={adminName} onChange={(e) => setAdminName(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Số điện thoại</label>
                  <input type="text" value={adminPhone} onChange={(e) => setAdminPhone(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Mô tả giới thiệu (Bio)</label>
                  <textarea value={adminBio} onChange={(e) => setAdminBio(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs h-20 resize-none" />
                </div>
                <button type="submit" className="py-2.5 px-4 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow transition">Lưu thay đổi</button>
              </form>

              <form onSubmit={handleChangePassword} className="space-y-4">
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5"><Key className="w-4 h-4 text-emerald-600" /> Đổi mật khẩu</h3>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Mật khẩu cũ *</label>
                  <input type="password" required value={passOld} onChange={(e) => setPassOld(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Mật khẩu mới *</label>
                  <input type="password" required value={passNew} onChange={(e) => setPassNew(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Xác nhận mật khẩu mới *</label>
                  <input type="password" required value={passConfirm} onChange={(e) => setPassConfirm(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                </div>
                <button type="submit" className="py-2.5 px-4 bg-slate-900 text-white font-bold text-xs rounded-xl shadow transition">Cập nhật bảo mật</button>
              </form>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
