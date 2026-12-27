import { Body, Controller, Get, Post } from '@nestjs/common';
// QdrantService
import { QdrantService } from './qdrant.service.js';
import { EmbeddingService } from './embedding.service.js';
import { RagService } from './rag.service.js';
import { LlmService } from './llm.service.js';


@Controller('rag')
export class RagController {

    constructor(private readonly qdrantService: QdrantService,
        private readonly embeddingService: EmbeddingService,
        private readonly ragService: RagService,
        private readonly llmService: LlmService

    ) { }


    @Get('stats')
    stats() {
        return this.qdrantService.stats();
    }

    @Post('embed')
    async embed(@Body('text') text: string) {
        const vector = await this.embeddingService.embed(text)
        return {
            dimenstion: vector.length
            ,
            vector
        };

    }
    @Post('chunk')
    async chunk(@Body('text') text: string) {
        return this.ragService.chunkText(text)

    }

    @Post('store')
    async store(@Body('text') text: string, @Body('source') source: string) {
        return this.ragService.store(text, source)

    }


    @Post('search')
    async search(@Body('text') text: string) {
        return this.ragService.getData(text)

    }
    @Post('ask')
    async ask(@Body('text') text: string) {
        return this.ragService.ask(text)
    }

}
