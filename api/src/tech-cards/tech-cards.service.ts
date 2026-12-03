import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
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

  async remove(id: string, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.establishmentId) throw new ForbiddenException('Нет заведения');

    const card = await this.prisma.techCard.findUnique({ where: { id } });
    if (!card) throw new NotFoundException('Техкарта не найдена');
    if (card.establishmentId !== user.establishmentId) throw new ForbiddenException('Нет доступа');

    return this.prisma.techCard.delete({ where: { id } });
  }
}
