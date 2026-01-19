# A2A Protocol Terminology Guide

## Understanding the Terms

The A2A protocol uses specific terminology that can be confusing. Here's a clear explanation:

## Agent (A2A Protocol Level)

An **Agent** is any participant in the A2A protocol. There are two types:

### 1. Server Agent (Remote Agent / Provider Agent)
- **What it is**: An agent that **provides services** to other agents
- **Role**: Waits for requests and executes tasks
- **Implementation**: Runs as an **HTTP server**
- **Example**: Weather Agent that provides weather information

### 2. Client Agent (Initiator Agent / Consumer Agent)
- **What it is**: An agent that **requests services** from other agents
- **Role**: Discovers agents, creates tasks, gets results
- **Implementation**: Uses an **HTTP client** to make requests
- **Example**: Trip Planner Agent that requests weather from Weather Agent

## Server vs Client (HTTP/Technical Level)

These are **implementation details**, not A2A protocol concepts:

### HTTP Server
- **What it is**: The web server that hosts a Server Agent
- **Technology**: Express.js, FastAPI, etc.
- **Does**: Listens on a port, handles HTTP requests
- **Example**: `weather-agent-server.js` - the HTTP server hosting the Weather Agent

### HTTP Client
- **What it is**: The code that makes HTTP requests to Server Agents
- **Technology**: axios, httpx, fetch, etc.
- **Does**: Sends HTTP requests, receives responses
- **Example**: `weather-agent-client.js` - the HTTP client used by a Client Agent

## The Confusion

When we say:
- **"Server Agent"** = An agent that provides services (A2A concept) + HTTP server (implementation)
- **"Client Agent"** = An agent that requests services (A2A concept) + HTTP client (implementation)

## Real-World Analogy

Think of it like a restaurant:

- **Server Agent** = The restaurant (provides food/service)
  - The **HTTP server** = The building/kitchen where the restaurant operates
  
- **Client Agent** = A customer (requests food/service)
  - The **HTTP client** = The phone/car the customer uses to contact the restaurant

## In Our Examples

### Module 3: Simple Agents
- `weather-agent-server.js` = **Server Agent** (provides weather) running on an **HTTP server**
- `weather-agent-client.js` = **Client Agent** (requests weather) using an **HTTP client**

### Module 4: Discovery and Authentication
- `secure-weather-agent-server.js` = **Server Agent** with authentication
- `secure-weather-agent-client.js` = **Client Agent** that authenticates

### Module 8: End-to-End Project
- `trip-planner-orchestrator.js` = **Client Agent** that coordinates multiple **Server Agents**
  - It's a client because it requests services
  - But it could also be a server if other agents request from it!

## Key Takeaway

**An agent can be both!**
- A **Server Agent** when it provides services
- A **Client Agent** when it requests services

Most real-world agents are **both** - they provide some services and request others.

## File Naming Convention

To reduce confusion, our files are named:
- `*-server.js` = Server Agent (provides services) + HTTP server
- `*-client.js` = Client Agent (requests services) + HTTP client
- `*-agent.js` = Could be either, or both

## Summary Table

| Term | A2A Protocol Meaning | Implementation | Example |
|------|---------------------|----------------|---------|
| **Server Agent** | Agent that provides services | HTTP Server | Weather Agent |
| **Client Agent** | Agent that requests services | HTTP Client | Trip Planner Agent |
| **Agent** | Generic term for any participant | Either or both | Any A2A participant |

Remember: **Agent** = A2A concept, **Server/Client** = HTTP implementation
