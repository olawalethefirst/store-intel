import { ValidationError } from '@nestjs/common';
import { LoginDto } from '../../auth/dto/login.dto';
import {
  createApiValidationPipe,
  flattenValidationErrors,
} from './api-validation';
import { ApiException } from '../api-exception';

describe('api validation helpers', () => {
  it('flattens nested validation errors into field-path issues', () => {
    const errors: ValidationError[] = [
      {
        property: 'profile',
        constraints: undefined,
        children: [
          {
            property: 'email',
            constraints: {
              isEmail: 'email must be an email',
            },
            children: [],
          } as ValidationError,
        ],
      } as ValidationError,
    ];

    expect(flattenValidationErrors(errors)).toEqual([
      {
        field: 'profile.email',
        issue: 'email must be an email',
      },
    ]);
  });

  it('returns the contract validation envelope for invalid login payloads', async () => {
    const pipe = createApiValidationPipe();

    try {
      await pipe.transform(
        {
          email: 'not-an-email',
          password: '',
          extra: true,
        },
        {
          type: 'body',
          metatype: LoginDto,
          data: '',
        },
      );

      throw new Error('Expected validation to fail');
    } catch (error: unknown) {
      expect(error).toBeInstanceOf(ApiException);

      const response = (error as ApiException).getResponse() as {
        error: {
          code: string;
          message: string;
          details: {
            fields: Array<{ field: string; issue: string }>;
          };
        };
      };

      expect(response.error.code).toBe('VALIDATION_ERROR');
      expect(response.error.message).toBe('Request validation failed');
      expect(response.error.details.fields).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: 'email' }),
          expect.objectContaining({ field: 'password' }),
          expect.objectContaining({ field: 'extra' }),
        ]),
      );
    }
  });
});
