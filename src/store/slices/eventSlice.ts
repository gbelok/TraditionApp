// src/store/slices/eventSlice.ts
import { createSlice } from '@reduxjs/toolkit';

interface EventState {
  // Add event-related state here in the future
}

const initialState: EventState = {};

const eventSlice = createSlice({
  name: 'event',
  initialState,
  reducers: {
    // Add event-related actions here in the future
  },
});

export default eventSlice.reducer;
