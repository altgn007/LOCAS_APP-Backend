import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Venue } from './venue.entity.js';

@Injectable()
export class VenuesService {
  constructor(
    @InjectRepository(Venue) private readonly venues: Repository<Venue>,
  ) {}

  findAll(): Promise<Venue[]> {
    return this.venues.find({ order: { name: 'ASC' } });
  }

  async findById(id: number): Promise<Venue> {
    const venue = await this.venues.findOneBy({ id });
    if (!venue) throw new NotFoundException('Venue not found.');
    return venue;
  }
}
