import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Request,
  UseGuards,
  Patch,
  Query,
} from '@nestjs/common';
import { ReportsService } from './reports.service';
import { CreateReportDto } from './create-report.dto';
import { ModerateReportDto } from './moderate-report.dto';
import { QueryReportsDto } from './query-reports.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { IncidentsService } from '../incidents/incidents.service';
import type { AuthenticatedRequest } from '../auth/auth.types';

@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(
    private reportsService: ReportsService,
    private incidentsService: IncidentsService,
  ) {}

  @Post()
  create(@Body() dto: CreateReportDto, @Request() req: AuthenticatedRequest) {
    return this.reportsService.create(dto, req.user.userId);
  }

  @Get()
  findAll(@Query() query: QueryReportsDto) {
    return this.reportsService.findAll(query);
  }

  @Get(':id/incidents')
  findLinkedIncidents(@Param('id', ParseIntPipe) id: number) {
    return this.incidentsService.findBySourceReportId(id);
  }

  @Get(':id/moderation-history')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'MODERATOR')
  getModerationHistory(@Param('id', ParseIntPipe) id: number) {
    return this.reportsService.getModerationAuditTrail(id);
  }

  @Patch(':id/moderation')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'MODERATOR')
  moderate(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ModerateReportDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.reportsService.moderate(id, dto, req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reportsService.findOne(id);
  }
}
