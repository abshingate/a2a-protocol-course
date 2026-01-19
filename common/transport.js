/**
 * Transport layer for A2A protocol communication (Node.js)
 * 
 * Handles JSON-RPC 2.0 over HTTP(S) and Server-Sent Events (SSE) streaming.
 */

import axios from 'axios';
import { EventEmitter } from 'events';

export class JSONRPCError extends Error {
  constructor(code, message, data = null) {
    super(`JSON-RPC Error ${code}: ${message}`);
    this.code = code;
    this.message = message;
    this.data = data;
  }
}

/**
 * A2A Client for communicating with A2A agents
 */
export class A2AClient {
  constructor(baseUrl, apiKey = null) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.apiKey = apiKey;
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    // Add auth header if API key provided
    if (this.apiKey) {
      this.client.defaults.headers.common['Authorization'] = `Bearer ${this.apiKey}`;
    }
  }

  _getHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }
    return headers;
  }

  async _jsonrpcRequest(method, params = {}) {
    const payload = {
      jsonrpc: '2.0',
      id: 1,
      method: method,
      params: params
    };

    try {
      const response = await this.client.post('/rpc', payload);
      
      if (response.data.error) {
        const error = response.data.error;
        throw new JSONRPCError(
          error.code || -1,
          error.message || 'Unknown error',
          error.data
        );
      }

      return response.data.result || {};
    } catch (error) {
      if (error instanceof JSONRPCError) {
        throw error;
      }
      throw new Error(`Request failed: ${error.message}`);
    }
  }

  async createTask(taskRequest) {
    const result = await this._jsonrpcRequest('a2a.task.create', taskRequest);
    return result;
  }

  async getTask(taskId) {
    const result = await this._jsonrpcRequest('a2a.task.get', { task_id: taskId });
    return result;
  }

  async cancelTask(taskId) {
    const result = await this._jsonrpcRequest('a2a.task.cancel', { task_id: taskId });
    return result;
  }

  async *streamTaskUpdates(taskId) {
    // SSE streaming implementation
    const response = await this.client.get(`/tasks/${taskId}/stream`, {
      responseType: 'stream',
      headers: {
        'Accept': 'text/event-stream'
      }
    });

    let buffer = '';
    
    for await (const chunk of response.data) {
      buffer += chunk.toString();
      const lines = buffer.split('\n');
      buffer = lines.pop(); // Keep incomplete line in buffer

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            yield data;
          } catch (e) {
            console.error('Failed to parse SSE data:', e);
          }
        }
      }
    }
  }
}

/**
 * A2A Server utilities
 */
export class A2AServer {
  static createJSONRPCResponse(result, requestId = 1) {
    return {
      jsonrpc: '2.0',
      id: requestId,
      result: result
    };
  }

  static createJSONRPCError(code, message, data = null, requestId = 1) {
    const error = { code, message };
    if (data !== null) {
      error.data = data;
    }
    return {
      jsonrpc: '2.0',
      id: requestId,
      error: error
    };
  }

  static createSSEStream(updates) {
    // This would be used with Express SSE middleware
    return async function* eventGenerator() {
      for await (const update of updates) {
        yield `event: status_update\n`;
        yield `data: ${JSON.stringify(update)}\n\n`;
      }
    };
  }
}
