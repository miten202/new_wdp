import User from "../models/User.js";
import DailyTask from "../models/DailyTask.js";
import Course from "../models/Course.js";

class AdminController {
  /**
   * GET /api/v1/admin/users
   */
  async listUsers(req, res) {
    try {
      const users = await User.find({});
      const formatted = users.map(u => ({
        id: u._id,
        name: u.full_name || u.name || "Người dùng",
        email: u.email,
        role: u.roles.some(r => r.includes("admin"))
          ? "admin"
          : u.roles.some(r => r.includes("mentor"))
          ? "mentor"
          : "student",
        status: u.status === "Blocked" ? "Blocked" : "Active"
      }));

      return res.status(200).json({ success: true, data: formatted });
    } catch (error) {
      console.error("Error in listUsers:", error);
      return res.status(500).json({ success: false, message: "Lỗi danh sách người dùng." });
    }
  }

  /**
   * PUT /api/v1/admin/users/:id/status
   */
  async toggleUserBlock(req, res) {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).json({ success: false, message: "Không tìm thấy người dùng." });
      }

      // Check if it's admin (prevent self-blocking)
      if (user.roles.some(r => r.includes("admin"))) {
        return res.status(400).json({ success: false, message: "Không thể khóa tài khoản admin tối cao." });
      }

      user.status = user.status === "Blocked" ? "Active" : "Blocked";
      await user.save();

      return res.status(200).json({ success: true, data: user });
    } catch (error) {
      console.error("Error in toggleUserBlock:", error);
      return res.status(500).json({ success: false, message: "Lỗi cập nhật trạng thái người dùng." });
    }
  }

  /**
   * GET /api/v1/admin/mentor-requests
   */
  async listMentorRequests(req, res) {
    try {
      // Find users that have a pending mentor application
      // E.g. we look up users whose roles include "role_mentor_pending" or status is "pending_approval"
      let pendingMentors = await User.find({
        $or: [
          { status: "pending_approval" },
          { roles: "role_mentor_pending" }
        ]
      });

      // If empty, return a couple of seed documents so it's testable
      if (pendingMentors.length === 0) {
        pendingMentors = [
          {
            _id: "pending_mentor_seed_1",
            full_name: "Phạm Minh C (Giảng viên IELTS)",
            email: "c@email.com",
            phone: "0912345678",
            bio: "Giảng viên tiếng Anh với 5 năm kinh nghiệm dạy IELTS tại trung tâm.",
            status: "pending_approval"
          },
          {
            _id: "pending_mentor_seed_2",
            full_name: "Lê Văn D (Giảng viên Giao tiếp)",
            email: "d@email.com",
            phone: "0987654321",
            bio: "Cử nhân Sư phạm Anh ngữ Đại học Quốc Gia, chuyên giao tiếp.",
            status: "pending_approval"
          }
        ];
      }

      return res.status(200).json({ success: true, data: pendingMentors });
    } catch (error) {
      console.error("Error in listMentorRequests:", error);
      return res.status(500).json({ success: false, message: "Lỗi tải yêu cầu duyệt Mentor." });
    }
  }

  /**
   * PUT /api/v1/admin/mentor-requests/:id/approve
   */
  async approveMentor(req, res) {
    try {
      const { id } = req.params;
      
      // If it's a seed request, we create a user document
      if (id.startsWith("pending_mentor_seed")) {
        const seedEmail = id === "pending_mentor_seed_1" ? "c@email.com" : "d@email.com";
        const seedName = id === "pending_mentor_seed_1" ? "Phạm Minh C" : "Lê Văn D";
        
        await User.create({
          _id: `mentor_custom_${Date.now()}`,
          email: seedEmail,
          full_name: seedName,
          password_hash: "$2b$10$hashedpassword1234567890", // password123 mock
          roles: ["role_mentor_000000000000000000"],
          status: "active",
          phone: "0912000000"
        });
        
        return res.status(200).json({ success: true, message: "Phê duyệt giảng viên thành công." });
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ success: false, message: "Không tìm thấy hồ sơ giảng viên." });
      }

      user.roles = ["role_mentor_000000000000000000"];
      user.status = "active";
      await user.save();

      return res.status(200).json({ success: true, message: "Phê duyệt giảng viên thành công." });
    } catch (error) {
      console.error("Error in approveMentor:", error);
      return res.status(500).json({ success: false, message: "Lỗi phê duyệt giảng viên." });
    }
  }

  /**
   * PUT /api/v1/admin/mentor-requests/:id/reject
   */
  async rejectMentor(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      if (id.startsWith("pending_mentor_seed")) {
        return res.status(200).json({ success: true, message: `Đã từ chối giảng viên với lý do: ${reason}` });
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ success: false, message: "Không tìm thấy hồ sơ giảng viên." });
      }

      user.status = "rejected";
      await user.save();

      return res.status(200).json({ success: true, message: `Đã từ chối giảng viên với lý do: ${reason}` });
    } catch (error) {
      console.error("Error in rejectMentor:", error);
      return res.status(500).json({ success: false, message: "Lỗi từ chối giảng viên." });
    }
  }

  /**
   * GET /api/v1/admin/daily-tasks
   */
  async listDailyTasks(req, res) {
    try {
      let tasks = await DailyTask.find({});
      
      // Seed if empty
      if (tasks.length === 0) {
        tasks = [
          await DailyTask.create({ _id: "task-1", title: "Làm bài test năng lực đầu vào", points: 20 }),
          await DailyTask.create({ _id: "task-2", title: "Xem video học liệu tối thiểu 10 phút", points: 15 }),
          await DailyTask.create({ _id: "task-3", title: "Đặt 1 câu hỏi trong diễn đàn thảo luận", points: 15 })
        ];
      }

      return res.status(200).json({ success: true, data: tasks });
    } catch (error) {
      console.error("Error in listDailyTasks:", error);
      return res.status(500).json({ success: false, message: "Lỗi danh sách nhiệm vụ." });
    }
  }

  /**
   * POST /api/v1/admin/daily-tasks
   */
  async createDailyTask(req, res) {
    try {
      const { title, points } = req.body;
      if (!title || !points) {
        return res.status(400).json({ success: false, message: "Tiêu đề và điểm thưởng là bắt buộc." });
      }

      const customId = `task_${Date.now()}`;
      const newTask = await DailyTask.create({
        _id: customId,
        title,
        points: Number(points) || 20
      });

      return res.status(201).json({ success: true, data: newTask });
    } catch (error) {
      console.error("Error in createDailyTask:", error);
      return res.status(500).json({ success: false, message: "Lỗi tạo nhiệm vụ." });
    }
  }

  /**
   * DELETE /api/v1/admin/daily-tasks/:id
   */
  async deleteDailyTask(req, res) {
    try {
      const task = await DailyTask.findByIdAndDelete(req.params.id);
      if (!task) {
        return res.status(404).json({ success: false, message: "Không tìm thấy nhiệm vụ." });
      }
      return res.status(200).json({ success: true, message: "Xóa nhiệm vụ thành công." });
    } catch (error) {
      console.error("Error in deleteDailyTask:", error);
      return res.status(500).json({ success: false, message: "Lỗi xóa nhiệm vụ." });
    }
  }
}

export default new AdminController();
