export class InvalidInvitationError extends Error {
  constructor(message = "Invalid or expired invitation link.") {
    super(message);
    this.name = "InvalidInvitationError";
  }
}
