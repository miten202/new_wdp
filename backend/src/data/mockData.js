export const mockUsers = [
  { id: "usr-admin", email: "admin@elearning.com", password: "password123", name: "Admin Master", role: "admin", phone: "0123456789" },
  { id: "usr-mentor", email: "mentor@elearning.com", password: "password123", name: "Teacher Alex", role: "mentor", phone: "0123456789" },
  { id: "usr-student", email: "student@elearning.com", password: "password123", name: "Minh Tiến", role: "student", phone: "0987654321" }
];

export const mockCategories = [
  { id: "cat-primary", name: "Tiếng Anh Cấp 1 (Primary English)", desc: "Dành cho học sinh lớp 1 - 5, làm quen với từ vựng, mẫu câu cơ bản qua các chủ đề gần gũi." },
  { id: "cat-secondary", name: "Tiếng Anh Trung Học (Academic English)", desc: "Dành cho học sinh cấp 2 & 3, rèn luyện cấu trúc ngữ pháp nâng cao và kỹ năng đọc hiểu." },
  { id: "cat-ielts", name: "Luyện Thi IELTS/Academic", desc: "Dành cho học sinh THPT, sinh viên đại học và cao học hướng tới năng lực học thuật cao." },
  { id: "cat-comm", name: "Tiếng Anh Giao Tiếp (Communicative)", desc: "Dành cho sinh viên và người đi làm muốn cải thiện kỹ năng nghe - nói phản xạ tự nhiên." }
];

