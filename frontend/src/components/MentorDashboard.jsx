import React, { useState, useEffect } from "react";
import {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  toggleCourseStatus
} from "../services/api";
import { BookOpen, Star, DollarSign, Plus, Edit3, Trash2, Shield, Loader2, Award, User, Key, Check } from "lucide-react";

export default function MentorDashboard() {
  const [activeTab, setActiveTab] = useState("courses");
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);

  // Form states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Inputs
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState(0);
  const [level, setLevel] = useState("beginner");
  const [desc, setDesc] = useState("");

  // Profile forms
  const [mentorName, setMentorName] = useState("Ms. Jane Smith");
  const [mentorPhone, setMentorPhone] = useState("0987123456");
  const [mentorBio, setMentorBio] = useState("Giảng viên tiếng Anh hơn 5 năm kinh nghiệm giảng dạy tại trung tâm.");
  const [passOld, setPassOld] = useState("");
  const [passNew, setPassNew] = useState("");
  const [passConfirm, setPassConfirm] = useState("");

  // Load Mentor courses (mock mentor id: mentor_000000000000000000000002)
  const mentorId = "mentor_000000000000000000000002";

  const loadCourses = async () => {
    setLoading(true);
    try {
      const res = await getCourses();
      if (res.success) {
        // Filter courses belonging to this mentor
        const filtered = res.data.filter(c => c.mentor_id === mentorId);
        setCourses(filtered);
      }
    } catch (err) {
      console.error("Error loading courses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const res = await createCourse({
        title,
        price,
        level,
        short_description: desc,
        mentor_id: mentorId,
        category_ids: ["cat_kids_00000000000000000001"] // default category
      });
      if (res.success) {
        alert("Khởi tạo khóa học nháp thành công trong MongoDB!");
        setShowCreateModal(false);
        resetForm();
        loadCourses();
      }
    } catch (err) {
      alert("Lỗi khi tạo khóa học.");
    }
  };

  const handleEditClick = (course) => {
    setSelectedCourse(course);
    setTitle(course.title);
    setPrice(course.price);
    setLevel(course.level || "beginner");
    setDesc(course.short_description || "");
    setShowEditModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedCourse) return;

    try {
      const res = await updateCourse(selectedCourse._id, {
        title,
        price,
        level,
        short_description: desc
      });
      if (res.success) {
        alert("Cập nhật chi tiết khóa học thành công!");
        setShowEditModal(false);
        resetForm();
        loadCourses();
      }
    } catch (err) {
      alert("Lỗi khi cập nhật thông tin khóa học.");
    }
  };

  const handleDelete = async (courseId) => {
    const confirm = window.confirm("Bạn có chắc chắn muốn xóa khóa học này khỏi MongoDB?");
    if (!confirm) return;

    try {
      const res = await deleteCourse(courseId);
      if (res.success) {
        alert("Đã xóa khóa học thành công!");
        loadCourses();
      }
    } catch (err) {
      alert("Lỗi khi xóa khóa học.");
    }
  };

  const handleToggleStatus = async (courseId) => {
    try {
      const res = await toggleCourseStatus(courseId);
      if (res.success) {
        alert("Đã chuyển đổi trạng thái hiển thị của khóa học!");
        loadCourses();
      }
    } catch (err) {
      alert("Lỗi khi thay đổi trạng thái khóa học.");
    }
  };

  const resetForm = () => {
    setTitle("");
    setPrice(0);
    setLevel("beginner");
    setDesc("");
    setSelectedCourse(null);
  };

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    alert("Cập nhật hồ sơ giảng viên thành công!");
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (passNew !== passConfirm) {
      alert("Xác nhận mật khẩu mới không chính xác!");
      return;
    }
    alert("Đổi mật khẩu Mentor thành công!");
    setPassOld("");
    setPassNew("");
    setPassConfirm("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-700 to-slate-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl" />
        <span className="px-3 py-1 bg-emerald-500 text-white rounded-full text-xs font-bold uppercase tracking-wider">
          Giảng Viên
        </span>
        <h1 className="text-3xl font-extrabold mt-3">Không Gian Sáng Tạo Khóa Học</h1>
        <p className="text-emerald-100 text-sm mt-1.5 leading-relaxed max-w-xl">
          Đồng bộ MongoDB Atlas. Tải lên bài giảng video, chỉnh sửa giáo trình, theo dõi số lượng học sinh đăng ký học tập.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><BookOpen className="w-6 h-6" /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Khóa Học Đang Dạy</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{courses.length}</p>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-550 rounded-xl"><Star className="w-6 h-6 fill-amber-400 text-amber-400" /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Đánh Giá TB</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">4.8 ⭐</p>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-xl"><DollarSign className="w-6 h-6" /></div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Doanh thu tạm tính</p>
            <p className="text-xl font-black text-slate-800 mt-0.5">15.8M đ</p>
          </div>
        </div>
      </div>

      {/* Sidebar layouts */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden grid md:grid-cols-5 min-h-[500px]">
        
        {/* Left Sidebar tabs */}
        <div className="md:col-span-1 border-r border-slate-100 bg-slate-50/50 p-4 space-y-2">
          <button
            onClick={() => setActiveTab("courses")}
            className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all ${
              activeTab === "courses" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Quản lý Khóa học
          </button>
          
          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full text-left py-3 px-4 rounded-xl font-bold text-xs transition-all ${
              activeTab === "profile" ? "bg-emerald-600 text-white shadow-md shadow-emerald-200" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Hồ sơ & Đổi mật khẩu
          </button>
        </div>

        {/* Right workspace */}
        <div className="md:col-span-4 p-8">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mr-2" />
              <span className="text-xs text-slate-500 font-bold">Đang tải danh sách khóa học...</span>
            </div>
          )}

          {/* TAB 1: LISTING & CRUD */}
          {!loading && activeTab === "courses" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-800">Danh Sách Khóa Học Của Tôi</h3>
                <button
                  onClick={() => { resetForm(); setShowCreateModal(true); }}
                  className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow flex items-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4" /> Tạo khóa học mới
                </button>
              </div>

              {courses.length === 0 ? (
                <div className="p-8 border border-dashed rounded-3xl text-center text-slate-400">
                  Chưa có khóa học nào được tạo. Nhấp "Tạo khóa học mới" để bắt đầu soạn thảo.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                        <th className="py-3 px-4">Tên khóa học</th>
                        <th className="py-3 px-4">Cấp độ</th>
                        <th className="py-3 px-4">Học phí</th>
                        <th className="py-3 px-4">Trạng thái</th>
                        <th className="py-3 px-4 text-center">Hành động</th>
                      </tr>
                    </thead>
                    <tbody>
                      {courses.map((c) => (
                        <tr key={c._id} className="border-b border-slate-100 hover:bg-slate-50/50 transition">
                          <td className="py-4 px-4 font-bold text-slate-800">{c.title}</td>
                          <td className="py-4 px-4 font-bold uppercase text-slate-500">{c.level}</td>
                          <td className="py-4 px-4 font-semibold text-slate-700">{c.price.toLocaleString("vi-VN")} đ</td>
                          <td className="py-4 px-4">
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-black ${
                              c.status === "published" ? "bg-emerald-100 text-emerald-800" : "bg-yellow-100 text-yellow-800"
                            }`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex gap-2 justify-center">
                              <button onClick={() => handleToggleStatus(c._id)} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg" title="Đổi trạng thái"><Check className="w-4 h-4" /></button>
                              <button onClick={() => handleEditClick(c)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg" title="Sửa"><Edit3 className="w-4 h-4" /></button>
                              <button onClick={() => handleDelete(c._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg" title="Xóa"><Trash2 className="w-4 h-4" /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PROFILE & SECURITY */}
          {!loading && activeTab === "profile" && (
            <div className="grid md:grid-cols-2 gap-8">
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5"><User className="w-4 h-4 text-emerald-600" /> Hồ sơ Mentor</h3>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Email</label>
                  <input type="email" disabled value="teacher@englishschool.com" className="w-full p-2.5 border rounded-xl bg-slate-100 text-slate-500 cursor-not-allowed text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Họ tên *</label>
                  <input type="text" required value={mentorName} onChange={(e) => setMentorName(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Số điện thoại</label>
                  <input type="text" value={mentorPhone} onChange={(e) => setProfilePhone(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Mô tả giới thiệu (Bio)</label>
                  <textarea value={mentorBio} onChange={(e) => setMentorBio(e.target.value)} className="w-full p-2.5 border rounded-xl text-xs h-20 resize-none" />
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

      {/* CREATE COURSE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 p-8 space-y-6 relative animate-fadeIn">
            <h3 className="text-lg font-black text-slate-800">Tạo Khóa Học Mới (Draft)</h3>
            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Tiêu đề khóa học *</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2.5 border rounded-xl" placeholder="Ví dụ: Smart Start: Grade 3" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Học phí (đ) *</label>
                  <input type="number" required value={price} onChange={(e) => setPrice(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold" />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Cấp độ học *</label>
                  <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-400 font-bold mb-1">Mô tả ngắn</label>
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full p-2.5 border rounded-xl h-20 resize-none" />
              </div>
              <div className="flex gap-2 pt-4">
                <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white rounded-2xl font-bold shadow-md transition">Tạo bản nháp</button>
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-3 border rounded-2xl text-slate-500 font-bold hover:bg-slate-50">Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT COURSE MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 p-8 space-y-6 relative animate-fadeIn">
            <h3 className="text-lg font-black text-slate-800">Chỉnh Sửa Chi Tiết Khóa Học</h3>
            <form onSubmit={handleUpdate} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Tiêu đề khóa học *</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2.5 border rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Học phí (đ) *</label>
                  <input type="number" required value={price} onChange={(e) => setPrice(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold" />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Cấp độ học *</label>
                  <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-400 font-bold mb-1">Mô tả ngắn</label>
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full p-2.5 border rounded-xl h-20 resize-none" />
              </div>
              <div className="flex gap-2 pt-4">
                <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white rounded-2xl font-bold shadow-md transition">Lưu cập nhật</button>
                <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-3 border rounded-2xl text-slate-500 font-bold hover:bg-slate-50">Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
