import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PublicService {
  constructor(private prisma: PrismaService) {}

  async getEstablishment(subdomain: string) {
    const est = await this.prisma.establishment.findUnique({
      where: { subdomain },
    });
    if (!est || !est.isActive) throw new NotFoundException('Заведение не найдено');
    return {
      id: est.id,
      name: est.name,
      logo: est.logo,
      style: est.style,
      seasonalFx: est.seasonalFx,
    };
  }

  async getMenu(subdomain: string) {
    const est = await this.getEstablishment(subdomain);
    return this.prisma.menuItem.findMany({
      where: { establishmentId: est.id, isActive: true },
      orderBy: { category: 'asc' },
    });
  }

  async getPromotions(subdomain: string) {
    const est = await this.getEstablishment(subdomain);
    return this.prisma.promotion.findMany({
      where: { establishmentId: est.id, isActive: true },
    });
  }

  async getTables(subdomain: string) {
    const est = await this.getEstablishment(subdomain);
    return this.prisma.table.findMany({
      where: { establishmentId: est.id, isActive: true },
    });
  }

  async getTodayShifts(subdomain: string) {
    const est = await this.getEstablishment(subdomain);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.prisma.shift.findMany({
      where: {
        establishmentId: est.id,
        date: { gte: today, lt: tomorrow },
      },
      include: {
        user: { select: { name: true, position: true, photo: true } },
      },
    });
  }

  async createBooking(subdomain: string, data: { tableId: string; guestName: string; guestPhone: string; date: string; guestsCount: number }) {
    const est = await this.getEstablishment(subdomain);
    return this.prisma.booking.create({
      data: {
        tableId: data.tableId,
        establishmentId: est.id,
        guestName: data.guestName,
        guestPhone: data.guestPhone,
        date: new Date(data.date),
        guestsCount: data.guestsCount,
        status: 'pending',
      },
    });
  }
}
