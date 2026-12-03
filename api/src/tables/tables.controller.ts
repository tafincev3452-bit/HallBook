import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { TablesService } from './tables.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTablePositionDto } from './dto/update-table-position.dto';

@Controller('tables')
export class TablesController {
  constructor(private tablesService: TablesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateTableDto, @Request() req: any) {
    return this.tablesService.create(dto.name, dto.x, dto.y, dto.seats, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Request() req: any) {
    return this.tablesService.findAll(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any, @Request() req: any) {
    return this.tablesService.update(id, body, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.tablesService.remove(id, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/position')
  updatePosition(@Param('id') id: string, @Body() dto: UpdateTablePositionDto, @Request() req: any) {
    return this.tablesService.updatePosition(id, dto.x, dto.y, req.user.userId);
  }
}
