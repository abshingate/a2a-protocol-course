/**
 * Example: Simple Weather Agent Server (Node.js)
 * 
 * This is a basic server agent that provides weather information.
 * It demonstrates:
 * - Serving an Agent Card
 * - Handling JSON-RPC requests
 * - Task creation and execution
 */

import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { createAgentCard, createTaskCapability, createTask, TaskStatus } from '../../../common/a2a-types.js';
import { A2AServer } from '../../../common/transport.js';

const app = express();
app.use(express.json());

// In-memory task store (use database in production)
const tasks = {};

// Mock weather data
const WEATHER_DATA = {
  'San Francisco': { temperature: 18, condition: 'foggy', humidity: 75 },
  'New York': { temperature: 22, condition: 'sunny', humidity: 60 },
  'London': { temperature: 15, condition: 'rainy', humidity: 85 },
  'Tokyo': { temperature: 25, condition: 'cloudy', humidity: 70 }
};

function getAgentCard() {
  return createAgentCard({
    name: 'weather-agent',
    version: '1.0.0',
    organization: 'Example Corp',
    description: 'Provides weather information for locations',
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
        },
        output_schema: {
          type: 'object',
          properties: {
            temperature: { type: 'number' },
            condition: { type: 'string' },
            humidity: { type: 'number' }
          }
        }
      })
    ],
    endpoints: {
      rpc: 'http://localhost:3001/rpc'
    },
    security_schemes: {},
    metadata: {}
  });
}

async function executeWeatherTask(task) {
  const location = task.input?.location;
  const units = task.input?.units || 'celsius';

  if (!location) {
    throw new Error('Location is required');
  }

  // Get weather data (mock)
  const weather = WEATHER_DATA[location] || {
    temperature: 20,
    condition: 'unknown',
    humidity: 50
  };

  // Convert temperature if needed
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

// Serve Agent Card
app.get('/agent-card', (req, res) => {
  res.json(getAgentCard());
});

app.get('/.well-known/agent-card', (req, res) => {
  res.json(getAgentCard());
});

// JSON-RPC endpoint
app.post('/rpc', async (req, res) => {
  const { method, params = {}, id = 1 } = req.body;

  try {
    if (method === 'a2a.task.create') {
      // Create task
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
      // Get task status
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
    // Simulate some work
    await new Promise(resolve => setTimeout(resolve, 500));

    // Execute task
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

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Weather Agent Server running on http://localhost:${PORT}`);
  console.log(`Agent Card: http://localhost:${PORT}/agent-card`);
});
