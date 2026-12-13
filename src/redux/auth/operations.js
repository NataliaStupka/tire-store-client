// axios.defaults.baseURL = "https://tire-store-server.onrender.com";

import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL =
  import.meta.env.MODE === "development"
    ? "http://localhost:3000" //бекенд локально
    : "https://tire-store-server.onrender.com"; // бекенд на Render

//працюємо через окремо створенний axios (уникаємо 'конфлікту')
export const tireApi = axios.create({
  // baseURL: "https://tire-store-server.onrender.com",
  baseURL: BASE_URL,
  withCredentials: true, // Дозволяє відправляти та отримувати кукі, забезпечить передачу кукі з фронтенду на бекенд.
});

// console.log("🔧 👀 Environment check:", {
//   MODE: import.meta.env.MODE, //"development" або "production"
//   BASE_URL: BASE_URL,
// });

//(збереження токену) приймає token
//в місця де логінемось/реєструємся
const setAuthHeader = (token) => {
  if (token) {
    tireApi.defaults.headers.common.Authorization = `Bearer ${token}`;
    // console.log("setAuthHeader called with token:", token); // Детальний дебаг
  } else {
    console.warn("setAuthHeader called with no token");
  }
};

//при logout; очищаємо сторінку
// const clearAuthHeader = () => {
//   tireApi.defaults.headers.common.Authorization = "";
//   console.log("clearAuthHeader called");
// };
const clearAuthHeader = () => {
  delete tireApi.defaults.headers.common.Authorization;
  // console.log("clearAuthHeader called");
};

//REGISTER - Create a new user
//credential - дані входу //name, email, password
export const register = createAsyncThunk(
  "auth/register",
  async (credential, thunkAPI) => {
    try {
      const response = await tireApi.post("/auth/register", credential);

      setAuthHeader(response.data.token); //запам'ятовуємо token
      return response.data; // { user: { name, email, role }, token }
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  },
);

//LOGIN
export const login = createAsyncThunk(
  "auth/login",
  async (credential, thunkAPI) => {
    try {
      const response = await tireApi.post("/auth/login", credential); // //token, user: email. password = response.data
      setAuthHeader(response.data.data.accessToken); //запам'ятовуємо token (для виходу і т.д)
      // console.log("Login-operations_response", response.data);

      return response.data; // { user: { name, email, role }, token }
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  },
);

//LOGOUT
export const logout = createAsyncThunk("auth/logout", async (_, thunkAPI) => {
  try {
    const state = thunkAPI.getState();
    const userId = state.auth.user?._id; // Використовуй userId замість sessionId
    await tireApi.post("/auth/logout", { userId });
    clearAuthHeader(); //очищаємо header при виході
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

//REFRESH
export const refreshUser = createAsyncThunk(
  "auth/refresh",
  async (_, thunkAPI) => {
    //thunkAPI.getState() - поверне весь store(auth(isLoggedIn, token), user, ...)
    const savedToken = thunkAPI.getState().auth.token; //отримуємо рядок token
    // console.log("Attempting refresh with saved token:", savedToken);

    if (!savedToken) {
      // console.warn("⚠️ No token found in store");
      return thunkAPI.rejectWithValue("Token is not exist!");
    }

    try {
      // // Не ставимо старий токен у заголовок — бекенд сам прочитає refreshToken з cookie
      // setAuthHeader(savedToken); //може бути старим або простроченим.

      const { data } = await tireApi.post(
        "/auth/refresh",
        {},
        {
          withCredentials: true, // відправляємо кукі
        },
      );

      // console.log("✅ Refresh response:", data);
      setAuthHeader(data.data.accessToken); // Оновлюємо заголовок із новим токеном (зберігаємо новий accessToken у axios)
      return data.data; // Повертаємо { accessToken, user }
    } catch (err) {
      console.error("❌ Refresh error:", err.response?.data || err.message);
      // return thunkAPI.rejectWithValue(err.message);
      return thunkAPI.rejectWithValue(err.response?.data || err.message);
    }
  },
);

//перехоплювач для всіх інших 401 помилок (якщо refresh не спрацював), токен недійсний
//явний вихід із сесії при просроченому токені

// Захист від одночасного запуску декількох виходів
let isLoggingOut = false;

// Перехоплювач помилок авторизації
tireApi.interceptors.response.use(
(response) => response, // ✅ успіх, повертає відповідь без змін

  async (error) => {
    const status = error.response?.status;
    console.log('status', status)
    const requestUrl = error.config?.url || "";
    console.log('requestUrl', requestUrl)

    // Перевірка токена, Перевіряємо, чи запит мав Authorization
    const headers = error.config?.headers;

    const authorization =
      headers?.get?.("Authorization") ||
      headers?.Authorization ||
      headers?.authorization;

    // Запити, для яких автоматичний вихід не потрібен
    const excludedUrls = [
      "/auth/login",
      "/auth/register",
      "/auth/refresh",
      "/auth/logout",
    ];

    const isExcludedRequest = excludedUrls.some((url) =>
      requestUrl.includes(url),
    );

    if (
      status === 401 &&
      authorization &&
      !isExcludedRequest &&
      !isLoggingOut
    ) {
      isLoggingOut = true;

      console.warn("⛔ Недійсний токен. Виконується автоматичний вихід...");

      try {
        const { store } = await import("../store");
        await store.dispatch(logout());
      } finally {
        isLoggingOut = false;
      }
    }

    return Promise.reject(error);
  },
);


