# Module 8: End-to-End Project

## Learning Objectives

By the end of this module, you will:
- Build a complete multi-agent system
- Integrate all features learned
- Handle real-world scenarios
- Implement monitoring and observability
- Test and validate the system

## Project: International Trip Planner

Build a system with multiple agents collaborating to plan an international trip:

### Agents

1. **Flight Agent**: Finds and books flights
2. **Hotel Agent**: Finds and books hotels
3. **Weather Agent**: Provides weather forecasts
4. **Currency Agent**: Provides currency exchange rates
5. **Trip Planner Agent** (Orchestrator): Coordinates other agents

### User Flow

```
User Request
    │
    ▼
Trip Planner Agent
    │
    ├──▶ Flight Agent (find flights)
    │
    ├──▶ Hotel Agent (find hotels)
    │
    ├──▶ Weather Agent (weather forecast)
    │
    ├──▶ Currency Agent (exchange rates)
    │
    ▼
Combined Trip Plan
```

## Requirements

### Functional Requirements

1. **Trip Planner Agent**:
   - Accepts trip request (destination, dates, budget)
   - Coordinates with other agents
   - Combines results into trip plan
   - Handles errors and fallbacks

2. **Flight Agent**:
   - Searches for flights
   - Returns flight options
   - Supports filtering (price, duration, stops)

3. **Hotel Agent**:
   - Searches for hotels
   - Returns hotel options
   - Supports filtering (price, rating, location)

4. **Weather Agent**:
   - Provides weather forecast
   - Multiple days support

5. **Currency Agent**:
   - Provides exchange rates
   - Currency conversion

### Non-Functional Requirements

1. **Security**: All agents require authentication
2. **Streaming**: Long-running tasks stream progress
3. **Error Handling**: Graceful degradation
4. **Monitoring**: Logging and metrics
5. **Testing**: Unit and integration tests

## Implementation Steps

### Step 1: Set Up Project Structure

```
trip-planner/
├── agents/
│   ├── flight_agent/
│   ├── hotel_agent/
│   ├── weather_agent/
│   ├── currency_agent/
│   └── trip_planner_agent/
├── common/
├── tests/
└── docker-compose.yml
```

### Step 2: Implement Individual Agents

Start with simple implementations, then add features:
- Agent Cards
- Basic task handling
- Authentication
- Error handling

### Step 3: Implement Orchestrator

Trip Planner Agent:
- Discovers other agents
- Creates parallel tasks
- Aggregates results
- Handles failures

### Step 4: Add Advanced Features

- Streaming for long operations
- Progress updates
- Cancellation support
- Multi-modal content (images, PDFs)

### Step 5: Add Security

- Authentication for all agents
- TLS/HTTPS
- Input validation
- Rate limiting

### Step 6: Add Monitoring

- Logging
- Metrics (response time, success rate)
- Tracing
- Health checks

### Step 7: Testing

- Unit tests for each agent
- Integration tests
- End-to-end tests
- Load testing

## Complete Implementation

This module includes a **full, working implementation** of a multi-agent trip planning system.

### Files in `examples/`:

**Server Agents (Service Providers):**
- `flight-agent.js` - Flight search service (port 3005)
- `hotel-agent.js` - Hotel search service (port 3006)
- `currency-agent.js` - Currency exchange rates (port 3007)

**Client Agent (Service Consumer):**
- `trip-planner-orchestrator.js` - Coordinates all agents

**Utilities:**
- `start-all-agents.sh` - Script to start all agents
- `README.md` - Detailed documentation

### Quick Start

```bash
# Option 1: Start all agents manually (see examples/README.md)
# Option 2: Use the start script
cd modules/08-end-to-end-project/examples
./start-all-agents.sh

# In another terminal, run the orchestrator
node trip-planner-orchestrator.js
```

### What It Demonstrates

- ✅ Complete multi-agent system
- ✅ Agent discovery and connection
- ✅ Parallel task execution
- ✅ Result aggregation
- ✅ Error handling
- ✅ Service composition
- ✅ Real-world use case

See `examples/README.md` for complete documentation and usage instructions.

## Deliverables

1. **Working System**: All agents running and communicating
2. **Documentation**: README for each agent
3. **Tests**: Comprehensive test suite
4. **Demo**: Working demo with example requests

## Exercises

### Exercise 8.1: Build Flight Agent
Implement a flight agent that:
- Accepts search criteria
- Returns flight options (mock data)
- Supports filtering
- Has authentication

### Exercise 8.2: Build Hotel Agent
Implement a hotel agent similar to flight agent.

### Exercise 8.3: Build Trip Planner
Implement orchestrator that:
- Discovers all agents
- Creates parallel tasks
- Combines results
- Handles partial failures

### Exercise 8.4: Add Monitoring
Add:
- Request logging
- Performance metrics
- Health endpoints
- Error tracking

## Evaluation Criteria

- **Functionality**: All features working
- **Code Quality**: Clean, well-documented code
- **Error Handling**: Graceful error handling
- **Security**: Proper authentication
- **Testing**: Good test coverage
- **Documentation**: Clear documentation

## Next Steps

After completing this project:
- Deploy to cloud (AWS, GCP, Azure)
- Add more agents (restaurant, activity, etc.)
- Implement advanced features (micropayments, reputation)
- Contribute to open-source A2A implementations

## Congratulations! 🎉

You've completed the A2A Protocol training course! You now have the skills to:
- Build A2A agents from scratch
- Implement advanced features
- Deploy production-ready systems
- Contribute to the A2A ecosystem

Keep learning and building!
