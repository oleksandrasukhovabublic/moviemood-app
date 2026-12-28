// Помилка з HTTP-статусом. Її ловить errorHandler і перетворює на відповідь { message }.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
