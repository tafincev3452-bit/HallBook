import { Module } from '@nestjs/common';
import { TechCardsService } from './tech-cards.service';
import { TechCardsController } from './tech-cards.controller';

@Module({
  providers: [TechCardsService],
  controllers: [TechCardsController],
})
export class TechCardsModule {}