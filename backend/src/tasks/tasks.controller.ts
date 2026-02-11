import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { TasksService } from './tasks.service';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TimeEntriesService } from './time-entries.service';

interface AuthenticatedRequest extends Request {
  user?: { userId: string };
  cookies: Record<string, string>;
  query: { anonymousId?: string };
}

@Controller('tasks')
@UseGuards(OptionalJwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createTaskDto: CreateTaskDto,
  ) {
    const userId = req.user?.userId;
    const anonymousId =
      createTaskDto.anonymousId || req.cookies?.['anonymous_id'];

    return this.tasksService.create({
      ...createTaskDto,
      userId,
      anonymousId: userId ? undefined : anonymousId,
    });
  }

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    const userId = req.user?.userId;
    const anonymousId = req.cookies?.['anonymous_id'] || req.query.anonymousId;
    return this.tasksService.findAll(anonymousId, userId);
  }

  @Get('analytics')
  getAnalytics(@Req() req: AuthenticatedRequest) {
    const userId = req.user?.userId;
    if (!userId) {
      return {
        totalSecondsToday: 0,
        completedTasks: 0,
        totalTasks: 0,
        highPriorityTasks: 0,
        completionRate: 0,
      };
    }
    return this.tasksService.getAnalytics(userId);
  }

  // Move specialized routes ABOVE general :id route
  @Get(':id/time-entries/active')
  getActiveTimer(@Param('id') taskId: string) {
    console.log(`[DEBUG] Fetching active timer for task: ${taskId}`);
    return this.tasksService.getActiveTimer(taskId);
  }

  @Post(':id/time-entries/start')
  startTimer(@Param('id') taskId: string) {
    return this.tasksService.startTimer(taskId);
  }

  @Patch(':id/time-entries/:entryId/stop')
  stopTimer(@Param('id') taskId: string, @Param('entryId') entryId: string) {
    return this.tasksService.stopTimer(taskId, entryId);
  }

  @Get(':id/time-entries')
  getTimeEntries(@Param('id') taskId: string) {
    return this.tasksService.getTimeEntries(taskId);
  }

  // General parameter routes at the bottom
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto) {
    return this.tasksService.update(id, updateTaskDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }
}
