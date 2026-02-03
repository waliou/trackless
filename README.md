# Trackless

A LINE Bot that removes tracking parameters from URLs.

## Features

- Removes `utm_*` tracking parameters (utm_source, utm_medium, utm_campaign, etc.)
- Removes common tracking parameters: fbclid, gclid, msclkid, xmt
- Extensible filter system for custom tracking parameters
- Docker-ready deployment

## Requirements

- Node.js >= 24.0.0
- Docker (optional, for containerized deployment)

## Quick Start

### Local Development

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Copy the environment file and fill in your LINE credentials:

```bash
cp .env.example .env
```

Edit `.env` with your LINE channel credentials:

```
LINE_CHANNEL_SECRET=your_channel_secret
LINE_CHANNEL_ACCESS_TOKEN=your_channel_access_token
```

3. Run the development server:

```bash
npm run dev
```

The server will start on `http://localhost:8080`.

### Docker Deployment

1. Copy the environment file and fill in your LINE credentials:

```bash
cp .env.example .env
```

2. Build and run with Docker Compose:

```bash
docker-compose up -d
```

The server will be available at `http://localhost:8080`.

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/healthz` | GET | Health check endpoint |
| `/line/webhook` | POST | LINE webhook endpoint |

## Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `LINE_CHANNEL_SECRET` | Yes | - | LINE channel secret |
| `LINE_CHANNEL_ACCESS_TOKEN` | Yes | - | LINE channel access token |
| `PORT` | No | `8080` | Server port |
| `LOG_LEVEL` | No | `info` | Logging level (debug, info, warn, error) |
| `FILTER_FILE` | No | `./data/track_parameters.jsonl` | Path to filter rules file |

## Adding Custom Filters

Edit `data/track_parameters.jsonl` to add custom filter rules. Each line is a JSON object with a `name` field (the parameter name to remove):

```jsonl
{"name": "fbclid", "description": "Facebook click ID"}
{"name": "gclid", "description": "Google click ID"}
{"name": "custom_param", "description": "Your custom tracking parameter"}
```

## Testing

Run tests:

```bash
npm test
```

Run tests with coverage:

```bash
npm run test:coverage
```

## Project Structure

```
trackless/
├── src/
│   ├── index.ts              # Entry point
│   ├── config/               # Configuration management
│   ├── types/                # TypeScript type definitions
│   ├── utils/                # Utility functions (cleanUrl, signature)
│   ├── filters/              # Filter system
│   ├── adapters/             # External service adapters (LINE API)
│   ├── services/             # Business logic
│   └── server/               # HTTP server and middleware
├── tests/                    # Test files
├── data/                     # Filter rules
├── Dockerfile                # Production Docker image
└── docker-compose.yml        # Local deployment
```

## License

MIT
