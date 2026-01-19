# Module 2: Core Data Structures

## Learning Objectives

By the end of this module, you will:
- Understand the Agent Card structure in detail
- Learn about Task lifecycle and states
- Understand Message format and parts
- Learn about Artifacts and content types
- Implement these structures in code

## Agent Card

The Agent Card is a JSON document that describes an agent's capabilities and how to interact with it.

### Structure

```javascript
{
  "name": "agent-name",
  "version": "1.0.0",
  "organization": "Company Name",
  "description": "What this agent does",
  "capabilities": [...],      // Tasks the agent can perform
  "endpoints": {...},         // API endpoints
  "security_schemes": {...},   // Authentication methods
  "metadata": {...}           // Additional info
}
```

### Capabilities

Each capability defines a task the agent can perform:

```javascript
{
  "name": "task_name",
  "description": "What this task does",
  "input_schema": {...},      // JSON Schema for inputs
  "output_schema": {...}      // JSON Schema for outputs
}
```

## Task Lifecycle

Tasks progress through these states:

1. **PENDING**: Task created but not started
2. **RUNNING**: Task is being executed
3. **COMPLETED**: Task finished successfully
4. **FAILED**: Task encountered an error
5. **CANCELLED**: Task was cancelled

### Task Structure

```javascript
{
  "id": "unique-task-id",
  "capability": "task_name",
  "status": "pending|running|completed|failed|cancelled",
  "input": {...},             // Task inputs
  "output": {...},            // Task outputs (when completed)
  "artifacts": [...],         // Generated artifacts
  "messages": [...],          // Conversation messages
  "error": {...},             // Error info (if failed)
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

## Messages

Agents exchange messages for communication. Messages contain parts with different content types.

### Message Structure

```javascript
{
  "id": "message-id",
  "role": "user|assistant|system",
  "parts": [
    {
      "type": "text|json|image|file",
      "content": "...",
      "metadata": {...}
    }
  ],
  "timestamp": "timestamp"
}
```

## Artifacts

Artifacts are outputs from tasks - files, images, structured data, etc.

### Artifact Structure

```javascript
{
  "id": "artifact-id",
  "type": "file|json|image|...",
  "url": "https://...",       // URL to artifact (if external)
  "content": "...",           // Inline content (if small)
  "metadata": {...},
  "created_at": "timestamp"
}
```

## Code Examples

Use the utilities in `common/a2a-types.js`:
- `createAgentCard()` - Creating Agent Cards programmatically
- `createTask()` - Managing task states
- `createMessage()` - Creating and sending messages
- `createArtifact()` - Working with artifacts

## Exercises

### Exercise 2.1: Create an Agent Card
Create an Agent Card for a "calculator-agent" that can:
- Add two numbers
- Multiply two numbers
- Calculate square root

### Exercise 2.2: Task State Machine
Implement a function that validates task state transitions:
- PENDING → RUNNING ✓
- RUNNING → COMPLETED ✓
- RUNNING → FAILED ✓
- RUNNING → CANCELLED ✓
- PENDING → CANCELLED ✓
- Others should fail

### Exercise 2.3: Message Builder
Create a utility function to build messages with multiple parts:
- Text part
- JSON part
- File reference part

## Next Steps

Proceed to Module 3 to build your first working agents!
