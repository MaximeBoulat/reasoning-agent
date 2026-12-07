export class HttpError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

export function textField(body: Record<string, unknown>, name: string): string {
    const value = body[name];
    if (typeof value != 'string') {
        throw new HttpError(400, `Missing ${name}`);
    }
    return value;
}
