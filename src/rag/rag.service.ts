import { Injectable } from '@nestjs/common';
import { QdrantService } from './qdrant.service.js';
import { EmbeddingService } from './embedding.service.js';
import { randomUUID } from 'node:crypto';
// LlmService
import { LlmService } from './llm.service.js';


@Injectable()
export class RagService {


    constructor(private readonly embedding: EmbeddingService,
        private readonly qdrant: QdrantService,
    private readonly llmService:LlmService) { }
    chunkText(
        text: string,
        size = 100,
        overlap = 20
    ): string[] {
        const words = text.trim().split(/\s+/);
        const chunks: string[] = [];
        for (let i = 0; i < words.length; i += size - overlap) {
            const chunk = words
                .slice(i, size)
                .join(' ');
            chunks.push(chunk)
            if (i + size >= words.length) break;
        }
        return chunks;
    }


    // async store(text:string,source:string){

    //     const chunks = this.chunkText(text);
    //     for(const chunk of chunks){
    //         const vector =await  this.embedding.embed(chunk,"RETRIEVAL_DOCUMENT")
    //         await this.qdrant.upsert(
    //             randomUUID(),vector, text,source            )
    //     }
    //     return {message:"done", chunks:chunks.length}
    // }
    async store(text: string, source = 'manual') {
        const chunks = this.chunkText(text)
            .map((c) => c.trim())
            .filter(Boolean);

        if (chunks.length === 0) {
            return { message: 'nothing to store', chunks: 0 };
        }

        for (let i = 0; i < chunks.length; i++) {
            const chunk = chunks[i];
            const vector = await this.embedding.embed(chunk, 'RETRIEVAL_DOCUMENT');
            await this.qdrant.upsert(randomUUID(), vector, chunk, source);
        }

        return { message: 'done', chunks: chunks.length };
    }

    async getData(text: string) {
        const vector = await this.embedding.embed(text, 'RETRIEVAL_QUERY')

        return await this.qdrant.search(vector)

    }

    async ask(question:string){
        const result = await this.getData(question);

        const context = result
        .map((match)=>match.payload?.text).join('\n\n');

        const answer = await this.llmService.generateLlm(
            question,context
        );

        return{
            answer,
            sources: result.map(result=>({
                source:result.payload?.source,
                score:result.score
            }))
        }
    }
}
