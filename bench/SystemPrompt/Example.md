```mermaid
stateDiagram-v2
    [*] --> ProjectListView: application opened

    ProjectListView: **Project management**<br/><br/>**UI Presentation**<br/>• Display project list<br/><br/>**Operations**<br/>• Create new project<br/>• Select project
  
    ProjectDetail: **Project detail**<br/><br/>**UI Presentation**<br/>• Display tabs<br/><br/>**Operations**<br/>• Switch tabs

    ProjectDetailExploded: Exploded
    state ProjectDetailExploded {
        EventsView: **Events View**<br/><br/>**UI Presentation**<br/>• Display event list<br/><br/>**Operations**<br/>• Create event<br/>• Delete event

        SettingsView: **Settings View**<br/><br/>**UI Presentation**<br/>• Display project settings<br/><br/>**Operations**<br/>• Delete project

        [*] --> EventsView: default view
        [*] --> SettingsView: tab clicked
    }

    ProjectListView --> ProjectDetail: project selected

    ProjectDetail --> ProjectDetailExploded: explode
```
