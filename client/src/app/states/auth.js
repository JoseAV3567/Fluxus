import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  token: null,
  isLogin: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      state.isLogin = true;
    },
    logOut: () => initialState,
    isLogin: (state) => state.isLogin,
    setPhoto: (state, action) => {
      state.user.photo = action.payload;
    },
  },
});

export const { setCredentials, logOut, isLogin, setPhoto } = authSlice.actions;

export default authSlice.reducer;

export const selectCurrentUser = (state) => state.auth.user;
export const selectCurrentRole = (state) => state.auth.user.roles;
export const selectCurrentLogin = (state) => state.auth.isLogin;
export const selectCurrentToken = (state) => state.auth.token;
export const selectCurrentPhoto = (state) => state.auth.user.photo;
export const selectCurrentPermissions = (state) => state.auth.user?.permissions;
