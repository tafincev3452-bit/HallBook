import { Controller, Post, Get, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { TechCardsService } from './tech-cards.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('tech-cards')
export class TechCardsController {
  constructor(private techCardsService: TechCardsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: any, @Request() req: any) {
    return this.techCardsService.create(body, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Request() req: any) {
    return this.techCardsService.findAll(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.techCardsService.remove(id, req.user.userId);
  }
}
