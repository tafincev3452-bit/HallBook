import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  // Публичная карточка сотрудника (для скидки в других заведениях)
  @Get('card/:id')
  getPublicCard(@Param('id') id: string) {
    return this.usersService.getPublicCard(id);
  }

  // Проверка скидки для сотрудника в конкретном заведении
  @Get('discount/:userId/:establishmentId')
  checkDiscount(@Param('userId') userId: string, @Param('establishmentId') establishmentId: string) {
    return this.usersService.checkStaffDiscount(userId, establishmentId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getMe(@Request() req: any) {
    return this.usersService.getMe(req.user.userId);
  }
}