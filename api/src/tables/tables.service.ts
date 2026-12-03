import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TablesService {
  constructor(private prisma: PrismaService) {}

  async create(name: string, x: number, y: number, seats: number, adminUserId: string) {
    const admin = await this.prisma.user.findUnique({ where: { id: adminUserId } });
    if (!admin?.establishmentId) throw new ForbiddenException('Нет заведения');

    return this.prisma.table.create({
      data: {
        name,
        x,
        y,
        seats,
        establishmentId: admin.establishmentId,
      },
    });
  }

  async findAll(adminUserId: string) {
    const admin = await this.prisma.user.findUnique({ where: { id: adminUserId } });
    if (!admin?.establishmentId) throw new ForbiddenException('Нет заведения');

    return this.prisma.table.findMany({
      where: { establishmentId: admin.establishmentId },
    });
  }

  async update(id: string, data: { name?: string; seats?: number; x?: number; y?: number }, adminUserId: string) {
    const admin = await this.prisma.user.findUnique({ where: { id: adminUserId } });
    if (!admin?.establishmentId) throw new ForbiddenException('Нет заведения');

    const table = await this.prisma.table.findUnique({ where: { id } });
    if (!table) throw new NotFoundException('Стол не найден');
    if (table.establishmentId !== admin.establishmentId) throw new ForbiddenException('Нет доступа');

    return this.prisma.table.update({ where: { id }, data });
  }

  async remove(id: string, adminUserId: string) {
    const admin = await this.prisma.user.findUnique({ where: { id: adminUserId } });
    if (!admin?.establishmentId) throw new ForbiddenException('Нет заведения');

    const table = await this.prisma.table.findUnique({ where: { id } });
    if (!table) throw new NotFoundException('Стол не найден');
    if (table.establishmentId !== admin.establishmentId) throw new ForbiddenException('Нет доступа');

    return this.prisma.table.delete({ where: { id } });
  }

  async updatePosition(id: string, x: number, y: number, adminUserId: string) {
    return this.update(id, { x, y }, adminUserId);
  }
}
