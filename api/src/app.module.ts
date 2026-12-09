import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { EstablishmentsModule } from './establishments/establishments.module';
import { TablesModule } from './tables/tables.module';
import { BookingsModule } from './bookings/bookings.module';
import { MenuModule } from './menu/menu.module';
import { PromotionsModule } from './promotions/promotions.module';
import { HookahModule } from './hookah/hookah.module';
import { ShiftsModule } from './shifts/shifts.module';
import { UsersModule } from './users/users.module';
import { TechCardsModule } from './tech-cards/tech-cards.module';
import { PublicModule } from './public/public.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    EstablishmentsModule,
    TablesModule,
    BookingsModule,
    MenuModule,
    PromotionsModule,
    HookahModule,
    ShiftsModule,
    UsersModule,
    TechCardsModule,
    PublicModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
