import axios from "axios";

const API_BASE_URL = "http://localhost:5001/api/v1";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getCategories = async () => {
  const response = await apiClient.get("/categories");
  return response.data;
};

export const getEntryTest = async (categoryId) => {
  const response = await apiClient.get(`/entry-tests/${categoryId}`);
  return response.data;
};

export const submitEntryTest = async (categoryId, answers) => {
  const response = await apiClient.post("/entry-tests/submit", {
    categoryId,
    answers,
  });
  return response.data;
};

export const sendChatMessage = async (message) => {
  const response = await apiClient.post("/ai/chat", { message });
  return response.data;
};

export const checkEmail = async (email) => {
  const response = await apiClient.post("/auth/check-email", { email });
  return response.data;
};

export const login = async (email, password) => {
  const response = await apiClient.post("/auth/login", { email, password });
  return response.data;
};

export const register = async (email, password, name, phone) => {
  const response = await apiClient.post("/auth/register", { email, password, name, phone });
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await apiClient.post("/auth/forgot-password", { email });
  return response.data;
};

export const resetPassword = async (email, otp, newPassword) => {
  const response = await apiClient.post("/auth/reset-password", { email, otp, newPassword });
  return response.data;
};

export const getCourses = async () => {
  const response = await apiClient.get("/courses");
  return response.data;
};

export const getCourseDetail = async (id) => {
  const response = await apiClient.get(`/courses/${id}`);
  return response.data;
};

// Course CRUD Operations (Mentor)
export const createCourse = async (courseData) => {
  const response = await apiClient.post("/courses", courseData);
  return response.data;
};

export const updateCourse = async (id, courseData) => {
  const response = await apiClient.put(`/courses/${id}`, courseData);
  return response.data;
};

export const deleteCourse = async (id) => {
  const response = await apiClient.delete(`/courses/${id}`);
  return response.data;
};

export const toggleCourseStatus = async (id) => {
  const response = await apiClient.put(`/courses/${id}/status`);
  return response.data;
};

// Admin Management APIs
export const getAdminUsers = async () => {
  const response = await apiClient.get("/admin/users");
  return response.data;
};

export const toggleUserBlockStatus = async (id) => {
  const response = await apiClient.put(`/admin/users/${id}/status`);
  return response.data;
};

export const getMentorRequests = async () => {
  const response = await apiClient.get("/admin/mentor-requests");
  return response.data;
};

export const approveMentorRequest = async (id) => {
  const response = await apiClient.put(`/admin/mentor-requests/${id}/approve`);
  return response.data;
};

export const rejectMentorRequest = async (id, reason) => {
  const response = await apiClient.put(`/admin/mentor-requests/${id}/reject`, { reason });
  return response.data;
};

export const getAdminDailyTasks = async () => {
  const response = await apiClient.get("/admin/daily-tasks");
  return response.data;
};

export const createDailyTask = async (title, points) => {
  const response = await apiClient.post("/admin/daily-tasks", { title, points });
  return response.data;
};

export const deleteDailyTask = async (id) => {
  const response = await apiClient.delete(`/admin/daily-tasks/${id}`);
  return response.data;
};

export const applyMentor = async (formData) => {
  const response = await apiClient.post("/auth/apply-mentor", formData);
  return response.data;
};

export default apiClient;
