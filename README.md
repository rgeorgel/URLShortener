# URL Shortener with Analytics

A privacy-focused URL shortener micro-SaaS with click tracking and analytics. Built with .NET 8 and vanilla JavaScript.

## Features

- **Anonymous URL Shortening**: Create short URLs without an account
- **User Accounts**: Register to track all your URLs and view analytics
- **Click Analytics**: Track clicks, referrers, and user agents
- **Privacy-Focused**: No personal data collection from visitors
- **Modern UI**: Clean, responsive interface built with vanilla HTML/CSS/JS
- **Easy Deployment**: Docker Compose setup for quick deployment

## Tech Stack

### Backend
- .NET 8 Web API
- Entity Framework Core
- SQLite Database
- JWT Authentication
- BCrypt for password hashing

### Frontend
- HTML5
- CSS3 (Vanilla, no frameworks)
- JavaScript (Vanilla, no frameworks)

### Deployment
- Docker
- Docker Compose

## Quick Start

### Prerequisites
- Docker and Docker Compose installed

### Running the Application

1. Clone the repository:
```bash
git clone <repository-url>
cd URLShortener
```

2. Start the application with Docker Compose:
```bash
docker-compose up -d
```

3. Access the application:
```
http://localhost:8091
```

The application will be running on port 8091 as specified in the docker-compose.yml file.

### Stopping the Application

```bash
docker-compose down
```

## Project Structure

```
URLShortener/
├── backend/
│   ├── Controllers/        # API Controllers
│   ├── Models/            # Database models
│   ├── Services/          # Business logic
│   ├── Data/              # Database context
│   ├── DTOs/              # Data transfer objects
│   ├── Program.cs         # Application entry point
│   └── UrlShortener.csproj
├── frontend/
│   ├── css/
│   │   └── style.css      # Styling
│   ├── js/
│   │   └── app.js         # Application logic
│   └── index.html         # Main page
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login

### URLs
- `POST /api/url` - Create a short URL (authenticated or anonymous)
- `GET /api/url/my-urls` - Get all URLs for authenticated user
- `GET /api/url/{shortCode}/analytics` - Get analytics for a URL

### Redirect
- `GET /{shortCode}` - Redirect to original URL and track click

## Usage

### Anonymous URL Shortening
1. Visit the homepage
2. Enter a long URL
3. Click "Shorten"
4. Copy and share your short URL

### With Account
1. Register for an account
2. Login
3. Create short URLs (they'll be associated with your account)
4. Click "My URLs" to see all your links
5. View detailed analytics for each URL

## Analytics Data

For each short URL, the system tracks:
- Total clicks
- Click timestamps
- Referrer URLs
- User agents

**Privacy Note**: No personally identifiable information is collected from visitors.

## Development

### Local Development Without Docker

1. Install .NET 8 SDK

2. Navigate to the backend directory:
```bash
cd backend
```

3. Restore dependencies:
```bash
dotnet restore
```

4. Run the application:
```bash
dotnet run
```

5. The API will be available at `http://localhost:5000` (or the port specified in launchSettings.json)

6. Place the frontend files in `backend/wwwroot/` for serving

### Database

The application uses SQLite for simplicity. The database file (`urlshortener.db`) is created automatically on first run.

Database schema includes:
- **Users**: User accounts with hashed passwords
- **Urls**: Short URLs with optional user association
- **UrlClicks**: Click tracking data

## Security Features

- Passwords hashed with BCrypt
- JWT token-based authentication
- CORS configured for security
- Input validation on all endpoints
- SQL injection prevention via EF Core parameterized queries

## Configuration

Configuration can be modified in `backend/appsettings.json`:
- Database connection string
- JWT settings (key, issuer, audience)
- Logging levels

For Docker deployments, environment variables can be set in `docker-compose.yml`.

## License

MIT License

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
