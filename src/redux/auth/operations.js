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

const clearAuthHeader = () => {
  delete tireApi.defaults.headers.common.Authorization;
};

// 1. ПЕРЕХОПЛЮВАЧ ЗАПИТІВ: перед кожним запитом бере токен зі store
tireApi.interceptors.request.use(async (config) => {
  const { store } = await import("../store");
  const token = store.getState().auth.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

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
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  } finally {
    // Очищаємо заголовок у будь-якому випадку, навіть якщо сервер повернув 401
    clearAuthHeader(); //очищаємо header при виході
  }
});

//REFRESH
export const refreshUser = createAsyncThunk(
  "auth/refresh",
  async (_, thunkAPI) => {
    //thunkAPI.getState() - поверне весь store(auth(isLoggedIn, token), user, ...)
    const savedToken = thunkAPI.getState().auth.token; //отримуємо рядок token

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

      setAuthHeader(data.data.accessToken); // Оновлюємо заголовок із новим токеном (зберігаємо новий accessToken у axios)
      return data.data; // Повертаємо { accessToken, user }
    } catch (err) {
      clearAuthHeader(); // якщо refresh впав з 401, очищує старий заголовок
      console.error("❌ Refresh error:", err.response?.data || err.message);
      return thunkAPI.rejectWithValue(err.response?.data || err.message);
    }
  },
);

//перехоплювач для всіх інших 401 помилок (якщо refresh не спрацював), токен недійсний
//явний вихід із сесії при просроченому токені

// // Захист від одночасного запуску декількох виходів
// let isLoggingOut = false;

let isRefreshing = false;

// Перехоплювач помилок авторизації
tireApi.interceptors.response.use(
  (response) => response, // ✅ успіх, повертає відповідь без змін

  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || "";

    // Перевіряємо, чи був у запиті заголовок Authorization
    const headers = originalRequest?.headers;
    const authorization =
      headers?.get?.("Authorization") ||
      headers?.Authorization ||
      headers?.authorization;

    // Запити авторизації, які не потрібно перехоплювати
    const excludedUrls = [
      "/auth/login",
      "/auth/register",
      "/auth/refresh",
      "/auth/logout",
    ];

    const isExcludedRequest = excludedUrls.some((url) =>
      requestUrl.includes(url),
    );

    // Якщо прийшла 401, запит був із токеном, це не рефреш і ми ще не пробували його повторити:
    if (
      status === 401 &&
      authorization &&
      !isExcludedRequest &&
      !originalRequest._retry &&
      !isRefreshing
    ) {
      originalRequest._retry = true; // Позначаємо, щоб не піти в нескінченний цикл
      isRefreshing = true;

      try {
        const { store } = await import("../store");
        // 1. Намагаємося тихо оновити токен через cookie
        const resultAction = await store.dispatch(refreshUser());
        if (refreshUser.fulfilled.match(resultAction)) {
          // 2. Успіх! Беремо новий токен і повторюємо оригінальний запит адміна
          const newToken = resultAction.payload.accessToken;
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return tireApi(originalRequest);
        } else {
          // 3. Якщо оновити не вдалося (сесія остаточно померла) — виходимо з акаунту
          console.warn("⛔ Сесія закінчилася. Виконується вихід...");
          await store.dispatch(logout());
        }
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);
