import Course from "../models/Course.js";

class CourseController {
  /**
   * POST /api/v1/courses
   */
  async createCourse(req, res) {
    try {
      const { title, price, level, short_description, category_ids, mentor_id } = req.body;
      if (!title || !level) {
        return res.status(400).json({ success: false, message: "Tiêu đề và cấp độ là bắt buộc." });
      }

      const customId = `course_custom_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      const newCourse = await Course.create({
        _id: customId,
        title,
        price: Number(price) || 0,
        level,
        short_description: short_description || "",
        category_ids: category_ids || [],
        mentor_id: mentor_id || "mentor_000000000000000000000002",
        status: "draft" // default draft
      });

      return res.status(201).json({ success: true, data: newCourse });
    } catch (error) {
      console.error("Error in createCourse:", error);
      return res.status(500).json({ success: false, message: "Lỗi tạo khóa học." });
    }
  }

  /**
   * PUT /api/v1/courses/:id
   */
  async updateCourse(req, res) {
    try {
      const { title, price, level, short_description } = req.body;
      const course = await Course.findById(req.params.id);
      if (!course) {
        return res.status(404).json({ success: false, message: "Không tìm thấy khóa học." });
      }

      if (title !== undefined) course.title = title;
      if (price !== undefined) course.price = Number(price) || 0;
      if (level !== undefined) course.level = level;
      if (short_description !== undefined) course.short_description = short_description;

      await course.save();
      return res.status(200).json({ success: true, data: course });
    } catch (error) {
      console.error("Error in updateCourse:", error);
      return res.status(500).json({ success: false, message: "Lỗi cập nhật khóa học." });
    }
  }

  /**
   * DELETE /api/v1/courses/:id
   */
  async deleteCourse(req, res) {
    try {
      const course = await Course.findByIdAndDelete(req.params.id);
      if (!course) {
        return res.status(404).json({ success: false, message: "Không tìm thấy khóa học." });
      }
      return res.status(200).json({ success: true, message: "Xóa khóa học thành công." });
    } catch (error) {
      console.error("Error in deleteCourse:", error);
      return res.status(500).json({ success: false, message: "Lỗi xóa khóa học." });
    }
  }

  /**
   * PUT /api/v1/courses/:id/status
   */
  async toggleStatus(req, res) {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) {
        return res.status(404).json({ success: false, message: "Không tìm thấy khóa học." });
      }

      const newStatus = course.status === "published" ? "draft" : "published";
      course.status = newStatus;
      await course.save();

      return res.status(200).json({ success: true, data: course });
    } catch (error) {
      console.error("Error in toggleStatus:", error);
      return res.status(500).json({ success: false, message: "Lỗi chuyển đổi trạng thái khóa học." });
    }
  }
}

export default new CourseController();
