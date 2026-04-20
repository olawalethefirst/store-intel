import {
  Body,
  Controller,
  Headers,
  HttpCode,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { AUTH_COOKIE_NAME } from './auth.constants';
import { getCookieValue } from './cookie.utils';
import { AccessTokenGuard } from './access-token.guard';
import { CurrentUser } from './current-user.decorator';
import { LoginDto } from './dto/login.dto';
import {
  LoginResponseDto,
  LogoutResponseDto,
  RefreshResponseDto,
} from './dto/auth-response.dto';

@ApiTags('Authentication')
@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('auth/login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Authenticate a manager and issue a session' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({ type: LoginResponseDto })
  login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.authService.login(body, response);
  }

  @Post('auth/refresh')
  @HttpCode(200)
  @ApiOperation({ summary: 'Refresh an authenticated session' })
  @ApiBody({
    schema: {
      type: 'object',
      additionalProperties: false,
    },
  })
  @ApiOkResponse({ type: RefreshResponseDto })
  refresh(
    @Headers('cookie') cookieHeader: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.authService.refresh(
      getCookieValue(cookieHeader, AUTH_COOKIE_NAME),
      response,
    );
  }

  @UseGuards(AccessTokenGuard)
  @Post('auth/logout')
  @HttpCode(200)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Log out and clear the refresh-token cookie' })
  @ApiBody({
    schema: {
      type: 'object',
      additionalProperties: false,
    },
  })
  @ApiOkResponse({ type: LogoutResponseDto })
  logout(
    @CurrentUser() user: { userId: string },
    @Headers('cookie') cookieHeader: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.authService.logout(
      user.userId,
      getCookieValue(cookieHeader, AUTH_COOKIE_NAME),
      response,
    );
  }
}
