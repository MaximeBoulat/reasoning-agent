export async function request<T>(url: string, method = 'GET', body?: object): Promise<T> {
    const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Dbendpoint': 'local' },
        body: body ? JSON.stringify(body) : undefined
    });
    if (!response.ok) {
        const error: { message: string } = await response.json();
        throw new Error(error.message);
    }
    return response.json();
}
