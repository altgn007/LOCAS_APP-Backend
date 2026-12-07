import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FriendsModule } from '../friends/friends.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { Venue } from '../venues/venue.entity.js';
import { CheckIn } from './checkin.entity.js';
import { CheckInsController } from './checkins.controller.js';
import { CheckInsService } from './checkins.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([CheckIn, Venue]),
    FriendsModule,
    NotificationsModule,
  ],
  providers: [CheckInsService],
  controllers: [CheckInsController],
  exports: [CheckInsService],
})
export class CheckInsModule {}
