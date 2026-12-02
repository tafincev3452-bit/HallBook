import { Injectable, ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  // Публичная бронь от гостя
  async createPublic(tableId: string, guestName: string, guestPhone: string, date: string, guestsCount: number, establishmentId: string) {
    if (!guestName || !guestPhone || !date || !tableId || !establishmentId) {
      throw new BadRequestException('Заполните все поля');
    }

    const table = await this.prisma.table.findUnique({ where: { id: tableId } });
    if (!table) throw new NotFoundException('Стол не найден');
    if (table.establishmentId !== establishmentId) {
      throw new ForbiddenException('Стол не принадлежит этому заведению');
    }

    return this.prisma.booking.create({
      data: {
        tableId,
        establishmentId,
        guestName,
        guestPhone,
        date: new Date(date),
        guestsCount,
        status: 'pending',
      },
    });
  }

  async create(tableId: string, guestName: string, guestPhone: string, date: string, guestsCount: number, adminUserId: string) {
    const admin = await this.prisma.user.findUnique({ where: { id: adminUserId } });
    if (!admin?.establishmentId) throw new ForbiddenException('Нет заведения');

    const table = await this.prisma.table.findUnique({ where: { id: tableId } });
    if (!table) throw new NotFoundException('Стол не найден');
    if (table.establishmentId !== admin.establishmentId) {
      throw new ForbiddenException('Стол не принадлежит вашему заведению');
    }

    return this.prisma.booking.create({
      data: {
        tableId,
        establishmentId: admin.establishmentId,
        guestName,
        guestPhone,
        date: new Date(date),
        guestsCount,
        status: 'pending',
      },
    });
  }

  async findAll(adminUserId: string) {
    const admin = await this.prisma.user.findUnique({ where: { id: adminUserId } });
    if (!admin?.establishmentId) throw new ForbiddenException('Нет заведения');

    return this.prisma.booking.findMany({
      where: { establishmentId: admin.establishmentId },
      include: { table: true },
    });
  }
}