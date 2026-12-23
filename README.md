# DARTDemo

DARTDemo is a React and Vite weather dashboard that displays weather data returned by an ASP.NET Core API.

## Features

- Loads weather records from `https://localhost:7009/api/Weather`
- Displays date, minimum temperature, maximum temperature, and precipitation
- Sorts weather records by clicking a column header
- Shows the complete raw API response for a selected row
- Handles loading, error, retry, and empty-data states

## Requirements

- Node.js and npm
- A running weather API at `https://localhost:7009/api/Weather`

## Run locally

```powershell
cd weather-ui
npm install
npm run dev
```

Vite will print the local development URL in the terminal, usually `http://localhost:5173`.

## Build

```powershell
cd weather-ui
npm run build
```

The production build is written to `weather-ui/dist`.

## API configuration

The API endpoint is configured in `weather-ui/src/App.jsx`:

```javascript
const API_URL = 'https://localhost:7009/api/Weather';
```

Update this value if the API uses a different host or port. The API must allow cross-origin requests from the Vite development URL.

## Project structure

```text
weather-ui/
  index.html
  package.json
  vite.config.js
  src/
	App.jsx
	main.jsx
```

## Technologies

- React 18
- Vite 5
- JavaScript
- CSS-in-JSX
