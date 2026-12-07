import type { Event, EventCreationDetails } from '/Shared/Models';
import { request } from '/Website/src/Common/Services/HttpClient';
import { eventStore } from '/Website/src/Common/Store/EventStore';
import { errorMessage, UIState } from '/Website/src/Common/Store/UIState';

export class EventsService {
    async getEvents(projectId: string): Promise<void> {
        eventStore.getState().setList(UIState.loading());
        try {
            const events = await request<Event[]>('/t1/Events/' + encodeURIComponent(projectId));
            eventStore.getState().setList(UIState.ready(events));
        } catch (error) {
            eventStore.getState().setList(UIState.error(errorMessage(error)));
        }
    }

    async createEvent(projectId: string, details: EventCreationDetails): Promise<void> {
        await request<Event>('/t1/Events', 'POST', { projectId, ...details });
        await this.getEvents(projectId);
    }

    async deleteEvent(projectId: string, id: string): Promise<void> {
        await request('/t1/Events/' + encodeURIComponent(id), 'DELETE');
        await this.getEvents(projectId);
    }
}
