import { button, element } from '/Website/src/Common/DOM';
import { UIState, UIStateType } from '/Website/src/Common/Store/UIState';

export class ModalForm {

    form: HTMLFormElement;
    overlay: HTMLDivElement;
    closeButton: HTMLButtonElement;
    errorText: HTMLParagraphElement;
    element: HTMLDivElement;

    constructor(embed: HTMLFormElement, formTitle: string) {

        // Modal body

        const errorText = element('p', 'modalStatus');
        errorText.setAttribute('role', 'alert');

        const modalBody = element('div', 'modal-body');
        modalBody.append(embed, errorText);

        // Header

        const title = element('h2', '', formTitle);
        title.id = 'modal-' + crypto.randomUUID();

        const closeButton = button('', 'btn-close');
        closeButton.setAttribute('aria-label', 'Close');

        const modalHeader = element('div', 'modal-header');
        modalHeader.append(title, closeButton);

        // Overlay

        const overlay = element('div', 'spinnerOverlay', 'Working…');

        // Modal content

        const modalContent = element('div', 'modal-content');
        modalContent.append(modalHeader, modalBody, overlay);

        // Modal dialog

        const modalDialog = element('div', 'modal-dialog');
        modalDialog.append(modalContent);

        // Modal

        const modal = element('div', 'modal');
        modal.tabIndex = -1;
        modal.setAttribute('aria-labelledby', title.id);
        modal.append(modalDialog);

        this.form = embed;
        this.overlay = overlay;
        this.closeButton = closeButton;
        this.errorText = errorText;
        this.element = modal;

        // Set initial state

        this.updateState(UIState.ready(undefined));

    }

    updateState(state: UIState<undefined>): void {

        switch (state.stateType) {

            case UIStateType.READY:

                this.overlay.style.display = 'none';
                this.errorText.textContent = '';

                break;

            case UIStateType.LOADING:

                this.overlay.style.display = 'flex';
                this.errorText.textContent = '';

                break;

            case UIStateType.ERROR:

                this.overlay.style.display = 'none';
                this.errorText.textContent = state.message!;

                break;

        }

    }

}
