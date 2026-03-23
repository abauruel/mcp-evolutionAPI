import axios, { AxiosInstance, AxiosError } from 'axios';

export interface HttpClientConfig {
  baseURL: string;
  apiKey: string;
  timeout?: number;
}

export interface HttpResponse<T> {
  data: T;
  status: number;
  statusText: string;
}

/**
 * Cliente HTTP genérico para comunicação com APIs REST
 */
export class HttpClient {
  private client: AxiosInstance;

  constructor(config: HttpClientConfig) {
    this.client = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
        'apikey': config.apiKey,
      },
    });

    // Interceptor para logging de requisições
    this.client.interceptors.request.use(
      (config) => {
        console.log(`[HTTP] ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('[HTTP] Request error:', error);
        return Promise.reject(error);
      }
    );

    // Interceptor para tratamento de respostas
    this.client.interceptors.response.use(
      (response) => {
        console.log(`[HTTP] Response ${response.status} from ${response.config.url}`);
        return response;
      },
      (error: AxiosError) => {
        if (error.response) {
          console.error(`[HTTP] Error ${error.response.status}:`, error.response.data);
        } else if (error.request) {
          console.error('[HTTP] No response received:', error.message);
        } else {
          console.error('[HTTP] Error:', error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  async get<T>(url: string, config?: any): Promise<HttpResponse<T>> {
    const response = await this.client.get<T>(url, config);
    return {
      data: response.data,
      status: response.status,
      statusText: response.statusText,
    };
  }

  async post<T>(url: string, data?: any, config?: any): Promise<HttpResponse<T>> {
    const response = await this.client.post<T>(url, data, config);
    return {
      data: response.data,
      status: response.status,
      statusText: response.statusText,
    };
  }

  async put<T>(url: string, data?: any, config?: any): Promise<HttpResponse<T>> {
    const response = await this.client.put<T>(url, data, config);
    return {
      data: response.data,
      status: response.status,
      statusText: response.statusText,
    };
  }

  async delete<T>(url: string, config?: any): Promise<HttpResponse<T>> {
    const response = await this.client.delete<T>(url, config);
    return {
      data: response.data,
      status: response.status,
      statusText: response.statusText,
    };
  }

  async patch<T>(url: string, data?: any, config?: any): Promise<HttpResponse<T>> {
    const response = await this.client.patch<T>(url, data, config);
    return {
      data: response.data,
      status: response.status,
      statusText: response.statusText,
    };
  }
}
