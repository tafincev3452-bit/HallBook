import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getPublicCard(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        photo: true,
        position: true,
        establishmentId: true,
      },
    });
    if (!user) throw new NotFoundException('Сотрудник не найден');
    return user;
  }

  async getMe(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        photo: true,
        role: true,
        position: true,
        tipLink: true,
        establishmentId: true,
      },
    });
  }
}