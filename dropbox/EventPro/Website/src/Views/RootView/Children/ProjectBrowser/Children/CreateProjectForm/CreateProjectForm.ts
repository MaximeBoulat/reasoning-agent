import type { ProjectCreationDetails } from '/Shared/Models';
import { button, element } from '/Website/src/Common/DOM';

export class CreateProjectForm {

    element: HTMLFormElement;
    private name: HTMLInputElement;

    constructor() {

        // Build the view

        const name = element('input');
        name.name = 'projectName';
        name.placeholder = 'Project name';
        name.setAttribute('aria-label', 'Project name');
        name.required = true;
        name.maxLength = 100;
        const create = button('Create');
        create.type = 'submit';
        this.element = element('form', 'modalForm createProjectForm');
        this.element.append(name, create);
        this.name = name;

    }

    details(): ProjectCreationDetails {
        return { name: this.name.value };
    }
}
