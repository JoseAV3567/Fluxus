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
      if (state.user) {
        state.user.photo = action.payload;
      }
    },
    // 💡 NUEVO: Acción para actualizar la bandera sin recargar la página
    setMustChangePassword: (state, action) => {
      if (state.user) {
        state.user.must_change_password = action.payload;
      }
    },
  },
});

// 💡 Exportamos la nueva acción
export const { setCredentials, logOut, isLogin, setPhoto, setMustChangePassword } = authSlice.actions;

export default authSlice.reducer;

// Selectores existentes
export const selectCurrentUser = (state) => state.auth.user;
export const selectCurrentRole = (state) => state.auth.user?.roles;
export const selectCurrentLogin = (state) => state.auth.isLogin;
export const selectCurrentToken = (state) => state.auth.token;
export const selectCurrentPhoto = (state) => state.auth.user?.photo;
export const selectCurrentPermissions = (state) => state.auth.user?.permissions;
export const selectMustChangePassword = (state) => state.auth.user?.must_change_password;