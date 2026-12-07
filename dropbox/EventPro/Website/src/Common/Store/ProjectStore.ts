import { createStore } from 'zustand/vanilla';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Project, TabType } from '/Shared/Models';
import { UIState, UIStateType } from './UIState';

export interface ProjectState {
    list: UIState<Project[]>;
    selectedId: string | undefined;
    selectedTab: TabType;
    setList: (list: UIState<Project[]>) => void;
    selectProject: (id: string) => void;
    selectTab: (tab: TabType) => void;
}

export const projectStore = createStore<ProjectState>()(subscribeWithSelector((set, get) => ({
    list: UIState.loading<Project[]>(),
    selectedId: undefined,
    selectedTab: 'events',

    setList: (list) => {
        const state = get();
        const selectedId = list.stateType == UIStateType.READY && !list.data!.some(project => project.id == state.selectedId)
            ? undefined : state.selectedId;
        set({ list, selectedId });
    },

    selectProject: (id) => set({ selectedId: id, selectedTab: 'events' }),

    selectTab: (tab) => set({ selectedTab: tab })
})));

export function selectedProject(state: ProjectState): Project | undefined {
    return state.list.stateType == UIStateType.READY ? state.list.data!.find(project => project.id == state.selectedId) : undefined;
}
