export class ValidationError extends Error {
  public readonly statusCode: number;
  public readonly errorType: string;

  constructor(
    message: string,
    statusCode: number = 400,
    errorType: string = "VALIDATION_ERROR",
  ) {
    super(message);
    this.name = "ValidationError";
    this.statusCode = statusCode;
    this.errorType = errorType;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ValidationError);
    }
  }
}

export class RequiredFieldError extends ValidationError {
  constructor(fields: string[]) {
    super(
      `Missing required fields: ${fields.join(", ")}`,
      400,
      "REQUIRED_FIELD_ERROR",
    );
    this.name = "RequiredFieldError";
  }
}

export class DateValidationError extends ValidationError {
  constructor(message: string) {
    super(message, 400, "DATE_VALIDATION_ERROR");
    this.name = "DateValidationError";
  }
}

export class BusinessRuleError extends ValidationError {
  constructor(message: string) {
    super(message, 400, "BUSINESS_RULE_ERROR");
    this.name = "BusinessRuleError";
  }
}

export class ResourceNotFoundError extends ValidationError {
  constructor(resource: string) {
    super(`${resource} not found`, 404, "RESOURCE_NOT_FOUND_ERROR");
    this.name = "ResourceNotFoundError";
  }
}

export class ConflictError extends ValidationError {
  constructor(message: string) {
    super(message, 409, "CONFLICT_ERROR");
    this.name = "ConflictError";
  }
}
