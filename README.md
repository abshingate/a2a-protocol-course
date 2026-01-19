# A2A Protocol Training Course

A comprehensive training course on building Agent-to-Agent (A2A) protocol implementations, covering everything from simple to advanced features.

## Course Overview

This course provides hands-on training for implementing the A2A protocol, a standardized way for AI agents to discover, authenticate, and collaborate with each other. You'll learn to build agents that can communicate securely, handle complex workflows, and work together in an interoperable ecosystem.

> **New to A2A?** Check out `TERMINOLOGY.md` to understand the difference between Agents, Servers, and Clients in the A2A context.

## Learning Objectives

By the end of this course, you will be able to:

- Understand the A2A protocol architecture and design principles
- Implement core components: Agent Cards, Tasks, Messages, and Artifacts
- Build client and server agents that communicate via A2A
- Implement discovery, authentication, and authorization
- Handle long-running tasks with streaming updates
- Support multi-modal content (text, JSON, files, images)
- Implement advanced security features and trust models
- Build end-to-end agent collaboration systems

## Course Structure

The course is organized into 8 progressive modules:

### Module 1: Foundations of A2A Protocol
- Introduction to A2A protocol
- Design principles and goals
- Comparison with other agent protocols (MCP, ACP)
- Core concepts and terminology

### Module 2: Core Data Structures
- Agent Card structure and metadata
- Task lifecycle and states
- Message format and parts
- Artifacts and content types

### Module 3: Simple Agent Implementation
- Building a basic server agent
- Building a basic client agent
- JSON-RPC communication
- Simple request/response flow

### Module 4: Discovery and Authentication
- Agent discovery via Agent Cards
- Security schemes (API keys, OAuth2, OIDC)
- TLS and certificate verification
- Authorization and access control

### Module 5: Advanced Features
- Long-running operations (LRO)
- Server-Sent Events (SSE) streaming
- Push notifications via webhooks
- Task cancellation and error handling

### Module 6: Multi-Modal Content
- Supporting multiple content types
- File uploads and downloads
- Image and media handling
- Content negotiation

### Module 7: Advanced Security and Trust
- Cryptographic identity verification
- Reputation systems
- Opaque execution
- Privacy and data protection

### Module 8: End-to-End Project
- Building a complete multi-agent system
- International trip planning use case
- Integration testing
- Monitoring and observability

## Prerequisites

- **Node.js 18+**
- Basic understanding of HTTP, REST APIs, and JSON
- Familiarity with authentication concepts (OAuth, API keys)
- Basic knowledge of async programming

## Getting Started

1. **Clone or navigate to this repository**
   ```bash
   cd a2a-protocol-course
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Quick Start (Recommended)**
   ```bash
   # Follow the quick start guide
   cat QUICKSTART.md
   ```

4. **Start with Module 1**
   ```bash
   cd modules/01-foundations
   # Follow the README in each module
   ```

## Project Structure

```
a2a-protocol-course/
├── README.md                 # This file
├── package.json              # Node.js dependencies
├── QUICKSTART.md             # Quick start guide
├── modules/                  # Training modules
│   ├── 01-foundations/
│   ├── 02-core-structures/
│   ├── 03-simple-agents/
│   │   └── examples/         # Node.js examples
│   ├── 04-discovery-auth/
│   ├── 05-advanced-features/
│   ├── 06-multimodal/
│   ├── 07-security-trust/
│   └── 08-end-to-end-project/
├── common/                   # Shared utilities
│   ├── a2a-types.js
│   ├── transport.js
│   └── auth.js
└── tests/                    # Test suites and compliance tests
```

## Resources

- [Official A2A Protocol Specification](https://a2a-protocol.org/dev/specification/)
- [A2A Protocol Documentation](https://a2a-protocol.org/latest/topics/what-is-a2a/)
- [IBM Think: Agent-to-Agent Protocol](https://www.ibm.com/think/topics/agent2agent-protocol)

## Contributing

This is a training course. Feel free to extend it with additional examples, exercises, or modules.

See `CONTRIBUTING.md` for contribution guidelines, including:
- Commit message conventions (Conventional Commits)
- Git hooks setup (Husky & Commitlint)
- Development workflow

## License

MIT License - Feel free to use this course for learning and teaching purposes.
