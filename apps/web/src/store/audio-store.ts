"use client";

import { create } from "zustand";

interface AudioStore {
  currentlyPlaying: number | null;
  setCurrentlyPlaying: (id: number | null) => void;
}

export const useAudioStore = create<AudioStore>((set) => ({
  currentlyPlaying: null,
  setCurrentlyPlaying: (id) => set({ currentlyPlaying: id }),
}));
