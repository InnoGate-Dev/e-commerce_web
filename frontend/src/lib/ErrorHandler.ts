

export class ErrorHand extends Error {
  public readonly code: number;
  public readonly detailes: string;
  public readonly ErrName: string;

  constructor(message: string, code: number, errName: string, details?: string) {
    super(message);
    this.name = errName;
    this.code = code;
    this.detailes = details;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ErrorHand);
    }
  }
}


