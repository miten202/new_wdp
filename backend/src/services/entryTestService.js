import { mockEntryTests, mockCategories } from "../data/mockData.js";

class EntryTestService {
  /**
   * Retrieves an entry test by category ID, stripping out correct answers and explanations for safety.
   * @param {string} categoryId 
   * @returns {object|null}
   */
  getTestByCategoryId(categoryId) {
    const test = mockEntryTests[categoryId];
    if (!test) return null;

    // Deep clone the test to avoid modifying mock database directly
    const safeTest = JSON.parse(JSON.stringify(test));
    
    // Strip correctAnswers and explanations
    safeTest.questions = safeTest.questions.map(q => {
      const { correctAnswers, explanation, ...safeQuestion } = q;
      return safeQuestion;
    });

    return safeTest;
  }

  /**
   * Submits a test, calculates scores, determines the language level, and suggests a learning path.
   * @param {string} categoryId 
   * @param {Array} userAnswers Array of { questionId, selectedOptions }
   * @param {Array} dbCourses Courses fetched from MongoDB Atlas database
   * @returns {object|null}
   */
  submitTest(categoryId, userAnswers = [], dbCourses = []) {
    const test = mockEntryTests[categoryId];
    if (!test) return null;

    let correctCount = 0;
    const totalQuestions = test.questions.length;
    const questionsBreakdown = [];

    // Map user answers for fast lookup
    const answerMap = new Map(
      userAnswers.map(ans => [ans.questionId, ans.selectedOptions || []])
    );

    // Evaluate each question
    test.questions.forEach(q => {
      const userSelected = answerMap.get(q.id) || [];
      const correctOptions = q.correctAnswers || [];

      // Sort both arrays to compare easily
      const sortedUser = [...userSelected].sort((a, b) => a - b);
      const sortedCorrect = [...correctOptions].sort((a, b) => a - b);

      // Check if correct
      const isCorrect = 
        sortedUser.length === sortedCorrect.length && 
        sortedUser.every((val, index) => val === sortedCorrect[index]);

      if (isCorrect) {
        correctCount++;
      }

      questionsBreakdown.push({
        id: q.id,
        content: q.content,
        type: q.type,
        options: q.options,
        userSelected,
        correctAnswers: q.correctAnswers,
        isCorrect,
        explanation: q.explanation
      });
    });

    // Calculate percentage score
    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);

    // Determine English level
    let level = "Starter";
    let levelDesc = "Mới bắt đầu - Cần xây dựng lại nền tảng từ âm, từ vựng và ngữ pháp đơn giản nhất.";
    
    if (scorePercentage > 30 && scorePercentage <= 60) {
      level = "Elementary";
      levelDesc = "Sơ cấp - Đã nắm được các câu giao tiếp cơ bản nhưng còn yếu về ngữ pháp phức tạp và vốn từ vựng còn hạn chế.";
    } else if (scorePercentage > 60 && scorePercentage <= 85) {
      level = "Intermediate";
      levelDesc = "Trung cấp - Có thể nghe hiểu và diễn đạt tốt các chủ đề quen thuộc, cần mài giũa thêm từ vựng nâng cao và phản xạ viết/nói trôi chảy.";
    } else if (scorePercentage > 85) {
      level = "Advanced";
      levelDesc = "Cao cấp - Sử dụng tiếng Anh linh hoạt, hiểu được các văn bản học thuật dài, cần tập trung nâng cao khả năng phân tích và diễn đạt chuyên sâu.";
    }

    // Generate Learning Path (Roadmap) from MongoDB Atlas database records
    const categoryCourses = dbCourses.map(c => {
      const cObj = c.toObject ? c.toObject() : c;
      return {
        id: cObj._id,
        title: cObj.title,
        desc: cObj.short_description || cObj.desc || "",
        thumb: cObj.thumbnail_url || "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800",
        price: cObj.price || 0,
        level: cObj.level === "beginner" ? "Starter" : cObj.level === "intermediate" ? "Intermediate" : "Advanced",
        category_ids: cObj.category_ids || []
      };
    }).filter(c => c.category_ids.includes(categoryId));

    // Build chronological roadmap depending on their level
    let roadmap = [];
    const levelOrder = ["Starter", "Intermediate", "Advanced"];
    const normalizedLevel = (level === "Elementary" || level === "Starter") ? "Starter" : level;
    const startingIndex = levelOrder.indexOf(normalizedLevel);

    // Suggest courses from the current level and upwards
    for (let i = startingIndex; i < levelOrder.length; i++) {
      const levelCourses = categoryCourses.filter(c => c.level === levelOrder[i]);
      roadmap.push(...levelCourses);
    }

    // Fallback
    if (roadmap.length === 0) {
      roadmap = categoryCourses;
    }

    const categoryName = mockCategories.find(c => c.id === categoryId)?.name || "Danh mục";

    return {
      categoryId,
      categoryName,
      correctCount,
      totalQuestions,
      scorePercentage,
      level,
      levelDesc,
      questionsBreakdown,
      roadmap
    };
  }
}

export default new EntryTestService();
