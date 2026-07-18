import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductMedia } from './product-media.entity';
import { ProductMediaService } from './product-media.service';
import { ProductMediaController } from './product-media.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ProductMedia])],
  controllers: [ProductMediaController],
  providers: [ProductMediaService],
  exports: [ProductMediaService],
})
export class ProductMediaModule {}
