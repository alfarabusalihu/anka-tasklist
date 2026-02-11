import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { TimeEntriesService } from './time-entries.service';

@Module({
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
