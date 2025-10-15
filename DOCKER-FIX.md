# Docker Compose Fix for Modern Docker

## Issue
You have Docker v26.0.0 which uses the integrated `docker compose` command instead of the standalone `docker-compose`.

## Solutions

### Option 1: Use `docker compose` (Recommended)

Simply replace `docker-compose` with `docker compose` (space instead of hyphen):

```bash
# Instead of: docker-compose up -d
docker compose up -d

# Instead of: docker-compose down
docker compose down

# Instead of: docker-compose logs -f
docker compose logs -f
```

### Option 2: Create an Alias

Add this to your `~/.bashrc` or `~/.zshrc`:

```bash
alias docker-compose='docker compose'
```

Then reload your shell:
```bash
source ~/.bashrc  # or source ~/.zshrc
```

### Option 3: Install Standalone docker-compose (Not Recommended)

```bash
sudo apt-get update
sudo apt-get install docker-compose-plugin
```

## Quick Start Commands (Updated)

### Start All Services
```bash
docker compose up -d
```

### View Logs
```bash
docker compose logs -f app
```

### Stop Services
```bash
docker compose down
```

### Rebuild
```bash
docker compose up -d --build
```

### Start with Management Tools
```bash
docker compose --profile tools up -d
```

### Check Status
```bash
docker compose ps
```

## Complete Startup Workflow

```bash
# Navigate to project
cd /home/admina/Desktop/MyProjects/nerdhive/nerdhive-nestjs

# Start all services
docker compose up -d

# Wait a few seconds for MongoDB to initialize
sleep 5

# Check if containers are running
docker compose ps

# View application logs
docker compose logs -f app

# In another terminal, test the health endpoint
curl http://localhost:3000/api/v1/health
```

## Access Services

Once running:
- **API**: http://localhost:3000/api/v1
- **Health**: http://localhost:3000/api/v1/health
- **MongoDB Express**: http://localhost:8081 (username: admin, password: admin123)
- **Redis Commander**: http://localhost:8082

## Troubleshooting

### Check if Docker daemon is running
```bash
sudo systemctl status docker
```

### Start Docker daemon if not running
```bash
sudo systemctl start docker
```

### Check Docker version
```bash
docker --version
docker compose version
```

### View all containers
```bash
docker ps -a
```

### Remove all containers and start fresh
```bash
docker compose down -v
docker compose up -d
```

## Common Docker Compose Commands

| Old Command | New Command |
|-------------|-------------|
| `docker-compose up -d` | `docker compose up -d` |
| `docker-compose down` | `docker compose down` |
| `docker-compose ps` | `docker compose ps` |
| `docker-compose logs` | `docker compose logs` |
| `docker-compose exec app sh` | `docker compose exec app sh` |
| `docker-compose build` | `docker compose build` |
| `docker-compose restart` | `docker compose restart` |

---

**Recommendation**: Use `docker compose` (with space) as it's the modern standard and already integrated in your Docker installation.
