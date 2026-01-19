/**
 * Trip Planner Orchestrator - Client Agent
 * 
 * This is a complete orchestrator that coordinates multiple Server Agents
 * to plan an international trip. It demonstrates:
 * - Multi-agent discovery
 * - Parallel task execution
 * - Result aggregation
 * - Error handling
 */

import { A2AClient } from '../../../common/transport.js';
import { discoverAgent } from '../../../common/auth.js';
import { createTaskRequest } from '../../../common/a2a-types.js';

class TripPlannerOrchestrator {
  constructor() {
    this.agents = {};
    this.clients = {};
  }

  async discoverAgents(agentConfigs) {
    console.log('🔍 Discovering agents...\n');
    
    for (const [name, url] of Object.entries(agentConfigs)) {
      try {
        const agentCard = await discoverAgent(url);
        this.agents[name] = agentCard;
        this.clients[name] = new A2AClient(url);
        console.log(`✓ ${name}: ${agentCard.name} v${agentCard.version}`);
        console.log(`  ${agentCard.description}`);
      } catch (error) {
        console.log(`✗ ${name}: Failed to discover (${error.message})`);
      }
    }
    console.log('');
  }

  async planTrip(destination, startDate, endDate, budget) {
    console.log(`📋 Planning trip to ${destination}...`);
    console.log(`   Dates: ${startDate} to ${endDate}`);
    console.log(`   Budget: $${budget}\n`);

    // Execute all tasks in parallel
    console.log('🚀 Creating tasks in parallel...\n');
    const tasks = await Promise.allSettled([
      this.getWeather(destination, startDate, endDate),
      this.getCurrencyRates(destination),
      this.findFlights(destination, startDate, endDate, budget),
      this.findHotels(destination, startDate, endDate, budget)
    ]);

    // Extract results
    const results = {
      destination,
      dates: { start: startDate, end: endDate },
      budget: budget,
      weather: this.extractResult(tasks[0], 'Weather'),
      currency: this.extractResult(tasks[1], 'Currency'),
      flights: this.extractResult(tasks[2], 'Flights'),
      hotels: this.extractResult(tasks[3], 'Hotels')
    };

    // Calculate total cost
    results.total_cost = this.calculateTotalCost(results);

    return results;
  }

  async getWeather(destination, startDate, endDate) {
    if (!this.clients.weather) {
      throw new Error('Weather agent not available');
    }

    const request = createTaskRequest({
      capability: 'get_weather',
      input: { 
        location: destination 
      }
    });

    const response = await this.clients.weather.createTask(request);
    return this.waitForCompletion('weather', response.task.id);
  }

  async getCurrencyRates(destination) {
    if (!this.clients.currency) {
      throw new Error('Currency agent not available');
    }

    // Map destination to currency
    const currencyMap = {
      'London': 'GBP',
      'Paris': 'EUR',
      'Tokyo': 'JPY',
      'New York': 'USD',
      'San Francisco': 'USD'
    };

    const currency = currencyMap[destination] || 'USD';
    const request = createTaskRequest({
      capability: 'get_rates',
      input: { currency }
    });

    const response = await this.clients.currency.createTask(request);
    return this.waitForCompletion('currency', response.task.id);
  }

  async findFlights(destination, startDate, endDate, budget) {
    if (!this.clients.flight) {
      throw new Error('Flight agent not available');
    }

    const request = createTaskRequest({
      capability: 'search_flights',
      input: { 
        destination, 
        start_date: startDate, 
        end_date: endDate,
        max_price: budget * 0.4  // 40% of budget for flights
      }
    });

    const response = await this.clients.flight.createTask(request);
    return this.waitForCompletion('flight', response.task.id);
  }

  async findHotels(destination, startDate, endDate, budget) {
    if (!this.clients.hotel) {
      throw new Error('Hotel agent not available');
    }

    // Calculate number of nights
    const start = new Date(startDate);
    const end = new Date(endDate);
    const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    const request = createTaskRequest({
      capability: 'search_hotels',
      input: {
        destination,
        start_date: startDate,
        end_date: endDate,
        max_price: (budget * 0.5) / nights  // 50% of budget for hotels, per night
      }
    });

    const response = await this.clients.hotel.createTask(request);
    return this.waitForCompletion('hotel', response.task.id);
  }

