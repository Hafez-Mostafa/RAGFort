import { Module } from '@nestjs/common';
import { RagService } from './rag.service.js';
import { RagController } from './rag.controller.js';
import { LlmService } from './llm.service.js';

@Module({
  providers: [RagService, LlmService],
  controllers: [RagController]
})
export class RagModule {}
