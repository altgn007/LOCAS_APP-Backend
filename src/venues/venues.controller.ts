import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  type AuthUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator.js';
import { ListVenuesQuery, VenueDetailDto, VenueDto } from './dto/venue.dto.js';
import { VenuesService } from './venues.service.js';

@ApiTags('Venues')
@ApiBearerAuth()
@Controller('venues')
export class VenuesController {
  constructor(private readonly venues: VenuesService) {}

  @Get()
  @ApiOperation({
    summary: 'Venues with live crowdedness; nearest first with lat/lng',
  })
  @ApiOkResponse({ type: [VenueDto] })
  list(@Query() query: ListVenuesQuery): Promise<VenueDto[]> {
    return this.venues.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'One venue, with which friends are there now' })
  @ApiOkResponse({ type: VenueDetailDto })
  @ApiNotFoundResponse()
  detail(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ): Promise<VenueDetailDto> {
    return this.venues.detail(id, user.id);
  }
}
