/**
 * Example: Multi-Modal Agent Client
 * 
 * This client demonstrates:
 * - Sending different content types
 * - File uploads
 * - Working with artifacts
 */

import { A2AClient } from '../../../common/transport.js';
import { discoverAgent } from '../../../common/auth.js';
import { createTaskRequest } from '../../../common/a2a-types.js';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';

async function uploadFile(agentUrl, filePath) {
  const form = new FormData();
  form.append('file', fs.createReadStream(filePath));

  const response = await axios.post(`${agentUrl}/upload`, form, {
    headers: form.getHeaders()
  });

  return response.data;
}

async function analyzeContent(client, contentType, content, fileId = null) {
  const taskRequest = createTaskRequest({
    capability: 'analyze_content',
    input: {
      content_type: contentType,
      content: content,
      file_id: fileId
    }
  });

  const response = await client.createTask(taskRequest);
  const taskId = response.task.id;

  // Poll for completion
  for (let i = 0; i < 10; i++) {
    await new Promise(resolve => setTimeout(resolve, 500));
    const task = await client.getTask(taskId);

    if (task.status === 'completed') {
      return task.output;
    } else if (task.status === 'failed') {
      throw new Error(task.error?.message || 'Task failed');
    }
  }

  throw new Error('Task timed out');
}

async function main() {
  const agentUrl = 'http://localhost:3004';

  console.log(`Discovering agent at ${agentUrl}...`);
  try {
    const agentCard = await discoverAgent(agentUrl);
    console.log(`✓ Discovered: ${agentCard.name}\n`);
  } catch (error) {
    console.error(`✗ Failed to discover agent: ${error.message}`);
    return;
  }

  const client = new A2AClient(agentUrl);

  try {
    console.log('=== Analyzing Text Content ===');
    const textAnalysis = await analyzeContent(
      client,
      'text',
      'This is a sample text for analysis. It contains multiple words.'
    );
    console.log('Text Analysis:', textAnalysis);

    console.log('\n=== Analyzing JSON Content ===');
    const jsonAnalysis = await analyzeContent(
      client,
      'json',
      JSON.stringify({ name: 'John', age: 30, city: 'New York' })
    );
    console.log('JSON Analysis:', jsonAnalysis);

    console.log('\n=== Generating Report ===');
    const reportRequest = createTaskRequest({
      capability: 'generate_report',
      input: {
        data: { sales: 1000, profit: 200, expenses: 800 },
        format: 'text'
      }
    });

    const reportResponse = await client.createTask(reportRequest);
    const reportTask = await client.getTask(reportResponse.task.id);
    
    if (reportTask.status === 'completed') {
      console.log('Report:', reportTask.output.report);
      if (reportTask.artifacts && reportTask.artifacts.length > 0) {
        console.log('Artifacts:', reportTask.artifacts);
      }
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
  }
}

main().catch(console.error);
