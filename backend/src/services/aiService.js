import { mockCourses, mockCategories } from "../data/mockData.js";
import axios from "axios";

class AIService {
  /**
   * Main entry point to get AI responses.
   * Uses Gemini LLM API if GEMINI_API_KEY is configured in .env,
   * otherwise falls back to a smart local semantic rule engine.
   * @param {string} message User question
   * @returns {Promise<{text: string, courses: Array}>} Response text and optional suggested courses
   */
  async getChatResponse(message) {
    const prompt = message.trim();
    if (!prompt) {
      return { text: "Bạn cần nhập nội dung tin nhắn.", courses: [] };
    }

    // 1. Check if the question is out of scope (General Knowledge, Coding, Food, etc.)
    const isOut = this.checkOutOfScope(prompt);
    if (isOut) {
      return {
        text: "Tôi là cố vấn học tập tiếng Anh của hệ thống. Tôi chỉ có thể trả lời các câu hỏi liên quan đến học tiếng Anh, lộ trình học và các khóa học trên nền tảng. Vui lòng đặt câu hỏi phù hợp.",
        courses: []
      };
    }

    // 2. If GEMINI_API_KEY is present in the environment variables, call the actual Gemini API
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const responseText = await this.callGeminiAPI(prompt, geminiKey);
        // Supplement with semantic course suggestions if applicable
        const matchedCourses = this.matchLocalCourses(prompt);
        return { text: responseText, courses: matchedCourses };
      } catch (err) {
        console.error("Gemini API Error, falling back to local engine:", err.message);
      }
    }

    // 3. Fallback to Local Semantic Keyword Engine (always works out-of-the-box)
    return this.processLocalQuery(prompt);
  }

  /**
   * Helper to detect off-scope topics
   */
  checkOutOfScope(text) {
    const lowerText = text.toLowerCase();
    const offScopeKeywords = [
      "lập trình", "viết code", "javascript", "python", "java", "html", "css", "c#", "php", "sql", "git",
      "nấu ăn", "món ăn", "cách làm món", "bí quyết nấu", "ẩm thực", "công thức nấu",
      "toán học", "vật lý", "hóa học", "lịch sử thế giới", "địa lý thế giới",
      "chính trị", "tôn giáo", "phim ảnh", "ngôi sao", "game", "chơi game", "tải game"
    ];

    return offScopeKeywords.some(keyword => lowerText.includes(keyword));
  }

  /**
   * Call Gemini API with strict system guidelines for conciseness and project scope.
   */
  async callGeminiAPI(prompt, apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`;
    
    const systemInstruction = 
      "Bạn là một trợ lý ảo tư vấn học Tiếng Anh thông minh của hệ thống Coursera Clone. " +
      "CHỈ trả lời các câu hỏi liên quan đến việc học tiếng Anh, từ vựng, ngữ pháp, các khóa học trên hệ thống hoặc các tính năng học tập (như làm Entry Test, tích điểm Streak, Bảng xếp hạng). " +
      "TUYỆT ĐỐI không trả lời các câu hỏi ngoài lề (lập trình, nấu ăn, game, chính trị...). Nếu gặp câu hỏi ngoài lề, hãy từ chối lịch sự và ngắn gọn. " +
      "Mọi câu trả lời của bạn phải CỰC KỲ ngắn gọn, tối đa 2 đến 3 câu và tập trung thẳng vào chủ đề.";

    const payload = {
      contents: [
        {
          parts: [
            { text: `${systemInstruction}\n\nCâu hỏi của học viên: ${prompt}` }
          ]
        }
      ],
      generationConfig: {
        maxOutputTokens: 200,
        temperature: 0.2
      }
    };

    const response = await axios.post(url, payload, {
      headers: { "Content-Type": "application/json" }
    });

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      return response.data.candidates[0].content.parts[0].text.trim();
    }
    
    throw new Error("Invalid response format from Gemini API");
  }

  /**
   * Match local mock courses based on query text
   */
  matchLocalCourses(text) {
    const lowerText = text.toLowerCase();
    let matched = [];

    if (lowerText.includes("cấp 1") || lowerText.includes("trẻ em") || lowerText.includes("kids") || lowerText.includes("tiểu học")) {
      matched = mockCourses.filter(c => c.categoryId === "cat-primary");
    } else if (lowerText.includes("cấp 2") || lowerText.includes("cấp 3") || lowerText.includes("trung học") || lowerText.includes("học sinh")) {
      matched = mockCourses.filter(c => c.categoryId === "cat-secondary");
    } else if (lowerText.includes("ielts") || lowerText.includes("academic") || lowerText.includes("du học")) {
      matched = mockCourses.filter(c => c.categoryId === "cat-ielts");
    } else if (lowerText.includes("giao tiếp") || lowerText.includes("nói") || lowerText.includes("phát âm") || lowerText.includes("communication")) {
      matched = mockCourses.filter(c => c.categoryId === "cat-comm");
    }

    return matched;
  }

  /**
   * Process queries locally when no LLM key is configured
   */
  processLocalQuery(prompt) {
    const lowerText = prompt.toLowerCase();
    let text = "";
    let courses = [];

    // Match topics
    if (lowerText.includes("xin chào") || lowerText.includes("hello") || lowerText.includes("hi")) {
      text = "Xin chào! Tôi là Trợ lý AI học tập. Bạn cần tư vấn lộ trình học tiếng Anh, hỏi về bài kiểm tra đầu vào hay tìm kiếm khóa học nào?";
    } 
    else if (lowerText.includes("test") || lowerText.includes("kiểm tra") || lowerText.includes("đầu vào") || lowerText.includes("entry")) {
      text = "Bài kiểm tra đầu vào (Entry Test) giúp phân loại trình độ của bạn từ Starter đến Advanced để tự động đưa ra lộ trình học tập tối ưu. Bạn có thể chọn danh mục trên màn hình chính và nhấn 'Bắt Đầu Làm Bài'.";
    }
    else if (lowerText.includes("streak") || lowerText.includes("nhiệm vụ") || lowerText.includes("ngày học") || lowerText.includes("hằng ngày")) {
      text = "Tính năng Streak lửa đỏ 🔥 ghi nhận số ngày bạn học tập liên tiếp. Hãy hoàn thành các nhiệm vụ hàng ngày (do daily task) để tích lũy điểm thưởng hệ thống đổi các phần quà hấp dẫn!";
    }
    else if (lowerText.includes("xếp hạng") || lowerText.includes("leaderboard") || lowerText.includes("bảng xếp hạng") || lowerText.includes("top")) {
      text = "Bảng xếp hạng (Leaderboard) hiển thị Top 100 học viên xuất sắc nhất dựa trên số điểm thưởng tích lũy được trong tuần hoặc tháng. Học tập chăm chỉ sẽ giúp bạn thăng hạng nhanh chóng!";
    }
    else if (lowerText.includes("ielts") || lowerText.includes("academic")) {
      text = "Chúng tôi cung cấp lộ trình luyện thi IELTS từ cơ bản đến nâng cao (4.5+ đến 7.5+) tập trung sâu vào học thuật. Dưới đây là các khóa học phù hợp với bạn:";
      courses = mockCourses.filter(c => c.categoryId === "cat-ielts");
    }
    else if (lowerText.includes("cấp 1") || lowerText.includes("tiểu học") || lowerText.includes("kids") || lowerText.includes("trẻ em")) {
      text = "Dành cho học sinh cấp 1, chúng tôi có các lớp học từ vựng trực quan, phát âm bản xứ và các trò chơi tương tác. Dưới đây là lộ trình học gợi ý cho bé:";
      courses = mockCourses.filter(c => c.categoryId === "cat-primary");
    }
    else if (lowerText.includes("trung học") || lowerText.includes("cấp 2") || lowerText.includes("cấp 3") || lowerText.includes("phổ thông")) {
      text = "Chương trình Tiếng Anh Trung Học tập trung bồi dưỡng ngữ pháp toàn diện, từ vựng theo SGK và luyện kỹ năng đọc hiểu chuyên sâu phục vụ thi cử. Dưới đây là các khóa học:";
      courses = mockCourses.filter(c => c.categoryId === "cat-secondary");
    }
    else if (lowerText.includes("giao tiếp") || lowerText.includes("nói") || lowerText.includes("phát âm")) {
      text = "Lộ trình Tiếng Anh Giao Tiếp giúp cải thiện bảng phiên âm IPA, phản xạ nói tự nhiên và các kỹ năng thuyết trình bằng tiếng Anh chuyên nghiệp. Các khóa học dành cho bạn:";
      courses = mockCourses.filter(c => c.categoryId === "cat-comm");
    }
    else {
      // Default fallback inside scope
      text = "Tôi chỉ hỗ trợ giải đáp các thắc mắc về học Tiếng Anh, bài kiểm tra đầu vào, lộ trình khóa học và hệ thống Gamification. Bạn muốn tìm hiểu thêm về khóa học hay tính năng nào?";
    }

    return { text, courses };
  }
}

export default new AIService();
