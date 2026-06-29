import User from "../models/User.js";

// Local storage for OTP tokens
const otpMap = new Map(); // email -> { otp, expires }

class AuthService {
  /**
   * Check if email is already registered
   */
  async checkEmail(email) {
    const user = await User.findOne({ email: email.toLowerCase() });
    return !!user;
  }

  /**
   * Log in user
   */
  async login(email, password) {
    // Search user in MongoDB Atlas database
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return null;

    // Password verification logic
    // We allow "password123" for all initial mock database accounts,
    // or direct matching if they set a plain password.
    const isMockHashMatch = 
      (password === "password123") && 
      (user.password || user.password_hash || "").includes("hashedpassword");

    const isDirectMatch = user.password === password;

    if (!isMockHashMatch && !isDirectMatch) {
      return null;
    }

    // Translate the database 'roles' array to string role for the frontend
    let mappedRole = "student"; // fallback
    const rolesArray = user.roles || [];
    
    if (rolesArray.some(r => r.includes("admin"))) {
      mappedRole = "admin";
    } else if (rolesArray.some(r => r.includes("mentor"))) {
      mappedRole = "mentor";
    } else if (rolesArray.some(r => r.includes("student"))) {
      mappedRole = "student";
    } else if (user.role) {
      // fallback to plain role field
      mappedRole = user.role;
    }

    // Generate mock token
    const token = `mock-jwt-token-for-${user._id}-${Date.now()}`;

    // Return frontend compatible payload
    return {
      user: {
        id: user._id,
        email: user.email,
        name: user.full_name || user.name || "Người dùng",
        role: mappedRole,
        phone: user.phone || ""
      },
      token
    };
  }

  /**
   * Register a new student
   */
  async register({ email, password, name, phone }) {
    const exists = await this.checkEmail(email);
    if (exists) {
      throw new Error("Email đã tồn tại trên hệ thống.");
    }

    // Save student to MongoDB Atlas
    const newUser = await User.create({
      name,
      full_name: name,
      email: email.toLowerCase(),
      password, // Save plain password for simplicity in testing
      phone,
      role: "student",
      roles: ["role_student_000000000000000000"],
      status: "Active"
    });

    const token = `mock-jwt-token-for-${newUser._id}-${Date.now()}`;

    return {
      user: {
        id: newUser._id,
        email: newUser.email,
        name: newUser.name,
        role: "student",
        phone: newUser.phone
      },
      token
    };
  }

  /**
   * Generate forgot password mock OTP
   */
  async generateOTP(email) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return { success: false, message: "Email không tồn tại trên hệ thống." };
    }

    // Static mock OTP for ease of testing: 123456
    const otp = "123456";
    const expires = Date.now() + 15 * 60 * 1000; // 15 mins expiry

    otpMap.set(email.toLowerCase(), { otp, expires });

    console.log(`========================================`);
    console.log(`[MOCK EMAIL SERVICE] OTP for ${email}: ${otp}`);
    console.log(`========================================`);

    return {
      success: true,
      message: `Mã OTP khôi phục đã được gửi (Mã OTP giả lập là: ${otp})`
    };
  }

  /**
   * Verify OTP and reset password
   */
  async resetPassword(email, otp, newPassword) {
    const entry = otpMap.get(email.toLowerCase());
    if (!entry) {
      return { success: false, message: "Yêu cầu khôi phục không hợp lệ hoặc đã hết hạn." };
    }

    if (Date.now() > entry.expires) {
      otpMap.delete(email.toLowerCase());
      return { success: false, message: "Mã OTP đã hết hạn (giới hạn 15 phút)." };
    }

    if (entry.otp !== otp) {
      return { success: false, message: "Mã OTP không chính xác." };
    }

    // Reset password on database
    const user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      user.password = newPassword;
      // also clear hashedpassword so isDirectMatch can trigger
      if (user.password_hash) {
        user.password_hash = ""; 
      }
      await user.save();
      
      otpMap.delete(email.toLowerCase());
      return { success: true, message: "Đổi mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới." };
    }

    return { success: false, message: "Người dùng không tồn tại." };
  }
}

export default new AuthService();
