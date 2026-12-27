import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ResolveReplFn } from '@nestjs/core/repl/native-functions/resolve-repl-fn.js';
import { QdrantClient } from '@qdrant/js-client-rest';

/**
 * Provides access to the Qdrant vector database.
 *
 * Initializes the Qdrant client using application configuration
 * and manages the default collection settings.
 */
@Injectable()
export class QdrantService {
  private readonly client: QdrantClient;
  private readonly collectionName: string;

  constructor(private readonly configService: ConfigService) {
    // Initialize the Qdrant client with the configured server URL.
    this.client = new QdrantClient({
      url: this.configService.get<string>('QDRANT_URL'),
      // apiKey: this.configService.get<string>('QDRANT_API_KEY'),
    });

    // Set the collection name, falling back to 'ragfort' if not configured.
    this.collectionName =
      this.configService.get<string>('QDRANT_COLLECTION') ?? 'ragfort';
  }

  /**
   * Retrieves statistics and configuration details for the default collection.
   *
   * @returns Collection information provided by Qdrant.
   */
  async stats() {
    return this.client.getCollection(this.collectionName);
  }

  async upsert(id: string, vector: number[], text: string, source: string) {
    await this.client.upsert(
      this.collectionName,
      {
        wait: true,
        points: [{ id, vector: { ragfort: vector }, payload: { text, source } }]
      })
  }


  async search(vector: number[], topK = 2) {
    const result = await this.client.query(

      this.collectionName, {
      query: vector,
      using: 'ragfort', limit: topK, with_payload: true
    })
    return result.points;


  }
}
