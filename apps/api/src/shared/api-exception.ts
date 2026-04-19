import { HttpException, HttpStatus } from '@nestjs/common';

type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export class ApiException extends HttpException {
  constructor(
    status: HttpStatus,
    code: string,
    message: string,
    details?: unknown,
  ) {
    const body: ApiErrorBody = {
      error: {
        code,
        message,
      },
    };

    if (details !== undefined) {
      body.error.details = details;
    }

    super(body, status);
  }
}
