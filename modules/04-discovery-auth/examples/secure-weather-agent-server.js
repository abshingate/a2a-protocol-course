/**
 * Example: Secure Weather Agent Server with Authentication
 * 
 * This example demonstrates:
 * - Agent discovery via Agent Card
 * - API key authentication
 * - Bearer token authentication
 * - Secure endpoints
 */

import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';
import { createAgentCard, createTaskCapability, createTask, TaskStatus, SecuritySchemeType } from '../../../common/a2a-types.js';
import { A2AServer } from '../../../common/transport.js';
import { createSecurityScheme } from '../../../common/a2a-types.js';

const app = express();
app.use(express.json());

// In-memory task store
const tasks = {};

// Authentication configuration
const SECRET_KEY = process.env.SECRET_KEY || 'your-secret-key-change-in-production';
const API_KEYS = {
  'client-1': 'api-key-12345',
  'client-2': 'api-key-67890'
};

// Mock weather data
const WEATHER_DATA = {
  'San Francisco': { temperature: 18, condition: 'foggy', humidity: 75 },
  'New York': { temperature: 22, condition: 'sunny', humidity: 60 },
  'London': { temperature: 15, condition: 'rainy', humidity: 85 },
  'Tokyo': { temperature: 25, condition: 'cloudy', humidity: 70 }
};

function getAgentCard() {
  return createAgentCard({
    name: 'secure-weather-agent',
    version: '1.0.0',
    organization: 'Example Corp',
    description: 'Secure weather agent with authentication',
    capabilities: [
      createTaskCapability({
        name: 'get_weather',
        description: 'Get current weather for a location',
        input_schema: {
          type: 'object',
          properties: {
            location: { type: 'string' },
            units: {
              type: 'string',
              enum: ['celsius', 'fahrenheit'],
              default: 'celsius'
            }
          },
          required: ['location']
        }
      })
    ],
    endpoints: {
      rpc: 'http://localhost:3002/rpc'
    },
    security_schemes: {
      api_key: createSecurityScheme({
        type: SecuritySchemeType.API_KEY,
        name: 'X-API-Key',
        in: 'header'
      }),
      bearer: createSecurityScheme({
        type: SecuritySchemeType.BEARER,
        scheme: 'bearer'
      })
    },
    metadata: {}
  });
}

function verifyApiKey(apiKey) {
  return Object.values(API_KEYS).includes(apiKey);
}

function verifyBearerToken(token) {
  try {
    return jwt.verify(token, SECRET_KEY);
  } catch (error) {
    return null;
  }
}

function authenticate(req, res, next) {
  // Try API key first
  const apiKey = req.headers['x-api-key'];
  if (apiKey && verifyApiKey(apiKey)) {
    req.auth = { type: 'api_key' };
    return next();
  }

  // Try bearer token
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const payload = verifyBearerToken(token);
    if (payload) {
      req.auth = payload;
      return next();
    }
  }

  return res.status(401).json({
    error: 'Unauthorized',
    message: 'Valid API key or Bearer token required'
  });
}

async function executeWeatherTask(task) {
  const location = task.input?.location;
  const units = task.input?.units || 'celsius';

  if (!location) {
    throw new Error('Location is required');
  }

  const weather = WEATHER_DATA[location] || {
    temperature: 20,
    condition: 'unknown',
    humidity: 50
  };

  let temp = weather.temperature;
  if (units === 'fahrenheit') {
    temp = (temp * 9 / 5) + 32;
  }

  return {
    temperature: temp,
    condition: weather.condition,
    humidity: weather.humidity,
    location: location,
    units: units
  };
}

// Serve Agent Card (public, no auth required)
app.get('/agent-card', (req, res) => {
  res.json(getAgentCard());
});

app.get('/.well-known/agent-card', (req, res) => {
  res.json(getAgentCard());
});

// JSON-RPC endpoint (requires authentication)
app.post('/rpc', authenticate, (req, res) => {
  const { method, params = {}, id = 1 } = req.body;

  try {
    if (method === 'a2a.task.create') {
      const task = createTask({
        id: uuidv4(),
        capability: params.capability,
        status: TaskStatus.PENDING,
        input: params.input,
        metadata: params.metadata || {}
      });

      tasks[task.id] = task;

      // Execute task asynchronously
      executeTaskAsync(task.id);

      const response = {
        task: task,
        stream_url: null
      };

      res.json(A2AServer.createJSONRPCResponse(response, id));
    } else if (method === 'a2a.task.get') {
      const taskId = params.task_id;
      if (!taskId || !tasks[taskId]) {
        return res.json(A2AServer.createJSONRPCError(
          -32602,
          'Task not found',
          null,
          id
        ));
      }

      const task = tasks[taskId];
      res.json(A2AServer.createJSONRPCResponse(task, id));
    } else {
      res.json(A2AServer.createJSONRPCError(
        -32601,
        `Method not found: ${method}`,
        null,
        id
      ));
    }
  } catch (error) {
    res.json(A2AServer.createJSONRPCError(
      -32603,
      `Internal error: ${error.message}`,
      null,
      id
    ));
  }
});

async function executeTaskAsync(taskId) {
  const task = tasks[taskId];
  task.status = TaskStatus.RUNNING;
  task.updated_at = new Date().toISOString();

  try {
    await new Promise(resolve => setTimeout(resolve, 500));
    const output = await executeWeatherTask(task);

    task.status = TaskStatus.COMPLETED;
    task.output = output;
    task.updated_at = new Date().toISOString();
  } catch (error) {
    task.status = TaskStatus.FAILED;
    task.error = {
      code: 'EXECUTION_ERROR',
      message: error.message
    };
    task.updated_at = new Date().toISOString();
  }
}

const PORT = 3002;
app.listen(PORT, () => {
  console.log(`Secure Weather Agent Server running on http://localhost:${PORT}`);
  console.log(`Agent Card: http://localhost:${PORT}/agent-card`);
  console.log('\nAuthentication:');
  console.log('  API Key: api-key-12345 (header: X-API-Key)');
  console.log('  Bearer Token: Generate with: node generate-token.js');
});
