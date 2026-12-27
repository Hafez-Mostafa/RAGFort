import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';


@Injectable()
export class EmbeddingService {

    private readonly gGenAi: GoogleGenAI;
    private readonly model: string;
    private readonly dimensions: number;

    constructor(private readonly config: ConfigService) {
        //configure google embedding AI 
        this.gGenAi = new GoogleGenAI({
            apiKey: config.getOrThrow<string>('GEMINI_API_KEY'),
        });

        this.model = config.getOrThrow<string>('EMBEDDING_MODEL')

        this.dimensions = Number(config.getOrThrow('EMBEDDING_DIMENSIONS'))

    };

    async embed(text: string,
        taskType: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY'
            = 'RETRIEVAL_DOCUMENT',
    ): Promise<number[]> {

        const normalized = text?.trim();
if (!normalized) {
  throw new Error('Cannot embed empty text');
}
        const response = await this.gGenAi.models.embedContent({
            model: this.model,
            contents: normalized,
            config: {
                taskType,
                outputDimensionality: this.dimensions,
            }

        })
        const vector = response.embeddings?.[0]?.values;
        if (!vector) {
            throw new Error('Failed to generate embedding');

        }
        return vector;

    }
}
