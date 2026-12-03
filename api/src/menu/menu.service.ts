import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MenuService {
  constructor(private prisma: PrismaService) {}

  async create(name: string, price: number, category: string, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.establishmentId) throw new ForbiddenException('У вас нет заведения');

    return this.prisma.menuItem.create({
      data: {
        name,
        price,
        category,
        establishmentId: user.establishmentId,
      },
    });
  }

  async findAll(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.establishmentId) throw new ForbiddenException('У вас нет заведения');

    return this.prisma.menuItem.findMany({
      where: { establishmentId: user.establishmentId },
    });
  }

  async update(id: string, data: { name?: string; price?: number; category?: string; isActive?: boolean }, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.establishmentId) throw new ForbiddenException('У вас нет заведения');

    const item = await this.prisma.menuItem.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Позиция не найдена');
    if (item.establishmentId !== user.establishmentId) throw new ForbiddenException('Нет доступа');

    return this.prisma.menuItem.update({ where: { id }, data });
  }

  async remove(id: string, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.establishmentId) throw new ForbiddenException('У вас нет заведения');

    const item = await this.prisma.menuItem.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Позиция не найдена');
    if (item.establishmentId !== user.establishmentId) throw new ForbiddenException('Нет доступа');

    return this.prisma.menuItem.delete({ where: { id } });
  }
}
