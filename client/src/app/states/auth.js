import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  token: null,
  isLogin: false,
  passwordExpiration: null, // <-- Mantenemos la propiedad de duración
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
      // Extraemos la información de expiración del objeto user
      state.passwordExpiration = user.password_expiration;
    },
    logOut: () => initialState,
    isLogin: (state) => state.isLogin,
    setPhoto: (state, action) => {
      if (state.user) {
        state.user.photo = action.payload;
      }
    },
    setMustChangePassword: (state, action) => {
      if (state.user) {
        state.user.must_change_password = action.payload;
      }
    },
  },
});

export const { 
  setCredentials, 
  logOut, 
  isLogin, 
  setPhoto, 
  setMustChangePassword 
} = authSlice.actions;

export default authSlice.reducer;

// Selectores
export const selectCurrentUser = (state) => state.auth.user;
export const selectCurrentRole = (state) => state.auth.user?.roles;
export const selectCurrentLogin = (state) => state.auth.isLogin;
export const selectCurrentToken = (state) => state.auth.token;
export const selectCurrentPhoto = (state) => state.auth.user?.photo;
export const selectCurrentPermissions = (state) => state.auth.user?.permissions;
export const selectMustChangePassword = (state) => state.auth.user?.must_change_password;

// Selector para la duración/expiración de la contraseña
export const selectPasswordExpiration = (state) => state.auth.passwordExpiration;