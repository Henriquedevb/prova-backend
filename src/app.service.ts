import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  health(): string {
    return 'HealthCheck: OK';
  }
}