  async waitForCompletion(agentName, taskId, maxWait = 30) {
    const client = this.clients[agentName];

    for (let i = 0; i < maxWait; i++) {
      await new Promise(resolve => setTimeout(resolve, 500));
      const task = await client.getTask(taskId);

      if (task.status === 'completed') {
        return task;
      } else if (task.status === 'failed') {
        throw new Error(`Task failed: ${task.error?.message || 'Unknown error'}`);
      }
    }

    throw new Error('Task timed out');
  }

  extractResult(result, serviceName) {
    if (result.status === 'fulfilled') {
      const task = result.value;
      if (task && task.status === 'completed') {
        console.log(`✓ ${serviceName}: Success`);
        return task.output;
      }
      console.log(`✗ ${serviceName}: Task not completed`);
      return { error: 'Task not completed' };
    }
    console.log(`✗ ${serviceName}: ${result.reason?.message || 'Unknown error'}`);
    return { error: result.reason?.message || 'Unknown error' };
  }

  calculateTotalCost(trip) {
    let total = 0;

    // Add flight cost
    if (trip.flights?.flights && trip.flights.flights.length > 0) {
      total += trip.flights.flights[0].price;
    }

    // Add hotel cost
    if (trip.hotels?.hotels && trip.hotels.hotels.length > 0) {
      const start = new Date(trip.dates.start);
      const end = new Date(trip.dates.end);
      const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      total += trip.hotels.hotels[0].price_per_night * nights;
    }

    return total;
  }

  printTripPlan(trip) {
    console.log('\n' + '='.repeat(60));
    console.log('📅 TRIP PLAN');
    console.log('='.repeat(60));
    console.log(`Destination: ${trip.destination}`);
    console.log(`Dates: ${trip.dates.start} to ${trip.dates.end}`);
    console.log(`Budget: $${trip.budget}`);
    console.log(`Total Cost: $${trip.total_cost.toFixed(2)}`);
    console.log(`Remaining: $${(trip.budget - trip.total_cost).toFixed(2)}`);
    console.log('');

    // Weather
    if (trip.weather?.temperature) {
      console.log('🌤️  WEATHER');
      console.log(`   Temperature: ${trip.weather.temperature}°C`);
      console.log(`   Condition: ${trip.weather.condition}`);
      console.log(`   Humidity: ${trip.weather.humidity}%`);
    } else {
      console.log('🌤️  WEATHER: Not available');
    }
    console.log('');

    // Currency
    if (trip.currency?.rate) {
      console.log('💱 CURRENCY');
      console.log(`   Exchange Rate: 1 USD = ${trip.currency.rate.toFixed(2)} ${trip.currency.currency}`);
    } else {
      console.log('💱 CURRENCY: Not available');
    }
    console.log('');

    // Flights
    if (trip.flights?.flights && trip.flights.flights.length > 0) {
      console.log('✈️  FLIGHTS');
      const flight = trip.flights.flights[0];
      console.log(`   Airline: ${flight.airline}`);
      console.log(`   Price: $${flight.price}`);
      console.log(`   Duration: ${flight.duration}`);
      console.log(`   Stops: ${flight.stops}`);
    } else {
      console.log('✈️  FLIGHTS: Not available');
    }
    console.log('');

    // Hotels
    if (trip.hotels?.hotels && trip.hotels.hotels.length > 0) {
      console.log('🏨 HOTELS');
      const hotel = trip.hotels.hotels[0];
      console.log(`   Name: ${hotel.name}`);
      console.log(`   Price per night: $${hotel.price_per_night}`);
      console.log(`   Rating: ${hotel.rating}/5.0`);
      console.log(`   Location: ${hotel.location}`);
    } else {
      console.log('🏨 HOTELS: Not available');
    }
    console.log('='.repeat(60));
  }
}

async function main() {
  const orchestrator = new TripPlannerOrchestrator();

  // Discover all agents
  await orchestrator.discoverAgents({
    weather: 'http://localhost:3001',   // From Module 3
    flight: 'http://localhost:3005',
    hotel: 'http://localhost:3006',
    currency: 'http://localhost:3007'
  });

  try {
    // Plan a trip
    const trip = await orchestrator.planTrip(
      'London',
      '2024-06-01',
      '2024-06-04',
      2000.0
    );

    // Print the complete trip plan
    orchestrator.printTripPlan(trip);
  } catch (error) {
    console.error('\n❌ Error planning trip:', error.message);
  }
}

main().catch(console.error);
