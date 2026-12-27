import { Module } from '@nestjs/common';
import { TaskModule } from './task/task.module';
import { InteractionModule } from './interaction/interaction.module';

@Module({
  imports: [TaskModule, InteractionModule],
})
export class AppModule {}
