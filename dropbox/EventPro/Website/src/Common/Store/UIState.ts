export enum UIStateType {
    LOADING,
    READY,
    ERROR
}

export class UIState<T> {

    stateType: UIStateType;
    data?: T;
    message?: string;

    constructor(
        stateType: UIStateType,
        data?: T,
        message?: string
    ) {

        this.stateType = stateType;
        this.data = data;
        this.message = message;

    }

    static loading<T>() {

        return new UIState<T>(UIStateType.LOADING, undefined, undefined);

    }

    static ready<T>(data: T) {

        return new UIState(UIStateType.READY, data, undefined);

    }

    static error<T>(message: string) {

        return new UIState<T>(UIStateType.ERROR, undefined, message);

    }

}

export function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'The request could not be completed';
}
