# Module 5: Advanced Features

## Learning Objectives

By the end of this module, you will:
- Implement long-running operations (LRO)
- Use Server-Sent Events (SSE) for streaming
- Handle push notifications via webhooks
- Implement task cancellation
- Handle errors and retries gracefully

## Long-Running Operations

Some tasks take time to complete. Instead of blocking, we:
1. Create task immediately (returns task_id)
2. Execute task asynchronously
3. Stream status updates to client
4. Client can poll or stream for updates

## Server-Sent Events (SSE)

SSE allows the server to push updates to the client in real-time.

### SSE Format

```
event: status_update
data: {"task_id": "...", "status": "running", "progress": 0.5}

event: status_update
data: {"task_id": "...", "status": "completed"}
```

### Implementation

```javascript
app.get('/tasks/:task_id/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  
  const taskId = req.params.task_id;
  const task = tasks[taskId];
  
  const interval = setInterval(() => {
    if (task.status === 'completed' || task.status === 'failed') {
      clearInterval(interval);
      res.end();
      return;
    }
    
    res.write(`event: status_update\n`);
    res.write(`data: ${JSON.stringify(statusUpdate)}\n\n`);
  }, 1000);
});
```

## Task Cancellation

Clients can cancel tasks that are still running:

```javascript
// Client
await client.cancelTask(taskId);

// Server
if (task.status === 'running') {
  task.cancelled = true;
  task.status = TaskStatus.CANCELLED;
}
```

## Progress Updates

For long-running tasks, provide progress updates:

```javascript
{
    "task_id": "...",
    "status": "running",
    "progress": 0.65,  // 0.0 to 1.0
    "message": "Processing 65% complete"
}
```

## Error Handling

### Retry Logic

```javascript
async function createTaskWithRetry(client, request, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await client.createTask(request);
    } catch (error) {
      if (attempt === maxRetries - 1) {
        throw error;
      }
      await new Promise(resolve => setTimeout(resolve, 2 ** attempt * 1000));
    }
  }
}
```

### Error Types

- **Network errors**: Retry with backoff
- **Authentication errors**: Don't retry, fix credentials
- **Validation errors**: Don't retry, fix input
- **Server errors**: Retry with backoff

## Webhooks (Advanced)

Instead of polling or SSE, server can call client's webhook:

```javascript
// Client provides webhook URL
const taskRequest = createTaskRequest({
  capability: '...',
  input: {...},
  metadata: { webhook_url: 'https://client.example.com/webhook' }
});

// Server calls webhook when task completes
await axios.post(webhookUrl, statusUpdate);
```

## Code Examples

Ready-to-run examples in `examples/`:
- `long-running-task-server.js` - Server with SSE streaming and progress updates
- `long-running-task-client.js` - Client that streams progress updates

### Running the Examples

```bash
# Terminal 1: Start the server
cd modules/05-advanced-features/examples
node long-running-task-server.js

# Terminal 2: Run the client
node long-running-task-client.js
```

The server runs on port 3003 and demonstrates:
- Long-running task execution
- Real-time progress updates via SSE
- Task status streaming

## Exercises

### Exercise 5.1: Add Progress Updates
Modify a task to:
- Report progress (0-100%)
- Stream progress via SSE
- Update progress message

### Exercise 5.2: Implement Cancellation
Add cancellation support:
- Client can cancel running tasks
- Server checks cancellation flag
- Task stops gracefully

### Exercise 5.3: Retry Logic
Implement retry logic:
- Exponential backoff
- Max retry attempts
- Different strategies for different errors

## Next Steps

Proceed to Module 6 to learn about multi-modal content and artifacts!
