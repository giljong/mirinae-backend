import { Controller, Get, Query } from '@nestjs/common';
import { privacyService } from './privacy.service';

@Controller('privacy')
export class privacyController {
  constructor(private readonly privacyService: privacyService) {}
  @Get()
  async postPersonalInfo(
    @Query('info') info: string,
    @Query('agree') agree: boolean,
  ) {
    return this.privacyService.postPersonalInfo(info, agree);
  }
}
