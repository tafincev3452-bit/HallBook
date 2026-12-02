import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TechCardsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.establishmentId) throw new ForbiddenException('Нет заведения');

    return this.prisma.techCard.create({
      data: {
        establishmentId: user.establishmentId,
        menuItemId: data.menuItemId || null,
        title: data.title,
        ingredients: data.ingredients || [],
        steps: data.steps || [],
        outputWeight: data.outputWeight,
        calories: data.calories,
      },
    });
  }

  async findAll(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.establishmentId) throw new ForbiddenException('Нет заведения');

    return this.prisma.techCard.findMany({
      where: { establishmentId: user.establishmentId },
      include: { menuItem: true },
    });
  }
}