export class HttpError extends Error {
    constructor(status: number) {
        super(`API-et svarte med status ${status}`);
        this.name = "HttpError";
    }
}

export class UnauthorizedError extends HttpError {
    constructor(status: number) {
        super(status);
        this.name = "UnauthorizedError";
    }
}
