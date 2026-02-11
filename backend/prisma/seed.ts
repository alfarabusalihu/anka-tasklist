import { PrismaClient, Priority, Status } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // 1. Create a Test User
    const hashedPassword = await bcrypt.hash('password123', 10);
    const testUser = await prisma.user.upsert({
        where: { email: 'test@example.com' },
        update: {},
        create: {
            email: 'test@example.com',
            password: hashedPassword,
            name: 'Test Pilot',
        },
    });

    console.log(`User created: ${testUser.email}`);

    // 2. Create sample Missions (Tasks)
    const taskData = [
        {
            title: 'Critical Mission: Database Migration',
            description: 'Migrate legacy data to the new PostgreSQL structure.',
            priority: Priority.HIGH,
            status: Status.COMPLETED,
            userId: testUser.id,
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        },
        {
            title: 'Refactor UI Components',
            description: 'Standardize all buttons and cards using Shadcn.',
            priority: Priority.MEDIUM,
            status: Status.COMPLETED,
            userId: testUser.id,
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
        },
        {
            title: 'Core Architecture Audit',
            description: 'Review Tasks service for Clean Architecture compliance.',
            priority: Priority.HIGH,
            status: Status.IN_PROGRESS,
            userId: testUser.id,
            createdAt: new Date(),
        },
        {
            title: 'Write Documentation',
            description: 'Complete the project README with setup instructions.',
            priority: Priority.LOW,
            status: Status.PENDING,
            userId: testUser.id,
        },
    ];

    for (const data of taskData) {
        const task = await prisma.task.create({ data });

        // Add time entries for completed/in-progress tasks
        if (data.status === Status.COMPLETED) {
            await prisma.timeEntry.create({
                data: {
                    taskId: task.id,
                    startTime: new Date(task.createdAt),
                    endTime: new Date(task.createdAt.getTime() + 3600 * 1000), // 1 hour duration
                    duration: 3600,
                }
            });
            await prisma.task.update({
                where: { id: task.id },
                data: { timeSpent: 3600 }
            });
        } else if (data.status === Status.IN_PROGRESS) {
            await prisma.timeEntry.create({
                data: {
                    taskId: task.id,
                    startTime: new Date(Date.now() - 1800 * 1000), // Started 30 mins ago
                }
            });
        }
    }

    console.log('✅ Seeding complete.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
