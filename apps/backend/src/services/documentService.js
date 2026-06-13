import OpenAI from "openai";
import prisma from "../config/database.js";
import {
  upsertDocument,
  deleteDocument as deleteQdrantDocument,
  searchDocuments as searchQdrantDocuments,
} from "../config/qdrant.js";
import { logger } from "../utils/logger.js";
import pdf from "pdf-parse";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class DocumentService {
  async uploadDocument(file, filename, uploadedBy) {
    try {
      let content = "";

      // Parse PDF if it's a PDF file
      if (filename.endsWith(".pdf")) {
        const data = await pdf(file);
        content = data.text;
      } else {
        // Assume text file
        content = file.toString("utf-8");
      }

      // Generate embedding
      const embedding = await openai.embeddings.create({
        model: "text-embedding-ada-002",
        input: content.substring(0, 8191), // Limit to 8191 characters
      });

      const vector = embedding.data[0].embedding;

      // Save to database
      const document = await prisma.document.create({
        data: {
          title: filename,
          filename,
          fileType: filename.split(".").pop() || "unknown",
          fileSize: file.length,
          content: content.substring(0, 10000), // Store first 10k characters
          embedding: vector,
          uploadedBy,
          metadata: {
            uploadedAt: new Date().toISOString(),
          },
        },
      });

      // Store in Qdrant
      await upsertDocument(document.id, vector, {
        title: document.title,
        content: content.substring(0, 5000),
        document_id: document.id,
        uploaded_at: Math.floor(Date.now() / 1000),
      });

      logger.info(`Document uploaded: ${document.id}`);
      return document;
    } catch (error) {
      logger.error("Upload document error:", error);
      throw error;
    }
  }

  async getDocuments() {
    try {
      const documents = await prisma.document.findMany({
        orderBy: { uploadedAt: "desc" },
      });

      return documents;
    } catch (error) {
      logger.error("Get documents error:", error);
      throw error;
    }
  }

  async getDocumentById(id) {
    try {
      const document = await prisma.document.findUnique({
        where: { id },
      });

      if (!document) {
        throw new Error("Document not found");
      }

      return document;
    } catch (error) {
      logger.error("Get document by id error:", error);
      throw error;
    }
  }

  async deleteDocument(id) {
    try {
      // Delete from database
      await prisma.document.delete({
        where: { id },
      });

      // Delete from Qdrant
      await deleteQdrantDocument(id);

      logger.info(`Document deleted: ${id}`);
      return { message: "Document deleted successfully" };
    } catch (error) {
      logger.error("Delete document error:", error);
      throw error;
    }
  }

  async searchDocuments(query) {
    try {
      // Generate embedding for query
      const embedding = await openai.embeddings.create({
        model: "text-embedding-ada-002",
        input: query,
      });

      const queryVector = embedding.data[0].embedding;

      // Search Qdrant
      const results = await searchQdrantDocuments(queryVector, 10);

      // Get full document details
      const documentIds = results.map((r) => r.id);
      const documents = await prisma.document.findMany({
        where: { id: { in: documentIds } },
      });

      // Add scores
      const documentsWithScores = documents.map((doc) => {
        const result = results.find((r) => r.id === doc.id);
        return {
          ...doc,
          score: result?.score || 0,
        };
      });

      return documentsWithScores;
    } catch (error) {
      logger.error("Search documents error:", error);
      throw error;
    }
  }
}

export const documentService = new DocumentService();
