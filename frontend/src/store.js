
import { configureStore, createSlice } from '@reduxjs/toolkit';

const formSlice = createSlice({
  name: 'interactionForm',
  initialState: {
    hcpName: '',
    interactionType: 'Meeting',
    topicsDiscussed: '',
    sentiment: 'Neutral',
    chatHistory: [],
  },
  reducers: {
    updateField: (state, action) => {
      state[action.payload.field] = action.payload.value;
    },
    addChatMessage: (state, action) => {
      state.chatHistory.push(action.payload);
    }
  }
});

export const { updateField, addChatMessage } = formSlice.actions;
export const store = configureStore({ reducer: { form: formSlice.reducer } });