import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    type: String,
    example: 'manager@example.com',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    type: String,
    example: 'password123',
  })
  @IsString()
  @IsNotEmpty()
  password!: string;
}
