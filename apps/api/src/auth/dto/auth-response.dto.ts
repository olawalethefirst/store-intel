import { ApiProperty } from '@nestjs/swagger';

export class AuthTokenDto {
  @ApiProperty({
    type: String,
    example: 'jwt-access-token',
  })
  accessToken!: string;

  @ApiProperty({
    type: String,
    example: 'Bearer',
  })
  tokenType!: string;

  @ApiProperty({
    type: Number,
    example: 900,
  })
  expiresIn!: number;
}

export class AuthUserDto {
  @ApiProperty({
    type: String,
    example: 'usr_123',
  })
  id!: string;

  @ApiProperty({
    type: String,
    example: 'manager@example.com',
  })
  email!: string;

  @ApiProperty({
    type: String,
    example: 'Store',
  })
  firstName!: string;

  @ApiProperty({
    type: String,
    example: 'Manager',
  })
  lastName!: string;
}

export class AuthStoreDto {
  @ApiProperty({
    type: String,
    example: 'st_123',
  })
  id!: string;

  @ApiProperty({
    type: String,
    example: 'Ikeja Branch',
  })
  name!: string;

  @ApiProperty({
    type: String,
    example: 'NGN',
  })
  defaultCurrency!: string;

  @ApiProperty({
    type: String,
    example: 'Africa/Lagos',
  })
  timezone!: string;
}

export class LoginResponseDataDto extends AuthTokenDto {
  @ApiProperty({
    type: AuthUserDto,
  })
  user!: AuthUserDto;

  @ApiProperty({
    type: [AuthStoreDto],
  })
  stores!: AuthStoreDto[];
}

export class LoginResponseDto {
  @ApiProperty({
    type: LoginResponseDataDto,
  })
  data!: LoginResponseDataDto;
}

export class RefreshResponseDto {
  @ApiProperty({
    type: AuthTokenDto,
  })
  data!: AuthTokenDto;
}

export class LogoutResponseDataDto {
  @ApiProperty({
    type: Boolean,
    example: true,
  })
  loggedOut!: boolean;
}

export class LogoutResponseDto {
  @ApiProperty({
    type: LogoutResponseDataDto,
  })
  data!: LogoutResponseDataDto;
}
