import axios from "axios";

const test = async () => {
  try {
    const resCheck = await axios.post("http://localhost:5001/api/v1/auth/check-email", {
      email: "admin@englishschool.com"
    });
    console.log("Check Email Response:", resCheck.data);

    const resLogin = await axios.post("http://localhost:5001/api/v1/auth/login", {
      email: "admin@englishschool.com",
      password: "password123"
    });
    console.log("Login Response:", resLogin.data);

    const resCheckTeacher = await axios.post("http://localhost:5001/api/v1/auth/check-email", {
      email: "teacher@englishschool.com"
    });
    console.log("Check Teacher Email Response:", resCheckTeacher.data);

    const resLoginTeacher = await axios.post("http://localhost:5001/api/v1/auth/login", {
      email: "teacher@englishschool.com",
      password: "password123"
    });
    console.log("Login Teacher Response:", resLoginTeacher.data);

  } catch (error) {
    console.error("HTTP LOGIN TEST FAILED:", error.response ? error.response.data : error.message);
  }
};

test();
