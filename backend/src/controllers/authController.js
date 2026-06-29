import authService from "../services/authService.js";
import User from "../models/User.js";

class AuthController {
  /**
   * POST /api/v1/auth/check-email
   */
  async checkEmail(req, res) {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ success: false, message: "Email là bắt buộc." });
      }

      const exists = await authService.checkEmail(email);
      return res.status(200).json({
        success: true,
        data: { exists }
      });
    } catch (error) {
      console.error("Error in checkEmail:", error);
      return res.status(500).json({ success: false, message: "Lỗi hệ thống." });
    }
  }

  /**
   * POST /api/v1/auth/login
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, message: "Email và mật khẩu là bắt buộc." });
      }

      const result = await authService.login(email, password);
      if (!result) {
        return res.status(401).json({
          success: false,
          message: "Email hoặc mật khẩu không chính xác."
        });
      }

      return res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error("Error in login:", error);
      return res.status(500).json({ success: false, message: "Lỗi hệ thống đăng nhập." });
    }
  }

  /**
   * POST /api/v1/auth/register
   */
  async register(req, res) {
    try {
      const { email, password, name, phone } = req.body;
      if (!email || !password || !name || !phone) {
        return res.status(400).json({ success: false, message: "Vui lòng nhập đầy đủ thông tin đăng ký." });
      }

      const result = await authService.register({ email, password, name, phone });
      return res.status(201).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error("Error in register:", error);
      return res.status(400).json({
        success: false,
        message: error.message || "Không thể tạo tài khoản mới."
      });
    }
  }

  /**
   * POST /api/v1/auth/forgot-password
   */
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ success: false, message: "Email là bắt buộc." });
      }

      const result = await authService.generateOTP(email);
      if (!result.success) {
        return res.status(400).json({ success: false, message: result.message });
      }

      return res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error in forgotPassword:", error);
      return res.status(500).json({ success: false, message: "Lỗi khôi phục mật khẩu." });
    }
  }

  /**
   * POST /api/v1/auth/reset-password
   */
  async resetPassword(req, res) {
    try {
      const { email, otp, newPassword } = req.body;
      if (!email || !otp || !newPassword) {
        return res.status(400).json({ success: false, message: "Vui lòng nhập đầy đủ OTP và mật khẩu mới." });
      }

      const result = await authService.resetPassword(email, otp, newPassword);
      if (!result.success) {
        return res.status(400).json({ success: false, message: result.message });
      }

      return res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error in resetPassword:", error);
      return res.status(500).json({ success: false, message: "Lỗi hệ thống khi đặt lại mật khẩu." });
    }
  }

  /**
   * POST /api/v1/auth/apply-mentor
   */
  async applyMentor(req, res) {
    try {
      const { email, bio, expertise, cv_attachment_url, portfolio_url, bank_name, account_number, account_holder } = req.body;
      if (!email) {
        return res.status(400).json({ success: false, message: "Email là bắt buộc." });
      }

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ success: false, message: "Không tìm thấy người dùng." });
      }

      user.mentor_application = {
        applied_at: new Date().toISOString(),
        status: "pending",
        bio: bio || "",
        expertise: Array.isArray(expertise) ? expertise : (expertise ? expertise.split(",").map(e => e.trim()) : []),
        cv_attachment_url: cv_attachment_url || "",
        portfolio_url: portfolio_url || "",
        rejection_reason: null
      };

      user.bank_account = {
        bank_name: bank_name || "",
        account_number: account_number || "",
        account_holder: account_holder || ""
      };

      await user.save();

      return res.status(200).json({
        success: true,
        message: "Nộp hồ sơ đăng ký làm Mentor thành công! Vui lòng chờ Admin duyệt.",
        data: user
      });
    } catch (error) {
      console.error("Error in applyMentor:", error);
      return res.status(500).json({ success: false, message: "Lỗi hệ thống khi nộp đơn Mentor." });
    }
  }
}

export default new AuthController();
