<div align="center">

# 🎵 Tour Vision
### AI-Powered Concert Planning & Fan Analytics Platform

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)](https://www.tensorflow.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

*Revolutionizing the music industry with advanced ML-driven fan analytics, optimal concert planning, and sophisticated audience insights.*

[🚀 Live Demo](https://lovable.dev/projects/967bf177-f86d-4a30-a556-8ce939f4d4a4) • [📚 Documentation](#documentation) • [🛠️ Installation](#installation) • [🎯 Features](#features)

</div>

---

## 🌟 Overview

**Tour Vision** is a cutting-edge concert planning and fan analytics platform that leverages advanced machine learning, real-time data processing, and sophisticated optimization algorithms to maximize attendance, ROI, and fan engagement for music artists and event organizers.

### 🎯 Key Capabilities

- **🤖 AI-Powered Fan Analytics** - Advanced ML models for fan behavior prediction and sentiment analysis
- **🎪 Intelligent Concert Planning** - PuLP optimization for maximum attendance and ROI
- **🔍 Hybrid Search Engine** - Semantic search with FAISS-like vector operations
- **📊 Real-time Analytics Dashboard** - Live fan metrics and engagement tracking  
- **🗺️ Geographic Optimization** - Location-based concert planning with map integration
- **🔐 OAuth Integration** - Seamless connection to major music platforms
- **📱 Responsive Design** - Modern UI with shadcn/ui components

---

## 🚀 Features

### 🎵 Multi-Platform OAuth Integration

Connect and analyze data from all major music platforms:

```typescript
// Supported Platforms
const platforms = {
  spotify: {
    scopes: ['user-read-email', 'user-read-private', 'user-read-playback-state'],
    api: 'Spotify Web API'
  },
  soundcloud: {
    scopes: ['non-expiring'],
    features: ['followers', 'activities', 'track-comments']
  },
  youtube: {
    scopes: ['youtube.readonly', 'yt-analytics.readonly'],
    integration: 'YouTube Music & Analytics'
  },
  apple: {
    platform: 'Apple Music',
    status: 'Coming Soon'
  }
}
```

### 🧠 Advanced ML Analytics

Sophisticated machine learning pipeline with multiple algorithms:

- **Random Forest Classification** (F1 Score: 81.98%)
- **LSTM Trend Forecasting** for interest prediction
- **Neural Network Clustering** for fan segmentation
- **Sentiment Analysis** using Hugging Face Transformers
- **Vector Embeddings** with pgvector for similarity matching

```typescript
// ML Model Configuration
const mlConfig = {
  semanticModel: 'Xenova/all-MiniLM-L6-v2',
  device: 'webgpu',
  dtype: 'fp32',
  algorithms: ['RandomForest', 'LSTM', 'NeuralClustering']
}
```

### 🔍 Hybrid Search Engine

Next-generation search combining multiple methodologies:

```typescript
// Initialize Hybrid Search
const searchEngine = new HybridSearchEngine({
  enableSemantic: true,
  enableFaiss: true,
  enableFuzzy: true,
  adaptiveLearning: true,
  weights: {
    semantic: 0.4,
    keyword: 0.3,
    fuzzy: 0.2,
    neural: 0.1
  }
});

// Perform intelligent search
const results = await searchEngine.search(query, {
  limit: 10,
  threshold: 0.7,
  enableLearning: true
});
```

### 🎪 Concert Planning & Optimization

PuLP-powered optimization engine for maximum ROI:

```python
# Optimization Variables (conceptual)
attendance_forecast = pulp_optimize({
  'location_weights': fan_density_by_city,
  'timing_constraints': optimal_dates,
  'capacity_limits': venue_constraints,
  'budget_allocation': marketing_spend,
  'objective': 'maximize_attendance_and_roi'
})
```

### 📊 Real-time Database Architecture

Advanced PostgreSQL setup with time-series optimization:

```sql
-- Fan Analytics with Vector Embeddings
CREATE TABLE fans (
    id UUID PRIMARY KEY,
    artist_id UUID REFERENCES artists(id),
    interests_embedding vector(384),
    location GEOGRAPHY(POINT),
    metrics JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- HNSW Vector Index for Similarity Search
CREATE INDEX idx_fans_interests_embedding 
ON fans USING hnsw (interests_embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- Geographic Optimization
CREATE INDEX idx_fans_location 
ON fans USING GIST (location);
```

---

## 🛠️ Installation

### Prerequisites

- **Node.js** 18+ ([install with nvm](https://github.com/nvm-sh/nvm))
- **npm** or **bun** package manager
- **Supabase** account for backend services
- **Git** for version control

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/Tim-Spurlin/tour-vision.git
cd tour-vision

# 2. Install dependencies
npm install --legacy-peer-deps
# or with bun
bun install

# 3. Environment Setup
cp .env.example .env.local
# Configure your environment variables (see below)

# 4. Start development server
npm run dev
# or with bun
bun dev

# 5. Open browser
open http://localhost:5173
```

### Environment Configuration

Create a `.env.local` file with the following variables:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# OAuth Credentials
VITE_SPOTIFY_CLIENT_ID=your_spotify_client_id
VITE_SOUNDCLOUD_CLIENT_ID=your_soundcloud_client_id
VITE_GOOGLE_CLIENT_ID=your_google_client_id

# API Keys
VITE_MAPS_API_KEY=your_google_maps_api_key
VITE_ML_MODEL_ENDPOINT=your_ml_model_endpoint

# Feature Flags
VITE_ENABLE_ML_ANALYTICS=true
VITE_ENABLE_HYBRID_SEARCH=true
VITE_ENABLE_REAL_TIME=true
```

---

## 🏗️ Architecture

### Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React 18 + TypeScript | Modern reactive UI |
| **Styling** | Tailwind CSS + shadcn/ui | Professional component library |
| **State Management** | TanStack Query | Server state & caching |
| **Build Tool** | Vite | Fast development & optimization |
| **Backend** | Supabase | Authentication, database, real-time |
| **Database** | PostgreSQL + pgvector | Vector embeddings & analytics |
| **ML/AI** | TensorFlow.js + Transformers | Client-side ML processing |
| **Search** | Custom Hybrid Engine | Semantic + keyword + fuzzy search |
| **Maps** | Leaflet + React Leaflet | Geographic visualization |
| **Optimization** | PuLP (Python) | Linear programming optimization |

### Database Schema

```mermaid
erDiagram
    ARTISTS ||--o{ FANS : manages
    ARTISTS ||--o{ ITINERARIES : creates
    FANS ||--o{ ACTIVITIES : generates
    FANS ||--o{ PROFILES : has
    
    ARTISTS {
        uuid id PK
        string email
        string name
        jsonb platforms
        string subscription_tier
        timestamptz created_at
    }
    
    FANS {
        uuid id PK
        uuid artist_id FK
        string urn
        vector interests_embedding
        geography location
        jsonb metrics
        timestamptz last_activity
    }
    
    ACTIVITIES {
        uuid id PK
        uuid fan_id FK
        string activity_type
        jsonb metadata
        timestamptz occurred_at
    }
```

---

## 🎯 Usage Examples

### 1. OAuth Authentication

```typescript
// Connect to music platforms
import { OAuthLogin } from '@/components/auth/OAuthLogin';

const connectPlatform = async (providerId: string) => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: providerId,
    options: {
      scopes: 'user-read-email user-read-private',
      redirectTo: `${window.location.origin}/dashboard`
    }
  });
};
```

### 2. Fan Analytics Dashboard

```typescript
// ML-powered fan insights
import { MLAnalytics } from '@/components/ml/MLAnalytics';

const FanAnalytics = () => {
  const [mlMetrics, setMLMetrics] = useState({
    attendanceProb: 0.847,
    interestScore: 0.923,
    obsessionProb: 0.756,
    genrePreferences: ['Electronic', 'House', 'Techno']
  });

  return (
    <MLAnalytics 
      metrics={mlMetrics}
      onAnalysisComplete={(results) => {
        // Handle ML analysis results
        updateConcertRecommendations(results);
      }}
    />
  );
};
```

### 3. Hybrid Search Implementation

```typescript
// Advanced fan search
import { HybridSearchEngine } from '@/lib/hybrid-search';

const searchFans = async (query: string) => {
  const engine = new HybridSearchEngine({
    enableSemantic: true,
    enableFaiss: true,
    adaptiveLearning: true
  });

  await engine.initialize();
  
  const results = await engine.search(query, {
    limit: 20,
    threshold: 0.75,
    enableLearning: true
  });

  return results.map(result => ({
    fan: result.item,
    relevanceScore: result.score,
    matchType: result.matchType
  }));
};
```

### 4. Concert Planning Optimization

```typescript
// PuLP-powered concert optimization
const optimizeConcertPlan = async (fanData: Fan[], constraints: PlanningConstraints) => {
  const optimizer = new ConcertOptimizer({
    objective: 'maximize_attendance_and_roi',
    constraints: {
      budget: constraints.maxBudget,
      venues: constraints.availableVenues,
      dates: constraints.preferredDates
    }
  });

  const optimalPlan = await optimizer.solve({
    fanLocations: fanData.map(fan => fan.location),
    fanInterests: fanData.map(fan => fan.interests_embedding),
    marketingChannels: getAvailableChannels()
  });

  return {
    recommendedVenue: optimalPlan.venue,
    optimalDate: optimalPlan.date,
    expectedAttendance: optimalPlan.attendance,
    roiForecast: optimalPlan.roi,
    marketingStrategy: optimalPlan.marketing
  };
};
```

---

## 📊 Dashboard Features

### Analytics Overview
- **Total Fans**: Real-time fan count across platforms
- **Engagement Rate**: ML-calculated engagement metrics
- **Geographic Distribution**: Interactive fan location mapping
- **Trend Analysis**: Time-series fan activity patterns

### ML Insights
- **Attendance Prediction**: Random Forest classification (81.98% F1)
- **Interest Forecasting**: LSTM-based trend analysis
- **Fan Segmentation**: Neural network clustering
- **Optimal Timing**: PuLP optimization results

### Search & Discovery
- **Semantic Search**: Natural language fan queries
- **Fuzzy Matching**: Typo-tolerant search capabilities
- **Vector Similarity**: Embedding-based recommendations
- **Adaptive Learning**: Self-improving search relevance

---

## 🔧 Development

### Project Structure

```
tour-vision/
├── src/
│   ├── components/          # React components
│   │   ├── auth/           # OAuth & authentication
│   │   ├── ml/             # ML analytics components
│   │   ├── search/         # Hybrid search UI
│   │   └── ui/             # shadcn/ui components
│   ├── lib/                # Core libraries
│   │   ├── hybrid-search.ts # Search engine
│   │   ├── ml-pipeline.ts  # ML processing
│   │   └── optimization.ts # Concert planning
│   ├── pages/              # Route components
│   ├── hooks/              # Custom React hooks
│   └── types/              # TypeScript definitions
├── supabase/
│   ├── migrations/         # Database migrations
│   └── config.toml         # Supabase configuration
└── public/                 # Static assets
```

### Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Production build
npm run build:dev    # Development build
npm run preview      # Preview production build

# Code Quality
npm run lint         # ESLint checking
npm run type-check   # TypeScript validation

# Database
supabase start       # Start local Supabase
supabase db push     # Apply migrations
supabase gen types   # Generate TypeScript types
```

### Contributing Guidelines

1. **Fork & Clone**: Fork the repository and clone locally
2. **Branch**: Create feature branches (`git checkout -b feature/amazing-feature`)
3. **Code Style**: Follow existing patterns and use TypeScript
4. **Testing**: Add tests for new functionality
5. **Commit**: Use conventional commits (`feat:`, `fix:`, `docs:`)
6. **Pull Request**: Submit PR with detailed description

---

## 🔐 Security & Privacy

### Data Protection
- **OAuth 2.0**: Secure platform authentication
- **Encrypted Storage**: All sensitive data encrypted at rest
- **GDPR Compliant**: Privacy-first data handling
- **Rate Limiting**: API abuse protection
- **Audit Logging**: Comprehensive activity tracking

### Privacy Controls
- **Data Minimization**: Only collect necessary data
- **User Consent**: Explicit permission for data usage
- **Data Portability**: Export capabilities
- **Right to Deletion**: Complete data removal options

---

## 🚀 Deployment

### Production Deployment

```bash
# Build for production
npm run build

# Deploy to Vercel
npx vercel deploy

# Deploy to Netlify
npm run build && npx netlify deploy --prod --dir=dist

# Deploy with Docker
docker build -t tour-vision .
docker run -p 3000:3000 tour-vision
```

### Environment Setup

```bash
# Production environment variables
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_production_anon_key
VITE_SPOTIFY_CLIENT_ID=your_production_spotify_id
VITE_ENVIRONMENT=production
VITE_ENABLE_ANALYTICS=true
```

### Database Migration

```bash
# Apply production migrations
supabase db push --linked
supabase db reset --linked  # Full reset if needed

# Backup production data
supabase db dump --linked > backup.sql
```

---

## 📚 API Documentation

### Authentication Endpoints

```typescript
// Supabase Auth Integration
POST /auth/v1/token         # OAuth token exchange
POST /auth/v1/refresh       # Refresh access token
DELETE /auth/v1/logout      # Logout user
GET /auth/v1/user          # Get current user
```

### Fan Analytics API

```typescript
// Fan Data Endpoints
GET /api/fans              # List all fans
GET /api/fans/:id          # Get specific fan
POST /api/fans/search      # Hybrid search fans
GET /api/fans/analytics    # ML analytics data
POST /api/fans/predict     # Attendance prediction
```

### Concert Planning API

```typescript
// Planning Endpoints
POST /api/concerts/optimize    # Run optimization
GET /api/concerts/forecast     # Attendance forecast
POST /api/concerts/simulate    # Scenario simulation
GET /api/venues/recommend      # Venue recommendations
```

---

## 🔄 Real-time Features

### Supabase Realtime

```typescript
// Real-time subscriptions
const subscription = supabase
  .channel('fan-updates')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'fans'
  }, (payload) => {
    handleFanUpdate(payload);
  })
  .subscribe();
```

### Live Analytics

- **Fan Activity**: Real-time engagement tracking
- **Platform Metrics**: Live OAuth data sync
- **Geographic Updates**: Location-based fan movements
- **ML Predictions**: Continuous model updates

---

## 🤝 Support & Community

### Getting Help

- **📧 Email**: support@tour-vision.app
- **💬 Discord**: [Tour Vision Community](https://discord.gg/tour-vision)
- **📖 Docs**: [Full Documentation](https://docs.tour-vision.app)
- **🐛 Issues**: [GitHub Issues](https://github.com/Tim-Spurlin/tour-vision/issues)

### Roadmap

- [ ] **Multi-language Support** - Internationalization
- [ ] **Mobile App** - React Native implementation  
- [ ] **Advanced ML Models** - Custom transformer models
- [ ] **Real-time Collaboration** - Multi-user concert planning
- [ ] **Third-party Integrations** - Ticketing platforms
- [ ] **White-label Solution** - Enterprise customization

---

## 📜 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Supabase Team** - For the incredible backend platform
- **Hugging Face** - For transformer models and ML tools
- **shadcn/ui** - For the beautiful component library
- **React Team** - For the amazing framework
- **TensorFlow.js** - For client-side ML capabilities

---

<div align="center">

**Made with ❤️ by [Tim Spurlin](https://github.com/Tim-Spurlin)**

*Revolutionizing the music industry, one concert at a time.*

[![Star this repo](https://img.shields.io/github/stars/Tim-Spurlin/tour-vision?style=social)](https://github.com/Tim-Spurlin/tour-vision)
[![Follow @TimSpurlin](https://img.shields.io/twitter/follow/TimSpurlin?style=social)](https://twitter.com/TimSpurlin)

</div>
