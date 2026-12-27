import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import axios from 'axios';
import * as FormData from 'form-data';
import { modelsAxiosInstance } from 'src/common/http/models-axios';

@Injectable()
export class InteractionService {
  async callTts(apiKey: string, textInput: string) {
    const headers = this.getAuthHeaders(apiKey);

    try {
      const response = await modelsAxiosInstance.post(
        '/api/v1/interactions/tts',
        { textInput },
        {
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data;
    } catch (error) {
      this.handleUpstreamError(error, 'TTS request failed');
    }
  }

  async speechToText(apiKey: string, file: Express.Multer.File) {
    const headers = this.getAuthHeaders(apiKey);

    try {
      const form = new FormData();

      form.append('file', file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });

      const response = await modelsAxiosInstance.post(
        '/api/v1/interactions/stt',
        form,
        {
          headers: {
            ...headers,
            ...form.getHeaders(),
          },
        },
      );

      return response.data;
    } catch (error) {
      this.handleUpstreamError(error, 'STT request failed');
    }
  }

  /**
   * Fetch all interactions for a given API key with pagination & sorting
   */
  async getAllInteractionsByApiKey(
    apiKey: string,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc',
  ) {
    const key = this.requireApiKey(apiKey);

    try {
      const response = await modelsAxiosInstance.get(
        '/api/v1/interactions',
        {
          headers: { 'x-api-key': key },
          params: {
            page,
            limit,
            sortBy,
            sortOrder,
          },
        },
      );

      const items = Array.isArray(response.data?.items)
        ? response.data.items
        : [];

      // Only expose interactions created with the caller's API key
      const filteredItems = items.filter((item: any) => item.apiKey === key);

      return {
        ...response.data,
        items: filteredItems,
      };
    } catch (error) {
      this.handleUpstreamError(error, 'Failed to fetch interactions');
    }
  }

  async getInteractionById(apiKey: string, interactionId: string) {
    const key = this.requireApiKey(apiKey);
    let data: any;

    try {
      const response = await modelsAxiosInstance.get(
        `/api/v1/interactions/${encodeURIComponent(interactionId)}`,
        {
          headers: { 'x-api-key': key },
        },
      );

      data = response.data;
    } catch (error) {
      this.handleUpstreamError(error, 'Failed to fetch interaction');
    }

    // Optional extra check if the backend returns the apiKey
    if (data?.apiKey && data.apiKey !== key) {
      throw new ForbiddenException('You cannot access this interaction');
    }

    return data;
  }

  private requireApiKey(apiKey: string): string {
    if (!apiKey || !apiKey.trim()) {
      throw new UnauthorizedException('x-api-key header is required');
    }
    return apiKey.trim();
  }

  private getAuthHeaders(apiKey: string): Record<string, string> {
    return { 'x-api-key': this.requireApiKey(apiKey) };
  }

  private extractMessage(data: unknown): string | undefined {
    if (typeof data === 'string' && data.trim()) {
      return data;
    }

    if (data && typeof data === 'object' && 'message' in data) {
      const message = (data as { message?: unknown }).message;
      if (Array.isArray(message)) {
        return message.join(', ');
      }
      if (typeof message === 'string' && message.trim()) {
        return message;
      }
    }

    return undefined;
  }

  private handleUpstreamError(error: unknown, fallbackMessage: string): never {
    if (axios.isAxiosError(error)) {
      if (!error.response) {
        if (error.code === 'ECONNABORTED') {
          throw new BadGatewayException('Models server request timed out');
        }
        throw new BadGatewayException('Models server is unreachable');
      }

      const { status, data } = error.response;
      const message = this.extractMessage(data) ?? fallbackMessage;

      switch (status) {
        case 400:
          throw new BadRequestException(message);
        case 401:
          throw new UnauthorizedException(message);
        case 403:
          throw new ForbiddenException(message);
        case 404:
          throw new NotFoundException(message);
        case 409:
          throw new ConflictException(message);
        default:
          throw new BadGatewayException(message);
      }
    }

    if (error instanceof Error && error.message.startsWith('MODELS_SERVER')) {
      throw new InternalServerErrorException(error.message);
    }

    throw new BadGatewayException(fallbackMessage);
  }
}
