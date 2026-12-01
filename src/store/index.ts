// src/store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import eventSlice from './slices/eventSlice';
import userSlice from './slices/userSlice';

export const store = configureStore({
  reducer: {
    user: userSlice,
    event: eventSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;