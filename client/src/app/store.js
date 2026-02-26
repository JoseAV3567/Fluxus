import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { apiSlice, apiSliceWithRefresh } from "../api/apiSlice";
import auth from "./states/auth";
import meta from "./states/meta";
import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore, PURGE } from "redux-persist";

const persistConfig = {
  key: "root",
  storage,
};

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    [apiSliceWithRefresh.reducerPath]: apiSliceWithRefresh.reducer,
    auth: persistReducer(persistConfig, auth),
    meta,
  },
  extraReducers: (builder) => {
    builder.addCase(PURGE, (state) => {
      storage.removeAll("root");
    });
  },
  middleware: (gDM) =>
    gDM({
      thunk: {
        extraArgument: apiSlice.middleware,
      },
      serializableCheck: false,
    }).concat([apiSlice.middleware, apiSliceWithRefresh.middleware]),
  devTools: true,
});

setupListeners(store.dispatch);

export const persistor = persistStore(store);
