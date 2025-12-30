# Build stage - compile the custom node
FROM node:20-alpine AS builder

WORKDIR /build

# Install pnpm
RUN corepack enable && corepack prepare pnpm@9.1.4 --activate

# Copy package files
COPY package.json pnpm-lock.yaml* ./

# Install dependencies
RUN pnpm install --frozen-lockfile || pnpm install

# Copy source files
COPY tsconfig.json gulpfile.js ./
COPY nodes/ ./nodes/
COPY credentials/ ./credentials/

# Build the node
RUN pnpm build

# Production stage - n8n with custom node
FROM docker.n8n.io/n8nio/n8n:latest

USER root

# Create custom nodes directory
RUN mkdir -p /home/node/.n8n/custom

# Copy built node from builder stage
COPY --from=builder /build/dist /home/node/.n8n/custom/n8n-nodes-custom/dist
COPY --from=builder /build/package.json /home/node/.n8n/custom/n8n-nodes-custom/

# Install the custom node dependencies
WORKDIR /home/node/.n8n/custom/n8n-nodes-custom
RUN npm install --omit=dev --ignore-scripts 2>/dev/null || true

# Fix permissions
RUN chown -R node:node /home/node/.n8n

WORKDIR /home/node

USER node

# Set custom nodes path
ENV N8N_CUSTOM_EXTENSIONS="/home/node/.n8n/custom"

# Expose n8n port
EXPOSE 5678
