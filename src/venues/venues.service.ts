import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { CheckInsService } from '../checkins/checkins.service.js';
import { toCheckInDto } from '../checkins/dto/checkin.dto.js';
import {
  type ListVenuesQuery,
  toVenueDto,
  type VenueDetailDto,
  type VenueDto,
} from './dto/venue.dto.js';
import { Venue } from './venue.entity.js';

@Injectable()
export class VenuesService {
  constructor(
    @InjectRepository(Venue) private readonly venues: Repository<Venue>,
    private readonly checkIns: CheckInsService,
  ) {}

  async findById(id: number): Promise<Venue> {
    const venue = await this.venues.findOneBy({ id });
    if (!venue) throw new NotFoundException('Venue not found.');
    return venue;
  }

  /** All venues with live crowd numbers; nearest first when a location is given. */
  async list(query: ListVenuesQuery): Promise<VenueDto[]> {
    const q = query.q?.replace(/[\\%_]/g, '\\$&');
    const venues = await this.venues.find({
      where: q
        ? [{ name: ILike(`%${q}%`) }, { district: ILike(`%${q}%`) }]
        : {},
      order: { name: 'ASC' },
    });
    const counts = await this.checkIns.activeCounts();
    const from =
      query.lat !== undefined && query.lng !== undefined
        ? { lat: query.lat, lng: query.lng }
        : undefined;
    const dtos = venues.map((v) => toVenueDto(v, counts.get(v.id) ?? 0, from));
    if (from) dtos.sort((a, b) => a.distanceMeters! - b.distanceMeters!);
    return dtos;
  }

  async detail(id: number, userId: number): Promise<VenueDetailDto> {
    const venue = await this.findById(id);
    const counts = await this.checkIns.activeCounts([id]);
    const friendsHere = await this.checkIns.friendsAtVenue(userId, id);
    const mine = await this.checkIns.findActive(userId);
    return {
      ...toVenueDto(venue, counts.get(id) ?? 0),
      friendsHere: friendsHere.map(toCheckInDto),
      checkedIn: mine?.venueId === id,
    };
  }
}
