import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { PublicService } from './public.service';

@Controller('public')
export class PublicController {
  constructor(private publicService: PublicService) {}

  @Get(':subdomain')
  getEstablishment(@Param('subdomain') subdomain: string) {
    return this.publicService.getEstablishment(subdomain);
  }

  @Get(':subdomain/menu')
  getMenu(@Param('subdomain') subdomain: string) {
    return this.publicService.getMenu(subdomain);
  }

  @Get(':subdomain/promotions')
  getPromotions(@Param('subdomain') subdomain: string) {
    return this.publicService.getPromotions(subdomain);
  }

  @Get(':subdomain/tables')
  getTables(@Param('subdomain') subdomain: string) {
    return this.publicService.getTables(subdomain);
  }

  @Get(':subdomain/shifts')
  getShifts(@Param('subdomain') subdomain: string) {
    return this.publicService.getTodayShifts(subdomain);
  }

  @Post(':subdomain/bookings')
  createBooking(
    @Param('subdomain') subdomain: string,
    @Body() body: { tableId: string; guestName: string; guestPhone: string; date: string; guestsCount: number },
  ) {
    return this.publicService.createBooking(subdomain, body);
  }
}
