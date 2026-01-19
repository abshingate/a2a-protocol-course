/**
 * Core A2A Protocol data types and models (Node.js)
 * 
 * This module defines the fundamental data structures used in the A2A protocol:
 * - Agent Card
 * - Task
 * - Message
 * - Artifact
 * - Status enums
 */

export const TaskStatus = {
  PENDING: "pending",
  RUNNING: "running",
  COMPLETED: "completed",
  FAILED: "failed",
  CANCELLED: "cancelled"
};

export const MessageRole = {
  USER: "user",
  ASSISTANT: "assistant",
  SYSTEM: "system"
};

export const SecuritySchemeType = {
  API_KEY: "api_key",
  OAUTH2: "oauth2",
  OPENID_CONNECT: "openid_connect",
  BEARER: "bearer"
};

/**
 * Create an Agent Card
 */
export function createAgentCard(data) {
  return {
    name: data.name,
    version: data.version || "1.0.0",
    organization: data.organization || null,
    description: data.description || null,
    capabilities: data.capabilities || [],
    endpoints: data.endpoints || {},
    security_schemes: data.security_schemes || {},
    metadata: data.metadata || {}
  };
}

/**
 * Create a Task Capability
 */
export function createTaskCapability(data) {
  return {
    name: data.name,
    description: data.description,
    input_schema: data.input_schema || null,
    output_schema: data.output_schema || null
  };
}

/**
 * Create a Security Scheme
 */
export function createSecurityScheme(data) {
  return {
    type: data.type,
    name: data.name || null,
    in: data.in || null,
    scheme: data.scheme || null,
    flows: data.flows || null
  };
}

/**
 * Create a Task
 */
export function createTask(data) {
  return {
    id: data.id,
    capability: data.capability,
    status: data.status || TaskStatus.PENDING,
    input: data.input || null,
    output: data.output || null,
    artifacts: data.artifacts || [],
    messages: data.messages || [],
    error: data.error || null,
    created_at: data.created_at || new Date().toISOString(),
    updated_at: data.updated_at || new Date().toISOString(),
    metadata: data.metadata || {}
  };
}

/**
 * Create a Task Request
 */
export function createTaskRequest(data) {
  return {
    capability: data.capability,
    input: data.input || null,
    metadata: data.metadata || {}
  };
}

/**
 * Create a Task Response
 */
export function createTaskResponse(data) {
  return {
    task: data.task,
    stream_url: data.stream_url || null
  };
}

/**
 * Create a Status Update
 */
export function createStatusUpdate(data) {
  return {
    task_id: data.task_id,
    status: data.status,
    progress: data.progress || null,
    message: data.message || null,
    output: data.output || null,
    error: data.error || null,
    timestamp: data.timestamp || new Date().toISOString()
  };
}

/**
 * Create a Message
 */
export function createMessage(data) {
  return {
    id: data.id,
    role: data.role,
    parts: data.parts || [],
    timestamp: data.timestamp || new Date().toISOString(),
    metadata: data.metadata || {}
  };
}

/**
 * Create a Message Part
 */
export function createMessagePart(data) {
  return {
    type: data.type,
    content: data.content,
    metadata: data.metadata || {}
  };
}

/**
 * Create an Artifact
 */
export function createArtifact(data) {
  return {
    id: data.id,
    type: data.type,
    url: data.url || null,
    content: data.content || null,
    metadata: data.metadata || {},
    created_at: data.created_at || new Date().toISOString()
  };
}
