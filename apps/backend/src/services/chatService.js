import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from 'url';
import OpenAI from "openai";
import prisma from "../config/database.js";
import { searchDocuments } from "../config/qdrant.js";
import { logger } from "../utils/logger.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from the monorepo root
dotenv.config({
  path: path.resolve(__dirname, "..", "..", "..", "..", ".env"),
});

let _openai = null;
function getOpenAI() {
  if (!_openai) {
    _openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return _openai;
}

export class ChatService {
  async sendMessage(userId, message, sessionId) {
    try {
      // Get or create session
      let session;
      if (sessionId) {
        session = await prisma.chatSession.findUnique({
          where: { id: sessionId },
          include: { messages: true },
        });
      }

      if (!session) {
        session = await prisma.chatSession.create({
          data: {
            userId,
            title: message.substring(0, 50) + "...",
          },
        });
      }

      // Save user message
      await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          role: "user",
          content: message,
        },
      });

      // Get conversation history
      const messages = await prisma.chatMessage.findMany({
        where: { sessionId: session.id },
        orderBy: { createdAt: "asc" },
        take: 20,
      });

      // Search for relevant documents
      const relevantDocs = await this.searchRelevantDocuments(message);

      // Build context
      const context = this.buildContext(relevantDocs);

      // Generate AI response
      const aiResponse = await this.generateAIResponse(messages, context);

      // Save AI response
      await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          role: "assistant",
          content: aiResponse,
          metadata: {
            sources: relevantDocs.map((d) => d.payload.title),
          },
        },
      });

      // Update session timestamp
      await prisma.chatSession.update({
        where: { id: session.id },
        data: { updatedAt: new Date() },
      });

      logger.info(`Chat message processed for session: ${session.id}`);
      return {
        sessionId: session.id,
        message: aiResponse,
        sources: relevantDocs.map((d) => d.payload.title),
      };
    } catch (error) {
      logger.error("Send message error:", error);
      throw error;
    }
  }

  async getSessions(userId) {
    try {
      const sessions = await prisma.chatSession.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        include: {
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      });

      return sessions;
    } catch (error) {
      logger.error("Get sessions error:", error);
      throw error;
    }
  }

  async getSessionById(sessionId, userId) {
    try {
      const session = await prisma.chatSession.findFirst({
        where: {
          id: sessionId,
          userId,
        },
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
          },
        },
      });

      if (!session) {
        throw new Error("Session not found");
      }

      return session;
    } catch (error) {
      logger.error("Get session by id error:", error);
      throw error;
    }
  }

  async deleteSession(sessionId, userId) {
    try {
      await prisma.chatSession.deleteMany({
        where: {
          id: sessionId,
          userId,
        },
      });

      logger.info(`Session deleted: ${sessionId}`);
      return { message: "Session deleted successfully" };
    } catch (error) {
      logger.error("Delete session error:", error);
      throw error;
    }
  }

  async searchRelevantDocuments(query) {
    try {
      // Generate embedding for query
      const embedding = await getOpenAI().embeddings.create({
        model: "text-embedding-ada-002",
        input: query,
      });

      const queryVector = embedding.data[0].embedding;

      // Search Qdrant
      const results = await searchDocuments(queryVector, 5);

      return results;
    } catch (error) {
      logger.error("Search relevant documents error:", error);
      return [];
    }
  }

  buildContext(documents) {
    if (documents.length === 0) return "";

    const context = documents
      .map((d) => `Document: ${d.payload.title}\n${d.payload.content}`)
      .join("\n\n");

    return `Relevant context from documents:\n${context}\n\n`;
  }

  async generateAIResponse(messages, context) {
    try {
      const systemMessage = {
        role: "system",
        content: `You are an AI-powered energy trading assistant. Help users understand market movements, analyze trends, and provide insights about electricity, gas, and carbon markets. Use the provided context from documents when relevant. Be concise and professional.`,
      };

      const conversationMessages = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const fullContext = context
        ? `${context}\n\nUser question: ${messages[messages.length - 1].content}`
        : "";

      const response = await getOpenAI().chat.completions.create({
        model: "gpt-4",
        messages: [
          systemMessage,
          ...conversationMessages.slice(0, -1),
          {
            role: "user",
            content: fullContext || messages[messages.length - 1].content,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      return (
        response.choices[0].message.content ||
        "I apologize, but I could not generate a response."
      );
    } catch (error) {
      logger.error("Generate AI response error:", error);
      return "I apologize, but I encountered an error processing your request.";
    }
  }
}

export const chatService = new ChatService();
