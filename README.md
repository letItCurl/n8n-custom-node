# n8n Custom Node - Random Number Generator

Custom n8n node that generates random numbers within a specified range.

## Prerequisites

- Node.js 18+
- pnpm 9.1+
- Docker (for building and testing)

## Setup

```bash
# Install pnpm if not installed
corepack enable && corepack prepare pnpm@9.1.4 --activate

# Install dependencies
pnpm install

# Build the node
pnpm build
```

## Local Development

```bash
pnpm start
```

This runs both TypeScript compiler (watch mode) and n8n container concurrently. When you edit code:
1. TypeScript auto-compiles to `dist/`
2. Docker detects changes and restarts n8n automatically

Access n8n at http://localhost:5678

## Test Production Image

```bash
pnpm docker:test
```

Builds the Dockerfile and runs it locally - same image that Kamal will deploy.

## Deploy with Kamal

### 1. Set environment variables
> Only if you uncomment the postgres setup

```bash
export KAMAL_REGISTRY_PASSWORD=your_dockerhub_token
export POSTGRES_USER=n8n
export POSTGRES_PASSWORD=your_secure_password
```

### 2. First-time setup

```bash
# Setup server and deploy accessories (database)
kamal setup
```

### 3. Deploy

```bash
# Build image, push to registry, and deploy
kamal deploy
```

### 4. Useful commands

```bash
# View logs
kamal logs

# Open shell in container
kamal shell

# Redeploy after changes
kamal deploy

# Deploy only the app (skip accessories)
kamal app boot
```

## Node Usage

In n8n, search for "Random Generator" and add it to your workflow.

### Operations

| Operation | Description |
|-----------|-------------|
| Random Integer | Generate a single random integer (min/max inclusive) |
| Random Float | Generate a decimal number with configurable precision |
| Multiple Random Numbers | Generate an array of random numbers |

### Parameters

- **Minimum**: Lower bound of the range
- **Maximum**: Upper bound of the range
- **Count**: Number of values to generate (multiple mode only)
- **Decimal Places**: Precision for float values
- **Unique Numbers**: Ensure no duplicates (multiple mode only)
- **Output Field Name**: JSON field name for the result (default: `randomNumber`)

## Project Structure

```
├── nodes/RandomGenerator/     # Custom node source
├── credentials/               # Credential definitions (if needed)
├── dist/                      # Compiled output (generated)
├── Dockerfile                 # Production image build
├── docker-compose.yml         # Local development
├── package.json
└── tsconfig.json
```

## Adding More Nodes

1. Create a new folder in `nodes/` with your node name
2. Add `YourNode.node.ts` following the RandomGenerator pattern
3. Update `package.json` to include the new node path in `n8n.nodes`
4. Rebuild: `pnpm build`