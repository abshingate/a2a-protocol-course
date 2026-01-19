# Module 1: Foundations of A2A Protocol

## Learning Objectives

By the end of this module, you will:
- Understand what the A2A protocol is and why it exists
- Learn the core design principles and goals
- Compare A2A with other agent protocols
- Understand the key concepts and terminology

## What is A2A Protocol?

The Agent-to-Agent (A2A) protocol is a standardized way for AI agents to discover, authenticate, and collaborate with each other. It enables agents from different vendors and frameworks to work together seamlessly.

### Key Goals

1. **Interoperability**: Agents built with different frameworks can communicate
2. **Security**: Enterprise-grade authentication and authorization
3. **Opaque Execution**: Agents can execute tasks without exposing internal logic
4. **Asynchronous**: Support for long-running operations
5. **Modality-Agnostic**: Support for text, JSON, files, images, and more

### Design Principles

- **Simplicity**: Easy to understand and implement
- **Enterprise Ready**: Built for production use with security in mind
- **Framework Agnostic**: Works with any agent framework
- **Standardized**: Based on open standards (HTTP, JSON-RPC, SSE)

## A2A vs Other Protocols

### A2A vs MCP (Model Context Protocol)
- **MCP**: Focuses on connecting agents to tools and data sources
- **A2A**: Focuses on agent-to-agent communication and collaboration
- **Relationship**: A2A agents can use MCP internally to access tools

### A2A vs ACP (Agent Communication Protocol)
- **ACP**: Older protocol with different design goals
- **A2A**: Modern, HTTP-based, more standardized

## Core Concepts

### Agent Card
A JSON document that describes an agent's capabilities, endpoints, and security requirements. Similar to OpenAPI spec but for agents.

### Task
A unit of work that one agent requests another agent to perform. Tasks have a lifecycle: pending → running → completed/failed.

### Message
Agents exchange messages for communication, clarification, or negotiation.

### Artifact
The output of a task - could be structured data, files, images, etc.

### Discovery
The process of finding and learning about other agents via their Agent Cards.

## Architecture Overview

```
┌─────────────┐         ┌─────────────┐
│ Client Agent│────────▶│Server Agent │
│ (Consumer)  │  HTTP   │ (Provider)  │
│             │ JSON-RPC│             │
└─────────────┘         └─────────────┘
      │                        │
      │ 1. Discover            │
      │    (Agent Card)        │
      │                        │
      │ 2. Authenticate        │
      │                        │
      │ 3. Create Task         │
      │                        │
      │ 4. Stream Updates      │
      │    (SSE)               │
      │                        │
      │ 5. Get Artifacts       │
      └────────────────────────┘
```

**Terminology Note:**
- **Client Agent** = Agent that requests services (consumer)
- **Server Agent** = Agent that provides services (provider)
- Both use HTTP/JSON-RPC for communication

## Communication Flow

1. **Discovery**: Client fetches Agent Card from server
2. **Authentication**: Client authenticates using security scheme
3. **Task Creation**: Client sends task request via JSON-RPC
4. **Execution**: Server processes task (may be long-running)
5. **Updates**: Server streams status updates via SSE
6. **Completion**: Client retrieves results and artifacts

## Exercises

### Exercise 1.1: Understanding Agent Cards
Read the example Agent Card in `examples/agent-card-example.json` and identify:
- The agent's capabilities
- Security requirements
- Available endpoints

### Exercise 1.2: Protocol Comparison
Research and compare A2A with MCP. Create a table showing:
- Primary use case
- Communication method
- Discovery mechanism
- Security approach

### Exercise 1.3: Design Your Agent
Think of an agent you'd like to build. Document:
- What tasks it should perform
- What inputs/outputs it needs
- What security it requires

## Next Steps

Once you understand the foundations, proceed to Module 2 to learn about the core data structures.
