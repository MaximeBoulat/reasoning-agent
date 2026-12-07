import type { Project, TabType } from '/Shared/Models';
import { button, element } from '/Website/src/Common/DOM';
import { projectStore, selectedProject } from '/Website/src/Common/Store/ProjectStore';
import { EventsView } from './Children/EventsView/EventsView';
import { SettingsView } from './Children/SettingsView/SettingsView';

export class ProjectDetail {

    element: HTMLDivElement;
    private events: EventsView;
    private settings: SettingsView;
    private tabs: Record<TabType, HTMLButtonElement>;
    private unsubscribe: () => void;

    constructor(project: Project, onDelete: () => void) {

        // Build the view

        const events = new EventsView(project.id);
        const settings = new SettingsView(onDelete);
        const tabs = { events: button('Event management', 'tab'), settings: button('Project settings', 'tab') };
        const bar = element('div', 'tabBar');
        bar.setAttribute('role', 'tablist');
        bar.setAttribute('aria-label', 'Project sections');
        bar.append(tabs.events, tabs.settings);
        const content = element('div', 'tabbedContentContainer');
        content.append(events.element, settings.element);
        const title = element('div', 'tabbedDetailViewTitle', project.name);
        this.element = element('div', 'tabbedDetailView');
        this.element.append(title, bar, content);
        this.events = events;
        this.settings = settings;
        this.tabs = tabs;

        // Configure the buttons

        const panels = { events: events.element, settings: settings.element };
        for (const id of ['events', 'settings'] as const) {
            tabs[id].id = project.id + '-' + id + '-tab';
            tabs[id].setAttribute('role', 'tab');
            tabs[id].setAttribute('aria-controls', project.id + '-' + id);
            panels[id].id = project.id + '-' + id;
            panels[id].setAttribute('role', 'tabpanel');
            panels[id].setAttribute('aria-labelledby', tabs[id].id);
            tabs[id].addEventListener('click', () => projectStore.getState().selectTab(id));
            tabs[id].addEventListener('keydown', event => {
                if (event.key == 'ArrowLeft' || event.key == 'ArrowRight') {
                    event.preventDefault();
                    const next = id == 'events' ? 'settings' : 'events';
                    projectStore.getState().selectTab(next);
                    tabs[next].focus();
                }
            });
        }

        // Subscribe to state updates

        this.unsubscribe = projectStore.subscribe(state => {
            const selected = selectedProject(state);
            if (selected?.id == project.id) {
                title.textContent = selected.name;
                this.selectTab(state.selectedTab);
            }
        });

        // Set initial state

        this.selectTab(projectStore.getState().selectedTab);

    }

    private selectTab(id: TabType): void {
        this.events.element.hidden = id != 'events';
        this.settings.element.hidden = id != 'settings';
        for (const tab of ['events', 'settings'] as const) {
            this.tabs[tab].classList.toggle('selected', tab == id);
            this.tabs[tab].setAttribute('aria-selected', String(tab == id));
            this.tabs[tab].tabIndex = tab == id ? 0 : -1;
        }
    }

    cleanup(): void {
        this.unsubscribe();
        this.events.cleanup();
    }
}
