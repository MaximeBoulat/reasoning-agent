export type TabType = 'events' | 'settings';

export interface Project {
    id: string;
    name: string;
    createdAt: string;
}

export interface ProjectCreationDetails {
    name: string;
}

export interface Event {
    id: string;
    projectId: string;
    name: string;
    date: string;
    createdAt: string;
}

export interface EventCreationDetails {
    name: string;
    date: string;
}
