import { HttpStatus, ValidationError, ValidationPipe } from '@nestjs/common';
import { ApiException } from '../api-exception';

const REJECT_UNKNOWN_BODY_FIELDS = true;

export function createApiValidationPipe() {
  return new ValidationPipe({
    // Nest requires whitelist mode to detect non-decorated properties.
    // The API policy decision is to reject unknown top-level body fields.
    whitelist: REJECT_UNKNOWN_BODY_FIELDS,
    forbidNonWhitelisted: REJECT_UNKNOWN_BODY_FIELDS,
    exceptionFactory: (errors: ValidationError[]) =>
      new ApiException(
        HttpStatus.BAD_REQUEST,
        'VALIDATION_ERROR',
        'Request validation failed',
        {
          fields: flattenValidationErrors(errors),
        },
      ),
  });
}

export function flattenValidationErrors(
  errors: ValidationError[],
  parentPath?: string,
): Array<{ field: string; issue: string }> {
  return errors.flatMap((error) => {
    const field = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;
    const issues =
      error.constraints === undefined
        ? []
        : Object.values(error.constraints).map((issue) => ({
            field,
            issue,
          }));

    if (!error.children || error.children.length === 0) {
      return issues;
    }

    return [...issues, ...flattenValidationErrors(error.children, field)];
  });
}
