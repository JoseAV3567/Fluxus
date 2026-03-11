import { apiSlice } from "../api/apiSlice";

export const authApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: "/login/",
        method: "POST",
        body: { ...credentials },
      }),
    }),
    // 1. Enviar el correo para solicitar el enlace
    passwordReset: builder.mutation({
      query: (email) => ({
        url: "/password_reset/",
        method: "POST",
        body: { email },
      }),
    }),
    // 2. Enviar la nueva contraseña junto con el token
    passwordResetConfirm: builder.mutation({
      query: ({ token, password }) => ({
        url: "/password_reset/confirm/",
        method: "POST",
        body: { token, password },
      }),
    }),
    // 3. (Opcional) Validar que el token aún sirve antes de mostrar el formulario
    passwordResetValidateToken: builder.mutation({
      query: (token) => ({
        url: "/password_reset/validate_token/",
        method: "POST",
        body: { token },
      }),
    }),
  }),
  overrideExisting: false,
});

// Exportamos los hooks generados automáticamente por RTK Query
export const {
  useLoginMutation,
  usePasswordResetMutation,
  usePasswordResetConfirmMutation,
  usePasswordResetValidateTokenMutation,
} = authApiSlice;
