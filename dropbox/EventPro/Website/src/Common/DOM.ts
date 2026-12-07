export function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

export function button(text: string, className = 'actionButton'): HTMLButtonElement {
    const node = element('button', className, text);
    node.type = 'button';
    return node;
}
