import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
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

  async checkStaffDiscount(userId: string, establishmentId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, position: true, establishmentId: true },
    });
    if (!user) throw new NotFoundException('Сотрудник не найден');

    const establishment = await this.prisma.establishment.findUnique({
      where: { id: establishmentId },
      select: { id: true, name: true, staffDiscount: true },
    });
    if (!establishment) throw new NotFoundException('Заведение не найдено');

    const isNetworkStaff = !!user.establishmentId && user.establishmentId !== establishmentId;

    return {
      user: {
        id: user.id,
        name: user.name,
        position: user.position,
      },
      establishment: {
        id: establishment.id,
        name: establishment.name,
      },
      eligible: isNetworkStaff,
      discount: isNetworkStaff ? establishment.staffDiscount : null,
    };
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

  async getStaff(adminUserId: string) {
    const admin = await this.prisma.user.findUnique({ where: { id: adminUserId } });
    if (!admin?.establishmentId) throw new ForbiddenException('Нет заведения');

    return this.prisma.user.findMany({
      where: { establishmentId: admin.establishmentId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        position: true,
      },
    });
  }
}
