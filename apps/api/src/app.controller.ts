import { Controller, Get } from '@nestjs/common';

@Controller('internal')
export class AppController {
  @Get('health')
  getHealth() {
    return {
      service: 'api',
      status: 'ok',
    };
  }
}
