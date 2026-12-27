import { Module } from '@nestjs/common';
import { RagService } from './rag.service.js';
import { RagController } from './rag.controller.js';
import { LlmService } from './llm.service.js';
import { EmbeddingService } from './embedding.service.js';
import { QdrantService } from './qdrant.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports:[ConfigModule.forRoot({isGlobal:true})],
  providers: [RagService, LlmService, EmbeddingService, QdrantService],
  controllers: [RagController]
})
export class RagModule {}
