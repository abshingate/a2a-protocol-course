/**
 * Example: Multi-Modal Agent Server
 * 
 * This example demonstrates:
 * - Handling multiple content types (text, JSON, files)
 * - File uploads
 * - Artifact creation and management
 */

import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { createAgentCard, createTaskCapability, createTask, TaskStatus, createArtifact, createMessage, createMessagePart } from '../../../common/a2a-types.js';
import { A2AServer } from '../../../common/transport.js';
import fs from 'fs/promises';
import path from 'path';

const app = express();
app.use(express.json());

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

const tasks = {};
const artifacts = {};

// Ensure uploads directory exists
fs.mkdir('uploads', { recursive: true }).catch(console.error);

function getAgentCard() {
  return createAgentCard({
    name: 'multimodal-agent',
    version: '1.0.0',
    description: 'Agent that handles multiple content types and file operations',
    capabilities: [
      createTaskCapability({
        name: 'analyze_content',
        description: 'Analyze text, JSON, or file content',
        input_schema: {
          type: 'object',
          properties: {
            content_type: {
              type: 'string',
              enum: ['text', 'json', 'file'],
              description: 'Type of content to analyze'
            },
            content: {
              type: 'string',
              description: 'Content to analyze (text or JSON string)'
            },
            file_id: {
              type: 'string',
              description: 'ID of uploaded file (if content_type is file)'
            }
          },
          required: ['content_type']
        }
      }),
      createTaskCapability({
        name: 'generate_report',
        description: 'Generate a report from data',
        input_schema: {
          type: 'object',
          properties: {
            data: { type: 'object' },
            format: {
              type: 'string',
              enum: ['json', 'text'],
              default: 'json'
            }
          },
          required: ['data']
        }
      })
    ],
    endpoints: {
      rpc: 'http://localhost:3004/rpc',
      upload: 'http://localhost:3004/upload'
    },
    metadata: {}
  });
}

// Serve Agent Card
app.get('/agent-card', (req, res) => {
  res.json(getAgentCard());
});

// File upload endpoint
app.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const artifact = createArtifact({
    id: uuidv4(),
    type: 'file',
    url: `http://localhost:3004/files/${req.file.filename}`,
    metadata: {
      filename: req.file.originalname,
      size: req.file.size,
      mime_type: req.file.mimetype,
      upload_path: req.file.path
    }
  });

  artifacts[artifact.id] = artifact;
  res.json(artifact);
});

// File download endpoint
app.get('/files/:filename', async (req, res) => {
  const filePath = path.join('uploads', req.params.filename);
  try {
    await fs.access(filePath);
    res.sendFile(path.resolve(filePath));
  } catch (error) {
    res.status(404).json({ error: 'File not found' });
  }
});

// JSON-RPC endpoint
app.post('/rpc', (req, res) => {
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
      executeTaskAsync(task.id);

      res.json(A2AServer.createJSONRPCResponse({ task }, id));
    } else if (method === 'a2a.task.get') {
      const taskId = params.task_id;
      if (!taskId || !tasks[taskId]) {
        return res.json(A2AServer.createJSONRPCError(-32602, 'Task not found', null, id));
      }
      res.json(A2AServer.createJSONRPCResponse(tasks[taskId], id));
    } else {
      res.json(A2AServer.createJSONRPCError(-32601, `Method not found: ${method}`, null, id));
    }
  } catch (error) {
    res.json(A2AServer.createJSONRPCError(-32603, `Internal error: ${error.message}`, null, id));
  }
});

async function executeTaskAsync(taskId) {
  const task = tasks[taskId];
  task.status = TaskStatus.RUNNING;
  task.updated_at = new Date().toISOString();

  try {
    await new Promise(resolve => setTimeout(resolve, 500));

    if (task.capability === 'analyze_content') {
      const { content_type, content, file_id } = task.input;

      let analysis = {};
      if (content_type === 'text') {
        analysis = {
          word_count: content.split(/\s+/).length,
          char_count: content.length,
          type: 'text_analysis'
        };
      } else if (content_type === 'json') {
        const parsed = JSON.parse(content);
        analysis = {
          keys: Object.keys(parsed),
          key_count: Object.keys(parsed).length,
          type: 'json_analysis'
        };
      } else if (content_type === 'file') {
        const artifact = Object.values(artifacts).find(a => a.id === file_id);
        if (artifact) {
          analysis = {
            filename: artifact.metadata.filename,
            size: artifact.metadata.size,
            type: 'file_analysis'
          };
        }
      }

      task.status = TaskStatus.COMPLETED;
      task.output = { analysis };
    } else if (task.capability === 'generate_report') {
      const { data, format } = task.input;
      const report = format === 'text' 
        ? JSON.stringify(data, null, 2)
        : data;

      const artifact = createArtifact({
        id: uuidv4(),
        type: format === 'text' ? 'text' : 'json',
        content: report,
        metadata: {
          format: format,
          generated_at: new Date().toISOString()
        }
      });

      task.status = TaskStatus.COMPLETED;
      task.output = { report: report };
      task.artifacts = [artifact];
    }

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

const PORT = 3004;
app.listen(PORT, () => {
  console.log(`Multi-Modal Agent Server running on http://localhost:${PORT}`);
  console.log(`Agent Card: http://localhost:${PORT}/agent-card`);
  console.log('\nTry it:');
  console.log('  node multimodal-agent-client.js');
});
