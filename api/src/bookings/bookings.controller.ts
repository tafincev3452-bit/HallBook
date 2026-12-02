import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('bookings')
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  // Публичная бронь от гостя (без авторизации)
  @Post('public')
  createPublic(@Body() body: { tableId: string; guestName: string; guestPhone: string; date: string; guestsCount: number; establishmentId: string }) {
    return this.bookingsService.createPublic(body.tableId, body.guestName, body.guestPhone, body.date, body.guestsCount, body.establishmentId);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: any, @Request() req: any) {
    return this.bookingsService.create(body.tableId, body.guestName, body.guestPhone, body.date, body.guestsCount, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Request() req: any) {
    return this.bookingsService.findAll(req.user.userId);
  }
}