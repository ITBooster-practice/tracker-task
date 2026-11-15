import { Module } from '@nestjs/common'
import { APP_PIPE } from '@nestjs/core'
import { ScheduleModule } from '@nestjs/schedule'

import { FeatureFlagsModule } from './feature-flags/feature-flags.module'

import { AppService } from './app.service'
import { AppController } from './app.controller'

import { ConfigModule } from '@nestjs/config'
import { PrismaModule } from '../prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { TeamsModule } from './teams/teams.module'
import { schemaValidationPipe } from './common/providers/schema-validation.provider'
import { RedisModule } from './common/redis/redis.module'
import { ProjectsModule } from './projects/projects.module'
import { TasksModule } from './tasks/tasks.module'
import { BoardsModule } from './boards/boards.module'

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		ScheduleModule.forRoot(),
		PrismaModule,
		RedisModule,
		AuthModule,
		TeamsModule,
		ProjectsModule,
		TasksModule,
		BoardsModule,
		FeatureFlagsModule,
	],
	controllers: [AppController],
	providers: [AppService, { provide: APP_PIPE, useValue: schemaValidationPipe }],
})
export class AppModule {}
