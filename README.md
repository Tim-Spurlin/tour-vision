# Tour Vision - AI-Powered Concert Planning Platform

**Tour Vision** is an advanced AI-powered concert planning and tour management platform designed for artists, managers, and music industry professionals. It combines machine learning analytics, real-time fan insights, and intelligent optimization to revolutionize how concerts and tours are planned and executed.

## 🎯 Key Features

### 🤖 ML Analytics & Insights
- **Advanced Fan Profiling**: ML-driven analysis of fan behavior and engagement patterns
- **Predictive Modeling**: AI algorithms predict fan attendance likelihood and concert success
- **Interest Scoring**: Sophisticated interest analysis using embeddings and neural networks
- **Bayesian Confidence Metrics**: Statistical confidence intervals for all predictions

### 🔍 Hybrid Search System
- **Multi-Platform Fan Search**: Search across SoundCloud, Spotify, YouTube, and Apple Music
- **Semantic Search**: AI-powered search using vector embeddings
- **Real-time Filtering**: Advanced filtering by location, engagement, and interest scores

### 🔐 OAuth Integration
- **SoundCloud**: Access followers, track activities, and comments
- **Spotify for Artists**: Listener data and fan insights
- **YouTube Music**: Analytics for views, plays, and channel metrics
- **Apple Music**: MusicKit integration for catalog data

### 📊 Concert Planning & Optimization
- **Venue Selection**: AI-powered venue recommendations based on fan locations
- **Tour Route Optimization**: Intelligent routing using geographic fan distribution
- **Revenue Forecasting**: ML-driven revenue and attendance predictions
- **Marketing Campaign Optimization**: AI-optimized ad targeting and budget allocation

### 🎨 Marketing Intelligence
- **Automated Campaign Creation**: AI-generated marketing campaigns
- **Demographic Targeting**: Advanced audience segmentation
- **Creative Optimization**: ML-driven creative performance analysis
- **ROI Tracking**: Real-time campaign performance monitoring

## 🛠 Technology Stack

### Frontend
- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe JavaScript development
- **Vite** - Lightning-fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality, accessible React components

### Backend & Database
- **Supabase** - Backend-as-a-Service with PostgreSQL
- **PostgREST** - Auto-generated REST API
- **TimescaleDB** - Time-series data optimization
- **Row Level Security** - Built-in authentication and authorization

### Machine Learning & Analytics
- **TensorFlow.js** - Client-side ML inference
- **Hugging Face Transformers** - NLP and embedding models
- **Vector Embeddings** - Semantic similarity and search
- **Cytoscape.js** - Graph visualization for fan networks

### Data Visualization
- **Recharts** - React charting library
- **Leaflet** - Interactive maps for geographic analysis
- **D3.js** - Advanced data visualizations

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating))
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Tim-Spurlin/tour-vision.git
   cd tour-vision
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials and OAuth keys
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   ```
   http://localhost:8080
   ```

### Database Setup

1. **Initialize Supabase**
   ```bash
   npx supabase start
   ```

2. **Run migrations**
   ```bash
   npx supabase db reset
   ```

## 📱 Usage

### For Artists
1. **Connect Your Platforms**: Use OAuth to securely connect your music platforms
2. **Analyze Your Fans**: View detailed analytics and ML-powered insights
3. **Plan Your Tour**: Get AI recommendations for venues and routing
4. **Optimize Marketing**: Create and optimize targeted marketing campaigns

### For Managers
1. **Multi-Artist Dashboard**: Manage multiple artists from one interface
2. **Revenue Forecasting**: Get accurate predictions for tour profitability
3. **Resource Allocation**: Optimize budget distribution across campaigns
4. **Performance Tracking**: Monitor real-time campaign and tour metrics

## 🔧 Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build in development mode
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

### Project Structure
```
src/
├── components/          # React components
│   ├── auth/           # Authentication components
│   ├── ml/             # ML analytics components
│   ├── search/         # Search interface components
│   └── ui/             # Reusable UI components
├── hooks/              # Custom React hooks
├── integrations/       # Third-party integrations
├── pages/              # Application pages
└── types/              # TypeScript type definitions
```

## 🚀 Deployment

### Lovable Platform (Recommended)
1. Visit the [Lovable Project](https://lovable.dev/projects/967bf177-f86d-4a30-a556-8ce939f4d4a4)
2. Click Share → Publish
3. Your application will be deployed instantly

### Custom Domain
To connect a custom domain:
1. Navigate to Project > Settings > Domains
2. Click "Connect Domain"
3. Follow the DNS configuration instructions

For more details: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📧 Email: support@tour-vision.com
- 🐛 Issues: [GitHub Issues](https://github.com/Tim-Spurlin/tour-vision/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/Tim-Spurlin/tour-vision/discussions)

## 🙏 Acknowledgments

- Built with [Lovable](https://lovable.dev) - AI-powered development platform
- Powered by [Supabase](https://supabase.com) - The open source Firebase alternative
- UI components by [shadcn/ui](https://ui.shadcn.com) - Beautifully designed components

---

**🎵 Revolutionize your concert planning with AI-powered insights and data-driven decisions.**
