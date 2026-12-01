// src/store/slices/userSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  religion: string | null;
  partnerReligion: string | null;
  eventType: string | null;
  isUserReligionSelected: boolean;
  selectedTasks: { [key: string]: boolean };
  eventDate: string | null;
  attendees: number | null;
  budget: number | null;
  location: string | null;
}

const initialState: UserState = {
  religion: null,
  partnerReligion: null,
  eventType: null,
  isUserReligionSelected: false,
  selectedTasks: {},
  eventDate: null,
  attendees: null,
  budget: null,
  location: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setReligion: (state, action: PayloadAction<string>) => {
      state.religion = action.payload;
    },
    setPartnerReligion: (state, action: PayloadAction<string>) => {
      state.partnerReligion = action.payload;
    },
    setEventType: (state, action: PayloadAction<string>) => {
      state.eventType = action.payload;
    },
    clearReligion: (state) => {
      state.religion = null;
      state.partnerReligion = null;
    },
    setUserReligionSelected: (state, action: PayloadAction<boolean>) => {
      state.isUserReligionSelected = action.payload;
    },
    toggleTask: (state, action: PayloadAction<string>) => {
      const task = action.payload;
      state.selectedTasks[task] = !state.selectedTasks[task];
    },
    setSelectedTasks: (state, action: PayloadAction<{ [key: string]: boolean }>) => {
      state.selectedTasks = action.payload;
    },
    clearSelectedTasks: (state) => {
      state.selectedTasks = {};
    },
    setEventDate: (state, action: PayloadAction<string | null>) => {
      state.eventDate = action.payload;
    },
    clearEventDate: (state) => {
      state.eventDate = null;
    },
    setAttendees: (state, action: PayloadAction<number | null>) => {
      state.attendees = action.payload;
    },
    setBudget: (state, action: PayloadAction<number | null>) => {
      state.budget = action.payload;
    },
    setLocation: (state, action: PayloadAction<string | null>) => {
      state.location = action.payload;
    },
  },
});

export const {
  setReligion,
  setPartnerReligion,
  setEventType,
  clearReligion,
  setUserReligionSelected,
  toggleTask,
  setSelectedTasks,
  clearSelectedTasks,
  setEventDate,
  clearEventDate,
  setAttendees,
  setBudget,
  setLocation,
} = userSlice.actions;
export default userSlice.reducer;
