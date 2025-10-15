#!/bin/bash

# Quick Start Script for NerdHive Backend
# Works with modern Docker (docker compose) and standalone docker-compose

echo "🚀 NerdHive Backend - Docker Quick Start"
echo "========================================"
echo ""

# Check Docker version
DOCKER_VERSION=$(docker --version)
echo "✅ Docker: $DOCKER_VERSION"

# Determine which docker compose command to use
if command -v docker-compose &> /dev/null; then
    COMPOSE_CMD="docker-compose"
    echo "✅ Using: docker-compose (standalone)"
elif docker compose version &> /dev/null 2>&1; then
    COMPOSE_CMD="docker compose"
    echo "✅ Using: docker compose (integrated)"
else
    echo "❌ Error: Neither 'docker compose' nor 'docker-compose' is available"
    exit 1
fi

echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please update .env file with your configuration!"
    echo ""
fi

# Ask user what to do
echo "What would you like to do?"
echo "1) Start all services (app + MongoDB + Redis)"
echo "2) Start with management tools (+ MongoDB Express + Redis Commander)"
echo "3) Stop all services"
echo "4) View logs"
echo "5) Rebuild and restart"
echo ""
read -p "Enter choice [1-5]: " choice

case $choice in
    1)
        echo ""
        echo "🐳 Starting all services..."
        $COMPOSE_CMD up -d
        echo ""
        echo "⏳ Waiting for services to be ready..."
        sleep 5
        echo ""
        echo "✅ Services started!"
        echo ""
        echo "📊 Container status:"
        $COMPOSE_CMD ps
        echo ""
        echo "🌐 Access points:"
        echo "   - API: http://localhost:3000/api/v1"
        echo "   - Health: http://localhost:3000/api/v1/health"
        echo ""
        echo "📝 View logs with: $COMPOSE_CMD logs -f app"
        ;;
    2)
        echo ""
        echo "🐳 Starting all services with management tools..."
        $COMPOSE_CMD --profile tools up -d
        echo ""
        echo "⏳ Waiting for services to be ready..."
        sleep 5
        echo ""
        echo "✅ Services started!"
        echo ""
        echo "📊 Container status:"
        $COMPOSE_CMD ps
        echo ""
        echo "🌐 Access points:"
        echo "   - API: http://localhost:3000/api/v1"
        echo "   - Health: http://localhost:3000/api/v1/health"
        echo "   - MongoDB Express: http://localhost:8081 (admin/admin123)"
        echo "   - Redis Commander: http://localhost:8082"
        echo ""
        echo "📝 View logs with: $COMPOSE_CMD logs -f app"
        ;;
    3)
        echo ""
        echo "🛑 Stopping all services..."
        $COMPOSE_CMD down
        echo ""
        echo "✅ All services stopped!"
        ;;
    4)
        echo ""
        echo "📝 Showing logs (Ctrl+C to exit)..."
        echo ""
        $COMPOSE_CMD logs -f app
        ;;
    5)
        echo ""
        echo "🔨 Rebuilding and restarting..."
        $COMPOSE_CMD down
        $COMPOSE_CMD up -d --build
        echo ""
        echo "⏳ Waiting for services to be ready..."
        sleep 5
        echo ""
        echo "✅ Services rebuilt and restarted!"
        echo ""
        echo "📊 Container status:"
        $COMPOSE_CMD ps
        ;;
    *)
        echo ""
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

echo ""
