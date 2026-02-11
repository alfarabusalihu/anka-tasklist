import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Priority, Status, Prisma, Task, TimeEntry } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    title: string;
    description?: string;
    priority?: Priority;
    anonymousId?: string;
    userId?: string;
  }): Promise<Task> {
    // Filter out undefined fields to avoid Prisma errors
    const taskData: Prisma.TaskUncheckedCreateInput = {
      title: data.title,
    };

    if (data.description !== undefined) {
      taskData.description = data.description;
    }

    if (data.priority !== undefined) {
      taskData.priority = data.priority;
    }

    if (data.userId) {
      taskData.userId = data.userId;
    }

    if (data.anonymousId && !data.userId) {
      taskData.anonymousId = data.anonymousId;
    }

    return this.prisma.task.create({
      data: taskData,
    });
  }

  async stopTimer(taskId: string, entryId: string): Promise<TimeEntry | null> {
    const entry = await this.prisma.timeEntry.findUnique({
      where: { id: entryId },
    });

    if (!entry || entry.taskId !== taskId || entry.endTime) {
      return entry;
    }

    const now = new Date();
    const duration = Math.floor(
      (now.getTime() - entry.startTime.getTime()) / 1000,
    );

    const updatedEntry = await this.prisma.timeEntry.update({
      where: { id: entryId },
      data: {
        endTime: now,
        duration,
      },
    });

    await this.prisma.task.update({
      where: { id: taskId },
      data: {
        timeSpent: {
          increment: duration,
        },
      },
    });

    return updatedEntry;
  }

  async findAll(anonymousId?: string, userId?: string): Promise<Task[]> {
    // If logged in, show user tasks. If anonymous, show session tasks.
    const where: Prisma.TaskWhereInput = {};

    if (userId) {
      where.userId = userId;
    } else if (anonymousId) {
      where.anonymousId = anonymousId;
      where.userId = null; // Ensure we don't accidentally mix with user tasks
    } else {
      // If neither, return nothing or public tasks (currently nothing)
      return [];
    }

    return this.prisma.task.findMany({
      where,
      include: {
        timeEntries: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTimeEntries(taskId: string): Promise<TimeEntry[]> {
    return this.prisma.timeEntry.findMany({
      where: { taskId },
      orderBy: { startTime: 'desc' },
    });
  }

  async getAnalytics(userId: string): Promise<Record<string, any>> {
    const now = new Date();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const tasks = await this.prisma.task.findMany({
      where: { userId },
      include: {
        timeEntries: {
          where: {
            startTime: { gte: startOfToday },
          },
        },
      },
    });

    // 1. Precise Focus Time Calculation
    let totalSecondsToday = 0;
    tasks.forEach((task) => {
      task.timeEntries.forEach((entry) => {
        if (entry.duration) {
          totalSecondsToday += entry.duration;
        } else if (!entry.endTime) {
          // Active timer: calculate elapsed time so far today
          const elapsed = Math.floor(
            (now.getTime() - entry.startTime.getTime()) / 1000,
          );
          totalSecondsToday += Math.max(0, elapsed);
        }
      });
    });

    // 2. Completion Statistics
    const completedTasks = tasks.filter(
      (t) => t.status === Status.COMPLETED,
    ).length;
    const totalTasks = tasks.length;

    // Count tasks completed in the last 7 days
    const completedThisWeek = await this.prisma.task.count({
      where: {
        userId,
        status: Status.COMPLETED,
        updatedAt: { gte: oneWeekAgo },
      },
    });

    // 3. Priority Breakdown (All tasks)
    const priorityCounts = {
      HIGH: tasks.filter(
        (t) => t.priority === Priority.HIGH && t.status !== Status.COMPLETED,
      ).length,
      MEDIUM: tasks.filter(
        (t) => t.priority === Priority.MEDIUM && t.status !== Status.COMPLETED,
      ).length,
      LOW: tasks.filter(
        (t) => t.priority === Priority.LOW && t.status !== Status.COMPLETED,
      ).length,
      totalHigh: tasks.filter((t) => t.priority === Priority.HIGH).length,
    };

    return {
      totalSecondsToday,
      completedTasks,
      completedThisWeek,
      totalTasks,
      highPriorityTasks: priorityCounts.HIGH, // Keep for backward compatibility if needed
      priorityCounts: {
        HIGH: tasks.filter((t) => t.priority === Priority.HIGH).length,
        MEDIUM: tasks.filter((t) => t.priority === Priority.MEDIUM).length,
        LOW: tasks.filter((t) => t.priority === Priority.LOW).length,
      },
      activePriorityCounts: {
        HIGH: priorityCounts.HIGH,
        MEDIUM: priorityCounts.MEDIUM,
        LOW: priorityCounts.LOW,
      },
      completionRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
    };
  }

  async findOne(id: string): Promise<Task | null> {
    return this.prisma.task.findUnique({
      where: { id },
      include: { timeEntries: true },
    });
  }

  async update(
    id: string,
    data: {
      title?: string;
      description?: string;
      priority?: Priority;
      status?: Status;
    },
  ): Promise<Task> {
    return this.prisma.task.update({
      where: { id },
      data,
    });
  }

  async startTimer(taskId: string): Promise<TimeEntry> {
    return this.prisma.timeEntry.create({
      data: {
        taskId,
        startTime: new Date(),
      },
    });
  }

  async getActiveTimer(taskId: string): Promise<TimeEntry | null> {
    return this.prisma.timeEntry.findFirst({
      where: {
        taskId,
        endTime: null,
      },
    });
  }

  async remove(id: string): Promise<Task> {
    return this.prisma.task.delete({ where: { id } });
  }
}
