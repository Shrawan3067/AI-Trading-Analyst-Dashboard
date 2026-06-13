import { QdrantClient } from '@qdrant/js-client-rest';
import { logger } from '../utils/logger.js';

let qdrantClient = null;

const QDRANT_URL = process.env.QDRANT_URL || 'http://localhost:6333';

export async function connectQdrant() {
  if (qdrantClient) {
    return qdrantClient;
  }

  try {
    qdrantClient = new QdrantClient({ url: QDRANT_URL });

    // Create collection for documents
    const collections = await qdrantClient.getCollections();
    const collectionExists = collections.collections.some(
      (c) => c.name === 'market_documents'
    );

    if (!collectionExists) {
      await qdrantClient.createCollection('market_documents', {
        vectors: {
          size: 1536,
          distance: 'Cosine',
        },
      });
      logger.info('Created Qdrant collection: market_documents');
    }

    logger.info('Qdrant connected successfully');
    return qdrantClient;
  } catch (error) {
    logger.error('Failed to connect to Qdrant:', error);
    throw error;
  }
}

export function getQdrantClient() {
  if (!qdrantClient) {
    throw new Error('Qdrant client not initialized. Call connectQdrant() first.');
  }
  return qdrantClient;
}

export async function upsertDocument(id, vector, payload) {
  const client = getQdrantClient();
  await client.upsert('market_documents', {
    points: [
      {
        id,
        vector,
        payload,
      },
    ],
  });
  logger.debug(`Upserted document ${id} to Qdrant`);
}

export async function searchDocuments(queryVector, limit = 5) {
  const client = getQdrantClient();
  const results = await client.search('market_documents', {
    vector: queryVector,
    limit,
    with_payload: true,
  });
  return results;
}

export async function deleteDocument(id) {
  const client = getQdrantClient();
  await client.delete('market_documents', {
    points: [id],
  });
  logger.debug(`Deleted document ${id} from Qdrant`);
}
