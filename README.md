# SecForge Application Template

This template provides a ready-to-deploy FastAPI application for AWS App Runner via SecForge.

## Quick Start

Your application is automatically deployed when you push to `main`. No additional configuration needed!

### Local Development

```bash
# Install dependencies
pip install -r app/requirements.txt

# Run locally
cd app && uvicorn main:app --reload --port 8080
```

Visit http://localhost:8080/docs for API documentation.

## Project Structure

```
├── app/
│   ├── main.py           # FastAPI application
│   ├── requirements.txt  # Python dependencies
│   └── database.py       # Database config (optional)
├── .github/
│   └── workflows/
│       └── deploy.yml    # CI/CD workflow
├── apprunner.yaml        # App Runner configuration
├── secforge.yaml         # SecForge access control
└── README.md
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ENVIRONMENT` | Environment name | `production` |
| `DATABASE_URL` | Database connection string | - |
| `APP_NAME` | Application name | `SecForge App` |

### Access Control (`secforge.yaml`)

Edit `secforge.yaml` to manage who can access your application:

```yaml
access:
  okta_groups:
    - "Your-Team-Name"
```

## Adding Database Support

1. Uncomment database dependencies in `app/requirements.txt`
2. Uncomment database imports in `app/main.py`
3. Set `DATABASE_URL` in your environment or request RDS via SecForge

## Deployment

- **Auto-deploy**: Push to `main` branch triggers automatic deployment
- **Manual deploy**: Go to Actions tab and run "Deploy" workflow

## Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /` | Welcome message |
| `GET /health` | Health check (used by App Runner) |
| `GET /docs` | Swagger API documentation |

## Support

For issues or questions, contact the Security team or open an issue in this repository.
