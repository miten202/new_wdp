import aiService from "../services/aiService.js";

class AIController {
  /**
   * POST /api/v1/ai/chat
   */
  async chat(req, res) {
    try {
      const { message } = req.body;

      if (!message || message.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Nội dung tin nhắn không được để trống."
        });
      }

      const result = await aiService.getChatResponse(message);

      return res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error("Lỗi trong AIController.chat:", error);
      return res.status(500).json({
        success: false,
        message: "Trợ lý AI đang gặp sự cố kết nối. Vui lòng thử lại sau."
      });
    }
  }
}

export default new AIController();
