import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { modelsAxiosInstance } from 'src/common/http/models-axios';
import { InteractionService } from './interaction.service';

jest.mock('src/common/http/models-axios', () => ({
  modelsAxiosInstance: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

const mockedModels = modelsAxiosInstance as unknown as {
  get: jest.Mock;
  post: jest.Mock;
};

const upstreamError = (status: number, data: any = {}) => ({
  isAxiosError: true,
  message: 'Request failed',
  response: { status, data },
});

describe('InteractionService', () => {
  let service: InteractionService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new InteractionService();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('callTts', () => {
    it('posts to the relative TTS path and forwards the API key', async () => {
      mockedModels.post.mockResolvedValue({ data: { id: 'tts-1' } });

      await expect(service.callTts('secret-key', 'hello')).resolves.toEqual({
        id: 'tts-1',
      });

      expect(mockedModels.post).toHaveBeenCalledWith(
        '/api/v1/interactions/tts',
        { textInput: 'hello' },
        {
          headers: {
            'x-api-key': 'secret-key',
            'Content-Type': 'application/json',
          },
        },
      );
    });

    it('rejects a missing or blank API key without calling the models server', async () => {
      await expect(service.callTts('', 'hello')).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      await expect(service.callTts('   ', 'hello')).rejects.toBeInstanceOf(
        UnauthorizedException,
      );

      expect(mockedModels.post).not.toHaveBeenCalled();
    });

    it('maps upstream 400 and 401 responses to matching HTTP exceptions', async () => {
      mockedModels.post.mockRejectedValueOnce(
        upstreamError(400, { message: 'text must not be empty' }),
      );
      await expect(service.callTts('key', 'hello')).rejects.toBeInstanceOf(
        BadRequestException,
      );

      mockedModels.post.mockRejectedValueOnce(
        upstreamError(401, { message: 'Invalid API key' }),
      );
      await expect(service.callTts('key', 'hello')).rejects.toThrow(
        'Invalid API key',
      );
    });

    it('maps upstream 500 and network failures to BadGatewayException', async () => {
      mockedModels.post.mockRejectedValueOnce(
        upstreamError(500, { message: 'TTS engine exploded' }),
      );
      await expect(service.callTts('key', 'hello')).rejects.toBeInstanceOf(
        BadGatewayException,
      );

      mockedModels.post.mockRejectedValueOnce({
        isAxiosError: true,
        message: 'Network Error',
      });
      await expect(service.callTts('key', 'hello')).rejects.toThrow(
        'Models server is unreachable',
      );
    });

    it('maps timeouts to BadGatewayException', async () => {
      mockedModels.post.mockRejectedValueOnce({
        isAxiosError: true,
        code: 'ECONNABORTED',
        message: 'timeout of 600000ms exceeded',
      });

      await expect(service.callTts('key', 'hello')).rejects.toThrow(
        'Models server request timed out',
      );
    });

    it('surfaces a missing MODELS_SERVER configuration as a server error', async () => {
      mockedModels.post.mockRejectedValueOnce(
        new Error('MODELS_SERVER is not configured.'),
      );

      await expect(service.callTts('key', 'hello')).rejects.toBeInstanceOf(
        InternalServerErrorException,
      );
    });
  });

  describe('speechToText', () => {
    it('uploads the file to the relative STT path as multipart form data', async () => {
      mockedModels.post.mockResolvedValue({ data: { id: 'stt-1' } });
      const file = {
        buffer: Buffer.from('audio-bytes'),
        originalname: 'sample.wav',
        mimetype: 'audio/wav',
      } as Express.Multer.File;

      await expect(service.speechToText('secret-key', file)).resolves.toEqual({
        id: 'stt-1',
      });

      const [url, form, config] = mockedModels.post.mock.calls[0];
      expect(url).toBe('/api/v1/interactions/stt');
      expect(typeof form.getHeaders).toBe('function');
      expect(config.headers['x-api-key']).toBe('secret-key');
      expect(config.headers['content-type']).toMatch(
        /^multipart\/form-data; boundary=/,
      );
    });

    it('requires an API key', async () => {
      const file = {
        buffer: Buffer.from('audio-bytes'),
        originalname: 'sample.wav',
        mimetype: 'audio/wav',
      } as Express.Multer.File;

      await expect(service.speechToText('', file)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(mockedModels.post).not.toHaveBeenCalled();
    });

    it('maps upstream failures to HTTP exceptions', async () => {
      const file = {
        buffer: Buffer.from('audio-bytes'),
        originalname: 'sample.wav',
        mimetype: 'audio/wav',
      } as Express.Multer.File;
      mockedModels.post.mockRejectedValueOnce(upstreamError(502));

      await expect(service.speechToText('key', file)).rejects.toBeInstanceOf(
        BadGatewayException,
      );
    });
  });

  describe('getAllInteractionsByApiKey', () => {
    it('calls the relative list path with pagination params and filters by API key', async () => {
      mockedModels.get.mockResolvedValue({
        data: {
          items: [
            { id: 'a', apiKey: 'secret-key' },
            { id: 'b', apiKey: 'another-key' },
            { id: 'c', apiKey: 'secret-key' },
          ],
          meta: { page: 2, limit: 5, total: 3 },
        },
      });

      const result = await service.getAllInteractionsByApiKey(
        'secret-key',
        2,
        5,
        'createdAt',
        'asc',
      );

      expect(mockedModels.get).toHaveBeenCalledWith(
        '/api/v1/interactions',
        {
          headers: { 'x-api-key': 'secret-key' },
          params: { page: 2, limit: 5, sortBy: 'createdAt', sortOrder: 'asc' },
        },
      );
      expect(result).toEqual({
        items: [
          { id: 'a', apiKey: 'secret-key' },
          { id: 'c', apiKey: 'secret-key' },
        ],
        meta: { page: 2, limit: 5, total: 3 },
      });
    });

    it('uses defaults when optional arguments are omitted', async () => {
      mockedModels.get.mockResolvedValue({ data: { items: [] } });

      await service.getAllInteractionsByApiKey('secret-key');

      expect(mockedModels.get).toHaveBeenCalledWith('/api/v1/interactions', {
        headers: { 'x-api-key': 'secret-key' },
        params: {
          page: 1,
          limit: 10,
          sortBy: 'createdAt',
          sortOrder: 'desc',
        },
      });
    });

    it('maps upstream errors', async () => {
      mockedModels.get.mockRejectedValueOnce(
        upstreamError(401, { message: 'Invalid API key' }),
      );

      await expect(
        service.getAllInteractionsByApiKey('bad-key'),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('getInteractionById', () => {
    it('calls the relative detail path with an encoded id', async () => {
      mockedModels.get.mockResolvedValue({
        data: { id: 'abc/123', apiKey: 'secret-key' },
      });

      await expect(
        service.getInteractionById('secret-key', 'abc/123'),
      ).resolves.toEqual({ id: 'abc/123', apiKey: 'secret-key' });

      expect(mockedModels.get).toHaveBeenCalledWith(
        '/api/v1/interactions/abc%2F123',
        { headers: { 'x-api-key': 'secret-key' } },
      );
    });

    it('throws ForbiddenException when the interaction belongs to another key', async () => {
      mockedModels.get.mockResolvedValue({
        data: { id: 'abc', apiKey: 'another-key' },
      });

      await expect(
        service.getInteractionById('secret-key', 'abc'),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('maps upstream 404 to NotFoundException', async () => {
      mockedModels.get.mockRejectedValueOnce(
        upstreamError(404, { message: 'Interaction not found' }),
      );

      await expect(
        service.getInteractionById('secret-key', 'missing'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('requires an API key', async () => {
      await expect(
        service.getInteractionById('', 'abc'),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(mockedModels.get).not.toHaveBeenCalled();
    });
  });
});
