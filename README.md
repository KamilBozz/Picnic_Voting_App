# Picnic & Voting App  
**Real-Time Event Planning & Voting Web App**

Jicnic is a full-stack web application that helps groups plan events (such as a picnic) by collecting availability votes for multiple dates and displaying real-time updates and weather forecasts. The app combines frontend and backend development with AJAX, REST APIs, and WebSockets.

---

## Features

### Authentication & Sessions
- User signup, login, logout via AJAX  
- Session persistence using secure cookies  
- Automatic session detection on page load  

### Voting System
- View available event dates dynamically  
- Vote **Yes**, **No**, or **Unset(??)** for each date  
- Highlight the current user’s vote  
- Backend-controlled number of available dates  

### Real-Time Updates
- WebSocket integration for live vote updates  
- Votes refresh automatically for all connected users without page reloads  

### Weather Forecast Integration
- Displays predicted daily temperature and weather icons  
- Uses a third-party weather API  
- Weather data updates dynamically per date  
- Frontend caching to reduce unnecessary API calls  

### User Experience
- Soft refresh button to manually re-fetch vote data  
- Responsive rendering for any number of dates  
- Clear visual feedback for voting and session state  

---

## Tech Stack

### Frontend
- Vanilla JavaScript  
- AJAX (Fetch API)  
- HTML & CSS  
- WebSockets (native browser API)  

### Backend
- Node.js  
- Express  
- RESTful API routes  
- WebSocket server (`ws`)  

### APIs & Utilities
- OpenWeatherMap API  
- dotenv for environment configuration  

---

## Architecture Overview

### Frontend
- Handles UI rendering and user interactions  
- Makes AJAX calls for authentication, votes, and configuration  
- Connects to backend via WebSockets for real-time updates  

### Backend
- Manages sessions, authentication, and voting logic  
- Normalizes data formats between database and frontend  
- Serves API keys and configuration securely  
- Broadcasts vote changes to connected clients via WebSockets  

---

## Environment Variables

This project uses environment variables for configuration.  
Create a `.env` file in the project root:

```env
OPENWEATHER_API_KEY="your_api_key_here"
SESSION_KEY="your_session_key_here"
LAT=your_lattitude_here
LON=your_longitude_here
