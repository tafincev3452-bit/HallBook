import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EstablishmentsService {
  constructor(private prisma: PrismaService) {}

  async create(name: string, subdomain: string, userId: string) {
    const establishment = await this.prisma.establishment.create({
      data: {
        name,
        subdomain,
      },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        establishmentId: establishment.id,
        role: 'ESTABLISHMENT_ADMIN',
      },
    });

    return establishment;
  }

  async getBySubdomain(subdomain: string) {
    const establishment = await this.prisma.establishment.findUnique({
      where: { subdomain },
      select: {
        id: true,
        name: true,
        subdomain: true,
        logo: true,
        style: true,
        seasonalFx: true,
        staffDiscount: true,
        isActive: true,
        tables: {
          where: { isActive: true },
          select: { id: true, name: true, x: true, y: true, seats: true },
        },
        promotions: {
          where: { isActive: true },
          select: { id: true, title: true, description: true },
        },
        menuItems: {
          where: { isActive: true },
          select: { id: true, name: true, price: true, category: true },
        },
      },
    });

    if (!establishment || !establishment.isActive) {
      throw new NotFoundException('Заведение не найдено');
    }

    return establishment;
  }
}