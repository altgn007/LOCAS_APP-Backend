import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Venue } from './venue.entity.js';
import { VenuesService } from './venues.service.js';

@ApiTags('Venues')
@ApiBearerAuth()
@Controller('venues')
export class VenuesController {
  constructor(private readonly venues: VenuesService) {}

  @Get()
  @ApiOperation({ summary: 'All venues' })
  @ApiOkResponse({ type: [Venue] })
  findAll(): Promise<Venue[]> {
    return this.venues.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'One venue' })
  @ApiOkResponse({ type: Venue })
  @ApiNotFoundResponse()
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Venue> {
    return this.venues.findById(id);
  }
}
