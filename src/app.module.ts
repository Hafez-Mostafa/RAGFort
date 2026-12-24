import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { RagModule } from './rag/rag.module.js';

@Module({
  imports: [RagModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
