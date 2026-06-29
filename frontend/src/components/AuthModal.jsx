import React, { useState } from "react";
import { login, register, forgotPassword, resetPassword } from "../services/api";
import { X, Mail, Lock, User, Phone, ArrowLeft, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";

export default function AuthModal({ onClose, onAuthSuccess, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode); // "login" | "register" | "forgot" | "reset"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [showPass, setShowPass] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setLoading(true);
    setError("");
    try {
      const res = await login(email, password);
      if (res.success) {
        onAuthSuccess(res.data.user, res.data.token);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Email hoặc mật khẩu không chính xác.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password || !name.trim() || !phone.trim()) {
      setError("Vui lòng điền đầy đủ các thông tin bắt buộc.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await register(email, password, name, phone);
      if (res.success) {
        onAuthSuccess(res.data.user, res.data.token);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Không thể tạo tài khoản. Email có thể đã tồn tại.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await forgotPassword(email);
      if (res.success) {
        setMessage(res.message);
        setMode("reset");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Không thể gửi OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!email.trim() || !otp || !password) return;

    setLoading(true);
    setError("");
    try {
      const res = await resetPassword(email, otp, password);
      if (res.success) {
        alert("Khôi phục mật khẩu thành công! Hãy đăng nhập lại.");
        setMode("login");
        setPassword("");
        setOtp("");
      }
    } catch (err) {
      setError(err.response?.data?.message || "OTP không chính xác hoặc hết hạn.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialMockLogin = (provider) => {
    alert(`[MOCK SOCIAL LOGIN] Tiếp tục đăng nhập bằng tài khoản ${provider}. Mặc định đăng nhập với quyền Student.`);
    onAuthSuccess({
      id: "usr-social",
      email: `${provider.toLowerCase()}user@elearning.com`,
      name: `Tài khoản ${provider}`,
      role: "student"
    }, `mock-social-jwt-${Date.now()}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 relative overflow-hidden flex flex-col p-8 transition-all animate-fadeIn">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Global Error Banner */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-505 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Global Info/Message Banner */}
        {message && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            <span>{message}</span>
          </div>
        )}

        {/* VIEW 1: DEDICATED LOGIN MODE */}
        {mode === "login" && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-slate-800">Đăng Nhập Tài Khoản</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Chào mừng quay trở lại! Điền thông tin để bắt đầu học tập.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email đăng nhập *</label>
                <input
                  type="email"
                  required
                  placeholder="name@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full py-2.5 px-3.5 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">Mật khẩu *</label>
                  <button
                    type="button"
                    onClick={() => setMode("forgot")}
                    className="text-xs text-emerald-600 hover:underline font-semibold"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    placeholder="Nhập mật khẩu của bạn"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full py-2.5 pl-3.5 pr-10 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-sm shadow transition flex items-center justify-center gap-1.5"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Đăng nhập"}
              </button>
            </form>

            <div className="relative text-center">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
              <span className="relative bg-white px-3 text-xs text-slate-400 font-semibold uppercase">hoặc</span>
            </div>

            {/* Social Logins */}
            <div className="space-y-2">
              <button
                onClick={() => handleSocialMockLogin("Google")}
                className="w-full py-2.5 border border-slate-300 rounded-lg text-sm text-slate-700 font-semibold hover:bg-slate-50 transition flex items-center justify-center gap-2"
              >
                <img src="https://img.icons8.com/color/16/google-logo.png" alt="Google logo" />
                Tiếp tục với Google
              </button>
              <button
                onClick={() => handleSocialMockLogin("Facebook")}
                className="w-full py-2.5 border border-slate-300 rounded-lg text-sm text-slate-700 font-semibold hover:bg-slate-50 transition flex items-center justify-center gap-2"
              >
                <img src="https://img.icons8.com/color/16/facebook-new.png" alt="Facebook logo" />
                Tiếp tục với Facebook
              </button>
            </div>

            <div className="text-center pt-2 space-y-1">
              <p className="text-xs text-slate-500">
                Chưa có tài khoản?{" "}
                <button onClick={() => setMode("register")} className="text-emerald-600 hover:underline font-bold">
                  Đăng ký ngay
                </button>
              </p>
            </div>
          </div>
        )}

        {/* VIEW 2: DEDICATED REGISTER MODE */}
        {mode === "register" && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-slate-800">Đăng Ký Tài Khoản Học Viên</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tạo tài khoản miễn phí để nhận đề thi & lưu lộ trình ôn luyện.
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Họ và tên *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full py-2 px-3.5 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email học tập *</label>
                <input
                  type="email"
                  required
                  placeholder="name@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full py-2 px-3.5 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Số điện thoại *</label>
                <input
                  type="tel"
                  required
                  placeholder="Ví dụ: 0987654321"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full py-2 px-3.5 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mật khẩu mới *</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    placeholder="Tối thiểu 6 ký tự"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full py-2 px-3.5 pr-10 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-2 pt-1 text-[11px] text-slate-500">
                <input type="checkbox" required defaultChecked className="mt-0.5" />
                <span>Tôi đồng ý nhận email thông báo tự động và chấp nhận điều khoản học tập.</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-sm shadow transition flex items-center justify-center"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Đăng ký tài khoản"}
              </button>
            </form>

            <div className="text-center pt-2 space-y-1">
              <p className="text-xs text-slate-500">
                Đã có tài khoản?{" "}
                <button onClick={() => setMode("login")} className="text-emerald-600 hover:underline font-bold">
                  Đăng nhập
                </button>
              </p>
            </div>
          </div>
        )}

        {/* VIEW 3: FORGOT PASSWORD */}
        {mode === "forgot" && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMode("login")}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 transition"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h3 className="text-lg font-bold text-slate-800">Quên mật khẩu?</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Nhập email tài khoản của bạn. Chúng tôi sẽ gửi mã OTP giả lập gồm 6 chữ số để giúp bạn đặt lại mật khẩu mới.
            </p>

            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email tài khoản *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full py-2.5 px-3.5 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-sm shadow transition flex items-center justify-center"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Gửi mã OTP khôi phục"}
              </button>
            </form>
          </div>
        )}

        {/* VIEW 4: VERIFY OTP AND RESET */}
        {mode === "reset" && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMode("forgot")}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 transition"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h3 className="text-lg font-bold text-slate-800">Đặt lại mật khẩu mới</h3>
            </div>

            <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-3.5 text-xs">
              <strong className="block mb-0.5">💡 Lưu ý kiểm tra:</strong>
              Mã OTP giả lập đã được tạo: <strong className="text-sm">123456</strong>.
            </div>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mã OTP (6 số) *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Nhập 123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full py-2 px-3.5 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm text-center font-mono font-bold tracking-widest text-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mật khẩu mới *</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    placeholder="Nhập mật khẩu mới"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full py-2 px-3.5 pr-10 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-sm shadow transition flex items-center justify-center"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Xác nhận đổi mật khẩu"}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
