// A small error type so routes can say "this is a 400/404" clearly.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
