import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { CheckpointsService } from './checkpoints.service';
import { CreateCheckpointDto } from './create-checkpoint.dto';
import { UpdateCheckpointDto } from './update-checkpoint.dto';
import { AddCheckpointStatusDto } from './add-checkpoint-status.dto';
import {
  QueryCheckpointHistoryDto,
  QueryCheckpointsDto,
} from './query-checkpoints.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import type { AuthenticatedRequest } from '../auth/auth.types';

@Controller('checkpoints')
@UseGuards(JwtAuthGuard)
export class CheckpointsController {
  constructor(private readonly checkpointsService: CheckpointsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'MODERATOR')
  create(
    @Body() dto: CreateCheckpointDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.checkpointsService.create(dto, req.user.userId);
  }

  @Get()
  findAll(@Query() query: QueryCheckpointsDto) {
    return this.checkpointsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.checkpointsService.findOne(id);
  }

  @Get(':id/history')
  getHistory(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: QueryCheckpointHistoryDto,
  ) {
    return this.checkpointsService.getHistory(id, query);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'MODERATOR')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCheckpointDto,
  ) {
    return this.checkpointsService.update(id, dto);
  }

  @Post(':id/status')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'MODERATOR')
  addStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddCheckpointStatusDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.checkpointsService.addStatus(id, dto, req.user.userId);
  }
}
