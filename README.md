# AI Health Assistant

An AI-powered personal health assistant for telemedicine that analyzes user-reported symptoms using natural language processing and provides personalized health advice.

## Features

- **Symptom Analysis**: NLP-powered analysis of user symptoms
- **Personalized Advice**: Tailored health recommendations based on symptoms
- **User Authentication**: Secure user registration and login
- **Medical History**: Track and analyze symptom history
- **EHR Integration**: Placeholder for electronic health record synchronization
- **Continuous Learning**: Feedback mechanism for AI improvement
- **Multichannel Access**: Web interface with potential for mobile/voice

## Tech Stack

- **Backend**: Node.js, Express, PostgreSQL
- **Frontend**: React
- **AI/NLP**: Custom NLP module using Natural library
- **Database**: PostgreSQL
- **Authentication**: JWT
- **Deployment**: Docker

## Setup Instructions

### Prerequisites
- Node.js 16+
- PostgreSQL 13+
- Docker (optional)

### Local Development

1. **Clone and Install Dependencies**
   ```bash
   git clone <repository-url>
   cd ai-health-assistant
   npm install
   cd client && npm install && cd ..
   ```

2. **Database Setup**
   ```bash
   # Create PostgreSQL database
   createdb ai_health_assistant

   # Run schema
   psql -d ai_health_assistant -f database/schema.sql
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Start the Application**
   ```bash
   # Backend
   npm run dev

   # Frontend (in another terminal)
   cd client && npm start
   ```

### Docker Deployment

```bash
docker-compose up --build
```

## API Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/symptoms` - Report symptoms and get analysis
- `GET /api/symptoms` - Get symptom history
- `POST /api/feedback` - Submit feedback for continuous learning
- `POST /api/ehr/sync` - Sync EHR data

## Testing

```bash
npm test
```

## Security & Compliance

- HIPAA-compliant data handling
- JWT authentication
- Input validation and sanitization
- Secure password hashing

## Future Enhancements

- Advanced NLP models (BERT, GPT)
- Real EHR integration
- Mobile app development
- Voice interface
- Multi-language support
- Advanced analytics dashboard

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License."# ai-health-assistant" 