export const mockCourses = [
  // Primary
  { id: "course-p1", title: "Phonics & Fun Vocabulary for Kids", categoryId: "cat-primary", level: "Starter", price: 0, desc: "Lớp học phát âm chuẩn bản xứ và từ vựng qua bài hát sinh động.", thumb: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=500&auto=format&fit=crop" },
  { id: "course-p2", title: "Smart Start: English for Grade 3-4", categoryId: "cat-primary", level: "Elementary", price: 299000, desc: "Bồi dưỡng ngữ pháp và các chủ đề giao tiếp cơ bản ở trường tiểu học.", thumb: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=500&auto=format&fit=crop" },
  { id: "course-p3", title: "Primary English Champions", categoryId: "cat-primary", level: "Intermediate", price: 499000, desc: "Khóa học nâng cao giúp bé tự tin tham gia các kỳ thi Cambridge Flyers.", thumb: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=500&auto=format&fit=crop" },
  
  // Academic/Secondary
  { id: "course-s1", title: "Ngữ Pháp Tiếng Anh Toàn Diện Cấp 2", categoryId: "cat-secondary", level: "Elementary", price: 0, desc: "Tổng hợp toàn bộ các thì và cấu trúc ngữ pháp cơ bản cho học sinh THCS.", thumb: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop" },
  { id: "course-s2", title: "Chinh Phục Đề Thi Vào 10 Công Lập", categoryId: "cat-secondary", level: "Intermediate", price: 599000, desc: "Luyện đề thực tế, quét sạch các dạng bài thường gặp trong kỳ thi chuyển cấp.", thumb: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=500&auto=format&fit=crop" },
  { id: "course-s3", title: "Đọc Hiểu & Từ Vựng THPT Quốc Gia", categoryId: "cat-secondary", level: "Advanced", price: 699000, desc: "Phương pháp đọc quét (Scanning/Skimming) và tối ưu hóa điểm số môn Anh.", thumb: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=500&auto=format&fit=crop" },

  // IELTS
  { id: "course-i1", title: "IELTS Foundation 4.5+", categoryId: "cat-ielts", level: "Elementary", price: 0, desc: "Xây dựng nền tảng từ vựng, phát âm và làm quen với format đề thi IELTS.", thumb: "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=500&auto=format&fit=crop" },
  { id: "course-i2", title: "IELTS Masterclass 6.5+", categoryId: "cat-ielts", level: "Intermediate", price: 1200000, desc: "Chiến thuật giải quyết 4 kỹ năng Nghe - Nói - Đọc - Viết để bứt phá band điểm.", thumb: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop" },
  { id: "course-i3", title: "IELTS Advanced Writing & Speaking 7.5+", categoryId: "cat-ielts", level: "Advanced", price: 1800000, desc: "Phân tích bài viết chuyên sâu và luyện nói nâng cao cùng chuyên gia chuẩn khảo thí.", thumb: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop" },

  // Communicative
  { id: "course-c1", title: "Tiếng Anh Phát Âm Chuẩn Mỹ (Pronunciation)", categoryId: "cat-comm", level: "Starter", price: 0, desc: "Làm chủ bảng ký tự IPA, cách nối âm, nuốt âm và cải thiện ngữ điệu.", thumb: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=500&auto=format&fit=crop" },
  { id: "course-c2", title: "English for Everyday Situations", categoryId: "cat-comm", level: "Elementary", price: 399000, desc: "Thực hành giao tiếp qua 50+ tình huống thông dụng: du lịch, mua sắm, nhà hàng.", thumb: "https://images.unsplash.com/photo-1521791136368-1a8684c0286d?w=500&auto=format&fit=crop" },
  { id: "course-c3", title: "Business English & Presentation Skills", categoryId: "cat-comm", level: "Intermediate", price: 899000, desc: "Tiếng Anh công sở, cách viết email chuyên nghiệp và thuyết trình dự án cuốn hút.", thumb: "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=500&auto=format&fit=crop" }
];

export const mockEntryTests = {
  "cat-primary": {
    id: "test-primary",
    categoryId: "cat-primary",
    title: "Bài Kiểm Tra Đầu Vào Tiếng Anh Cấp 1",
    duration: 15, // minutes
    questions: [
      {
        id: "q-p1",
        content: "What is this animal? (Nó có đuôi dài, kêu 'meo meo')",
        type: "single",
        options: ["Dog", "Cat", "Bird", "Elephant"],
        correctAnswers: [1],
        explanation: "Con mèo kêu 'meo meo' và tiếng Anh là 'Cat'."
      },
      {
        id: "q-p2",
        content: "Choose the correct color of a banana. (Chọn quả chuối có màu gì?)",
        type: "single",
        options: ["Red", "Green", "Yellow", "Blue"],
        correctAnswers: [2],
        explanation: "Quả chuối chín thường có màu vàng, tiếng Anh là 'Yellow'."
      },
      {
        id: "q-p3",
        content: "Complete the sentence: 'How old ______ you?' - 'I am nine years old.'",
        type: "single",
        options: ["is", "am", "are", "be"],
        correctAnswers: [2],
        explanation: "Với chủ ngữ 'you' trong câu hỏi tuổi, ta dùng động từ tobe 'are'."
      },
      {
        id: "q-p4",
        content: "Choose the words starting with the letter 'B'. (Chọn các từ bắt đầu bằng chữ 'B'. Có thể chọn nhiều đáp án)",
        type: "multiple",
        options: ["Apple", "Book", "Banana", "Cat"],
        correctAnswers: [1, 2],
        explanation: "Book và Banana đều bắt đầu bằng chữ cái 'B'."
      },
      {
        id: "q-p5",
        content: "True or False: An apple is a fruit.",
        type: "boolean",
        options: ["True", "False"],
        correctAnswers: [0],
        explanation: "Quả táo quả thực là một loại trái cây (fruit) nên đáp án là True."
      }
    ]
  },
  "cat-secondary": {
    id: "test-secondary",
    categoryId: "cat-secondary",
    title: "Bài Kiểm Tra Đầu Vào Tiếng Anh Trung Học",
    duration: 20,
    questions: [
      {
        id: "q-s1",
        content: "Identify the correct tense: 'She has already finished her homework.'",
        type: "single",
        options: ["Simple Past", "Present Perfect", "Past Perfect", "Present Continuous"],
        correctAnswers: [1],
        explanation: "Cấu trúc 'has + V3/ed' (has finished) là thì Hiện tại hoàn thành (Present Perfect)."
      },
      {
        id: "q-s2",
        content: "Fill in the blank: 'If I ______ a bird, I would fly everywhere.'",
        type: "single",
        options: ["am", "was", "were", "would be"],
        correctAnswers: [2],
        explanation: "Đây là câu điều kiện loại 2, giả định không có thật ở hiện tại. Động từ tobe chia là 'were' cho tất cả các ngôi."
      },
      {
        id: "q-s3",
        content: "Complete the sentence: 'Although he was tired, ______ he completed the run.'",
        type: "single",
        options: ["but", "however", "yet", "no word needed"],
        correctAnswers: [3],
        explanation: "Trong tiếng Anh, khi đã dùng mệnh đề nhượng bộ 'Although' thì không dùng 'but' ở mệnh đề sau nữa."
      },
      {
        id: "q-s4",
        content: "Select the relative pronouns that can be used for people. (Chọn các đại từ quan hệ dùng cho người. Có thể chọn nhiều đáp án)",
        type: "multiple",
        options: ["Which", "Who", "Whom", "Where"],
        correctAnswers: [1, 2],
        explanation: "'Who' làm chủ ngữ chỉ người, 'Whom' làm tân ngữ chỉ người. 'Which' dùng cho vật, 'Where' dùng cho nơi chốn."
      },
      {
        id: "q-s5",
        content: "True or False: 'Information' is a countable noun.",
        type: "boolean",
        options: ["True", "False"],
        correctAnswers: [1],
        explanation: "'Information' (thông tin) là danh từ không đếm được (uncountable noun) nên đáp án là False."
      }
    ]
  },
  "cat-ielts": {
    id: "test-ielts",
    categoryId: "cat-ielts",
    title: "Bài Kiểm Tra Đầu Vào Luyện Thi IELTS",
    duration: 25,
    questions: [
      {
        id: "q-i1",
        content: "Choose the synonym for the word 'METICULOUS':",
        type: "single",
        options: ["Careless", "Extremely careful", "Fast", "Humble"],
        correctAnswers: [1],
        explanation: "'Meticulous' mang nghĩa là vô cùng tỉ mỉ, kỹ lưỡng, cẩn thận (Extremely careful)."
      },
      {
        id: "q-i2",
        content: "Fill in the blank: 'The economic crisis ______ severe consequences on global supply chains last year.'",
        type: "single",
        options: ["has had", "had", "will have", "would have"],
        correctAnswers: [1],
        explanation: "Trạng từ thời gian 'last year' xác định hành động xảy ra trong quá khứ nên dùng Quá khứ đơn (had)."
      },
      {
        id: "q-i3",
        content: "Choose the word that fits: 'The new regulations will ______ a significant impact on small businesses.'",
        type: "single",
        options: ["have", "make", "take", "do"],
        correctAnswers: [0],
        explanation: "Collocation phổ biến là 'have an impact on' (gây tác động lên)."
      },
      {
        id: "q-i4",
        content: "Select words that can act as transitional markers to show contrast. (Chọn từ nối chỉ sự tương phản. Có thể chọn nhiều đáp án)",
        type: "multiple",
        options: ["Moreover", "Conversely", "On the other hand", "Furthermore"],
        correctAnswers: [1, 2],
        explanation: "'Conversely' và 'On the other hand' biểu thị sự tương phản. 'Moreover' và 'Furthermore' dùng để bổ sung thông tin."
      },
      {
        id: "q-i5",
        content: "True or False: The passive form of 'People say that he is rich' is 'He is said to be rich'.",
        type: "boolean",
        options: ["True", "False"],
        correctAnswers: [0],
        explanation: "Đây là dạng bị động đặc biệt (bị động khách quan). 'He is said to be rich' là cấu trúc đúng."
      }
    ]
  },
  "cat-comm": {
    id: "test-comm",
    categoryId: "cat-comm",
    title: "Bài Kiểm Tra Đầu Vào Tiếng Anh Giao Tiếp",
    duration: 15,
    questions: [
      {
        id: "q-c1",
        content: "What is the most polite response to: 'Thank you for your help!'?",
        type: "single",
        options: ["Never mind.", "You're welcome.", "No problem.", "Forget it."],
        correctAnswers: [1],
        explanation: "'You're welcome' là cách trả lời lịch sự và trang trọng nhất khi ai đó cảm ơn."
      },
      {
        id: "q-c2",
        content: "How do you ask someone for directions politely?",
        type: "single",
        options: ["Where is the museum?", "Tell me where the museum is.", "Could you please tell me the way to the museum?", "Go to the museum, please."],
        correctAnswers: [2],
        explanation: "Sử dụng câu hỏi gián tiếp 'Could you please...' tạo sắc thái lịch sự, tôn trọng người nghe."
      },
      {
        id: "q-c3",
        content: "What does 'Break a leg!' mean in a conversation?",
        type: "single",
        options: ["To hurt someone", "To wish someone good luck", "To tell someone to dance", "To cancel a plan"],
        correctAnswers: [1],
        explanation: "Thành ngữ 'Break a leg!' thường dùng để chúc may mắn trước khi ai đó lên sân khấu biểu diễn."
      },
      {
        id: "q-c4",
        content: "Select expressions used to agree with an opinion. (Chọn các cụm từ thể hiện sự đồng tình. Có thể chọn nhiều đáp án)",
        type: "multiple",
        options: ["I couldn't agree more.", "I beg to differ.", "Exactly!", "I'm not sure about that."],
        correctAnswers: [0, 2],
        explanation: "'I couldn't agree more' (Tôi hoàn toàn đồng ý) và 'Exactly!' (Chính xác!) dùng để đồng tình. Các cụm khác dùng để phản bác hoặc nghi ngờ."
      },
      {
        id: "q-c5",
        content: "True or False: In professional speaking, 'Wanna' is highly recommended to replace 'Want to'.",
        type: "boolean",
        options: ["True", "False"],
        correctAnswers: [1],
        explanation: "'Wanna' là tiếng lóng, rút gọn thân mật (slang/informal), không khuyên dùng trong giao tiếp trang trọng hay chuyên nghiệp."
      }
    ]
  }
};
