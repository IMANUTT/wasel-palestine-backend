import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { RoutesService } from './routes.service';
import { EstimateRouteDto } from './estimate-route.dto';

@Controller('routes')
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @Post('estimate')
  estimate(@Body() dto: EstimateRouteDto) {
    return this.routesService.estimate(dto);
  }

  @Get('history')
  getHistory() {
    return this.routesService.findAllSaved();
  }

  @Get('history/:id')
  getOne(@Param('id', ParseIntPipe) id: number) {
    return this.routesService.findOneSaved(id);
  }
}
