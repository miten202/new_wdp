import entryTestService from "../services/entryTestService.js";
import Course from "../models/Course.js";

class EntryTestController {
  /**
   * GET /api/v1/entry-tests/:category_id
   */
  getTest(req, res) {
    try {
      const { category_id } = req.params;
      const test = entryTestService.getTestByCategoryId(category_id);

      if (!test) {
        return res.status(404).json({
          success: false,
          message: `Không tìm thấy bài đánh giá đầu vào cho danh mục: ${category_id}`
        });
      }

      return res.status(200).json({
        success: true,
        data: test
      });
    } catch (error) {
      console.error("Lỗi trong EntryTestController.getTest:", error);
      return res.status(500).json({
        success: false,
        message: "Lỗi máy chủ nội bộ khi lấy bài thi đầu vào."
      });
    }
  }

  /**
   * POST /api/v1/entry-tests/submit
   */
  async submitTest(req, res) {
    try {
      const { categoryId, answers } = req.body;

      if (!categoryId) {
        return res.status(400).json({
          success: false,
          message: "Tham số categoryId là bắt buộc."
        });
      }

      // Fetch actual courses from MongoDB Atlas to recommend
      const dbCourses = await Course.find({});

      const result = entryTestService.submitTest(categoryId, answers, dbCourses);

      if (!result) {
        return res.status(404).json({
          success: false,
          message: `Không thể chấm điểm. Không tìm thấy bài kiểm tra cho danh mục: ${categoryId}`
        });
      }

      return res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error("Lỗi trong EntryTestController.submitTest:", error);
      return res.status(500).json({
        success: false,
        message: "Lỗi máy chủ nội bộ khi gửi bài thi và chấm điểm."
      });
    }
  }
}

export default new EntryTestController();
