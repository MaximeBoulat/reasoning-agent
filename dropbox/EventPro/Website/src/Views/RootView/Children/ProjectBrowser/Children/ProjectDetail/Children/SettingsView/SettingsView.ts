import { button, element } from '/Website/src/Common/DOM';
import './SettingsView.css';

export class SettingsView {

    element: HTMLDivElement;

    constructor(onDelete: () => void) {

        // Build the view

        const remove = button('Delete project', 'actionButton destructive');
        const actions = element('div', 'settingsSection');
        const actionRow = element('div', 'settingsRow');
        actionRow.append(remove);
        actions.append(element('div', 'settingsSectionHeader', 'Actions'), actionRow);
        this.element = element('div', 'settingsView');
        this.element.append(actions);

        // Configure the buttons

        remove.addEventListener('click', onDelete);

    }
}
