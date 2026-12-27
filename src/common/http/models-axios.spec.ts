import { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { modelsAxiosInstance } from './models-axios';

describe('modelsAxiosInstance', () => {
  const originalServer = process.env.MODELS_SERVER;
  const originalApiKey = process.env.MODELS_API_KEY;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    if (originalServer === undefined) {
      delete process.env.MODELS_SERVER;
    } else {
      process.env.MODELS_SERVER = originalServer;
    }
    if (originalApiKey === undefined) {
      delete process.env.MODELS_API_KEY;
    } else {
      process.env.MODELS_API_KEY = originalApiKey;
    }
  });

  it('forwards a per-request x-api-key instead of overwriting it with MODELS_API_KEY', async () => {
    process.env.MODELS_SERVER = 'http://models.test';
    process.env.MODELS_API_KEY = 'fallback-key';
    let seen: InternalAxiosRequestConfig | undefined;
    const adapter: AxiosAdapter = async (config) => {
      seen = config;
      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    await modelsAxiosInstance.post(
      '/api/v1/interactions/tts',
      { textInput: 'hello' },
      { headers: { 'x-api-key': 'user-key' }, adapter },
    );

    expect(seen?.baseURL).toBe('http://models.test');
    expect(seen?.url).toBe('/api/v1/interactions/tts');
    expect(seen?.headers['x-api-key']).toBe('user-key');
  });

  it('falls back to MODELS_API_KEY when the request has no key', async () => {
    process.env.MODELS_SERVER = 'http://models.test';
    process.env.MODELS_API_KEY = 'fallback-key';
    let seen: InternalAxiosRequestConfig | undefined;
    const adapter: AxiosAdapter = async (config) => {
      seen = config;
      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    await modelsAxiosInstance.get('/api/v1/interactions', { adapter });

    expect(seen?.headers['x-api-key']).toBe('fallback-key');
  });

  it('rejects clearly when MODELS_SERVER is not configured', async () => {
    delete process.env.MODELS_SERVER;

    await expect(
      modelsAxiosInstance.get('/api/v1/interactions'),
    ).rejects.toThrow('MODELS_SERVER is not configured');
  });
});
