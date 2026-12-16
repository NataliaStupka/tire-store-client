import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import { login, logout, refreshUser, register } from "./operations";

const setAuthenticatedState = (state) => {
  state.isLoggedIn = true;
  state.isRefreshing = false;
  state.isError = null;
};

const initialState = {
  user: {
    name: null,
    email: null,
    role: null,
  },
  token: null,
  isError: null,
  isLoggedIn: false, //чи залогований
  isLoading: false,
  isRefreshing: false, //стан оновлення сторінки(візуал)
};

const slice = createSlice({
  name: "auth",
  initialState,

  extraReducers: (builder) => {
    builder
      .addCase(register.fulfilled, (state, { payload }) => {
        state.user = payload.user; // { name, email, role }
        //    state.user = {
        //      ...state.user,
        //      ...payload.data,
        //    }; //коли буде реїстрація всіх юзерів
        state.token = payload.token;
        setAuthenticatedState(state);
      })
      .addCase(login.fulfilled, (state, { payload }) => {
        state.user = payload.data.user; // { name, email, role }
        state.isLoading = false;
        //    state.user = {
        //      ...state.user,
        //      ...payload.data,
        //    };
        state.token = payload.data.accessToken;
        setAuthenticatedState(state);
      })
  
      //refresh
      .addCase(refreshUser.fulfilled, (state, { payload }) => {
        if (payload.user) {
          state.user = payload.user;
        }
        state.token = payload.accessToken;
        setAuthenticatedState(state);
      })

      // refresh не вдався (сесія прострочена) — викидаємо з акаунту
      .addCase(refreshUser.rejected, () => {
        return initialState;
      })
      //-- addMatcher --//
      .addMatcher(
        isAnyOf(register.pending, login.pending, refreshUser.pending),
        (state) => {
          state.isLoading = true;
          state.isRefreshing = true;
          state.isError = null;
        },
      )
      .addMatcher(
        isAnyOf(register.rejected, login.rejected),
        (state, { payload }) => {
          state.isLoading = false;
          state.isRefreshing = false;
          state.isError = payload;
        },
      )
      // logout — скидаємо стан навіть якщо сервер повернув 401
      .addMatcher(isAnyOf(logout.fulfilled, logout.rejected), () => {
        return initialState;
      });
  },
});

export const authReducer = slice.reducer;
