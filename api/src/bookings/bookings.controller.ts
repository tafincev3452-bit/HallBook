import { Controller, Post, Get, Patch, Body, Param, UseGuards, Request } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreatePublicBookingDto } from './dto/create-public-booking.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  @Post('public')
  createPublic(@Body() dto: CreatePublicBookingDto) {
    return this.bookingsService.createPublic(
      dto.tableId,
      dto.guestName,
      dto.guestPhone,
      dto.date,
      dto.guestsCount,
      dto.establishmentId,
    );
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

  @UseGuards(JwtAuthGuard)
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() body: { status: string }, @Request() req: any) {
    return this.bookingsService.updateStatus(id, body.status, req.user.userId);
  }
}
