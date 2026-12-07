import { createStore } from 'zustand/vanilla';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Event } from '/Shared/Models';
import { UIState } from './UIState';

export interface EventState {
    list: UIState<Event[]>;
    setList: (list: UIState<Event[]>) => void;
}

export const eventStore = createStore<EventState>()(subscribeWithSelector((set) => ({
    list: UIState.loading<Event[]>(),
    setList: (list) => set({ list })
})));
