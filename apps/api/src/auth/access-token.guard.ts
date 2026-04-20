import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiException } from '../shared/api-exception';
import { TokenService } from './token.service';

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(private readonly tokenService: TokenService) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<
      Request & {
        auth?: {
          userId: string;
          email: string;
        };
      }
    >();
    const authorization = request.header('authorization');

    if (!authorization?.startsWith('Bearer ')) {
      throw new ApiException(
        HttpStatus.UNAUTHORIZED,
        'UNAUTHORIZED',
        'Authorization credentials are required',
      );
    }

    const token = authorization.slice('Bearer '.length).trim();
    const payload = this.tokenService.verifyAccessToken(token);

    if (!payload) {
      throw new ApiException(
        HttpStatus.UNAUTHORIZED,
        'UNAUTHORIZED',
        'Authorization credentials are invalid or expired',
      );
    }

    request.auth = {
      userId: payload.sub,
      email: payload.email,
    };

    return true;
  }
}
