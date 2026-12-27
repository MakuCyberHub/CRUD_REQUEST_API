import axios from 'axios';

/**
 * Axios instance used to communicate with the Models / AI server
 */
export const modelsAxiosInstance = axios.create({
  baseURL: process.env.MODELS_SERVER,
  timeout: 600_000, // 600 seconds
  headers: {
    accept: 'application/json',
  },
});

/**
 * Request interceptor
 * - Resolve MODELS_SERVER lazily so values loaded from .env are picked up
 * - Attach the fallback API key only when the request did not provide one
 */
modelsAxiosInstance.interceptors.request.use(
  (config) => {
    if (!config.baseURL) {
      config.baseURL = process.env.MODELS_SERVER;
    }

    if (!config.baseURL) {
      return Promise.reject(
        new Error(
          'MODELS_SERVER is not configured. Set it in your environment or .env file.',
        ),
      );
    }

    if (!config.headers['x-api-key'] && process.env.MODELS_API_KEY) {
      config.headers['x-api-key'] = process.env.MODELS_API_KEY;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

/**
 * Response interceptor
 * - Centralized error logging
 */
modelsAxiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log models server errors safely
    if (error.response) {
      console.error('Models Server Error:', {
        status: error.response.status,
        data: error.response.data,
      });
    } else {
      console.error('Models Server Unreachable:', error.message);
    }

    return Promise.reject(error);
  },
);
