# 🔮 Flavor Prophet - Full-Stack AI Recipe Generation Platform

A comprehensive full-stack web platform that combines advanced culinary AI with robust backend infrastructure to generate unique fusion recipes from your available ingredients. Features user authentication, recipe management, analytics tracking, and seamless frontend-backend integration.

## ✨ Features

### 🏗️ Full-Stack Architecture
- **Node.js/Express Backend**: RESTful API with comprehensive route structure
- **MongoDB Database**: Scalable document storage for users, recipes, and analytics
- **JWT Authentication**: Secure user registration, login, and session management
- **Real-time Analytics**: Track user interactions and recipe performance
- **Rate Limiting & Security**: Production-ready security middleware

### 🧬 Core Recipe Generation
- **Intelligent Ingredient Analysis**: Analyzes flavor profiles, cuisines, and seasonal compatibility
- **Fusion Cuisine Engine**: Combines culinary traditions from 6+ global cuisines
- **Smart Recipe Templates**: Adaptable cooking frameworks for different complexity levels
- **Animated Mutation Process**: Visual journey through recipe creation

### 🤖 AI Enhancement
- **AI-Powered Recipe Generation**: Server-side AI recipe creation with fallback to local generation
- **Creative Recipe Naming**: Poetic, unique names that capture fusion essence
- **Pro Chef Tips**: Advanced cooking techniques and flavor development insights
- **Smart Substitutions**: AI-powered ingredient alternatives and dietary adaptations
- **Artistic Plating**: Professional presentation and plating suggestions

### 🌍 Global Fusion Capabilities
- **Asian Fusion**: Umami-rich, balanced flavors with textural contrast
- **Mediterranean**: Herb-forward, olive oil-based, fresh ingredients
- **Latin American**: Bold, spice-forward, citrus-bright profiles
- **Indian**: Complex spice blends with warming aromatics
- **Middle Eastern**: Warm spices, nuts, and bright acidic elements
- **African**: Earthy, peanut-rich, one-pot cooking styles

### 🥘 Comprehensive Database
- **230+ Ingredients**: From common to exotic, with detailed flavor profiles
- **Smart Autocomplete**: Intelligent search with emoji indicators
- **Seasonal Awareness**: Recommends ingredients based on current season
- **Dietary Filters**: Vegetarian, vegan, gluten-free, and other restrictions

## 🚀 Quick Start

### Prerequisites
- Node.js (16.x or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Installation & Setup
1. **Clone the Repository**:
   ```bash
   git clone <repository-url>
   cd flavor-prophet
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Environment Setup**:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration values
   ```

4. **Database Setup**:
   ```bash
   npm run db:setup
   npm run db:seed
   ```

5. **Start Development Server**:
   ```bash
   npm run dev
   ```

6. **Access the Application**:
   - Frontend: http://localhost:5000
   - API: http://localhost:5000/api
   - Health Check: http://localhost:5000/health

### Using the Application
1. **Register/Login**: Create an account or log in for full features
2. **Add Ingredients**: Type to search and add ingredients from our extensive database
3. **Set Preferences**: Choose cuisine styles, dietary restrictions, and complexity level
4. **Generate Recipe**: Click "✨ Mutate Recipe" and watch the magic happen!
5. **Save & Share**: Save favorite recipes and track analytics

## 🎯 How It Works

### Recipe Generation Process
1. **Ingredient Analysis**: Analyzes flavor profiles, categories, and cuisines
2. **Fusion Concept**: Selects complementary culinary traditions
3. **Technique Selection**: Chooses cooking methods based on ingredients and complexity
4. **Recipe Building**: Generates complete recipe with organized ingredients and instructions
5. **AI Enhancement** (Optional): Enhances with creative naming and professional techniques

### AI Enhancement Flow
```
Rule-Based Recipe Generation
         ↓
🤖 Google Gemini AI Enhancement
         ↓
Creative Names + Pro Tips + Artistic Plating
```

## 🤖 AI Features Setup

### Enabling AI Enhancement
1. Click **"⚙️ Enable AI"** button in the controls section
2. Visit [Google AI Studio](https://makersuite.google.com/app/apikey) to get a free API key
3. Sign in with your Google account and create an API key
4. Paste the key and click **"🚀 Enable AI"**
5. Enjoy AI-enhanced recipe generation!

### What AI Adds
- 🎨 **Creative Recipe Names**: Unique, poetic names for fusion dishes
- 📝 **Enhanced Descriptions**: Beautiful, engaging recipe narratives
- 👨‍🍳 **Pro Chef Tips**: Advanced techniques and flavor development
- 🔄 **Smart Substitutions**: AI-powered ingredient alternatives
- 🍽️ **Artistic Plating**: Professional presentation ideas
- 🌱 **Dietary Adaptations**: Intelligent recipe modifications

## 📊 Recipe Features

### Complete Recipe Output
- **Creative Names**: Fusion-inspired titles that capture the dish essence
- **Ingredient Organization**: Categorized by protein, vegetables, aromatics, etc.
- **Step-by-Step Instructions**: Clear, numbered cooking directions
- **Nutritional Information**: Estimated calories, protein, carbs, and fat
- **Cooking Tips**: Technique-specific advice for better results
- **Plating Suggestions**: Professional presentation ideas
- **Recipe History**: Save and revisit your creations

### Fusion Intelligence
- **Flavor Pairing**: Scientifically-backed ingredient combinations
- **Cuisine Compatibility**: Rules for successful fusion combinations
- **Technique Selection**: Cooking methods matched to ingredients
- **Dietary Adaptation**: Smart modifications for restrictions

## 🛠️ Technical Features

### Modern Web Technologies
- **Pure JavaScript**: No frameworks, fast loading
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Local Storage**: Saves recipe history and preferences
- **Progressive Enhancement**: Works with or without AI

### Privacy & Security
- **Local Processing**: Recipe generation happens in your browser
- **Optional AI**: You control if/when to use AI features
- **Private API Keys**: Stored locally, never transmitted to our servers
- **No Data Collection**: Your recipes and preferences stay with you

## 📱 Project Structure

```
flavor-prophet/
├── client/                       # Frontend application
│   ├── index.html               # Main application interface
│   ├── styles.css               # Modern responsive styling
│   └── js/
│       ├── api-client.js        # Backend API integration
│       ├── ingredient-database.js # 230+ ingredients with flavor profiles
│       ├── recipe-knowledge.js   # Culinary knowledge and fusion rules
│       ├── fusion-engine.js      # Core recipe generation logic
│       ├── ai-recipe-enhancer.js # AI integration
│       ├── ai-settings.js        # AI configuration
│       ├── mutation-visualizer.js # Animated recipe display
│       └── app.js                # Main application controller
├── server/                       # Backend application
│   ├── server.js                # Express server setup
│   ├── models/                  # Database models
│   │   ├── User.js              # User authentication model
│   │   ├── Recipe.js            # Recipe data model
│   │   └── Analytics.js         # Analytics tracking model
│   ├── routes/                  # API route handlers
│   │   ├── auth.js              # Authentication endpoints
│   │   ├── recipes.js           # Recipe CRUD operations
│   │   ├── users.js             # User management
│   │   ├── ai.js                # AI-powered features
│   │   └── analytics.js         # Analytics endpoints
│   ├── middleware/              # Express middleware
│   │   ├── auth.js              # JWT authentication
│   │   ├── errorHandler.js      # Error handling
│   │   └── notFound.js          # 404 handler
│   └── config/                  # Configuration files
├── package.json                 # Dependencies and scripts
├── .env.example                 # Environment variables template
├── .gitignore                   # Git ignore rules
└── README.md                    # This documentation
```

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Recipes
- `GET /api/recipes` - Get public recipes (with filters)
- `POST /api/recipes` - Create new recipe
- `GET /api/recipes/:id` - Get single recipe
- `PUT /api/recipes/:id` - Update recipe
- `DELETE /api/recipes/:id` - Delete recipe
- `POST /api/recipes/:id/rate` - Rate a recipe
- `POST /api/recipes/:id/favorite` - Favorite/unfavorite recipe
- `GET /api/recipes/my-recipes` - Get user's recipes

### AI Features
- `POST /api/ai/generate-recipe` - AI-powered recipe generation
- `POST /api/ai/enhance-recipe/:id` - Enhance existing recipe
- `POST /api/ai/suggest-ingredients` - Get ingredient suggestions
- `POST /api/ai/cooking-tips` - Get cooking tips

### Analytics
- `POST /api/analytics/track` - Track user actions
- `GET /api/analytics/dashboard` - User analytics dashboard
- `GET /api/analytics/recipe/:id` - Recipe performance analytics
- `GET /api/analytics/export` - Export user data

### Users
- `GET /api/users/:id` - Get user profile
- `POST /api/users/:id/follow` - Follow/unfollow user
- `GET /api/users/search/:query` - Search users
- `GET /api/users/dashboard/stats` - Dashboard statistics

## 🎨 Customization

### Adding New Ingredients
Extend the ingredient database in `ingredient-database.js`:
```javascript
{ 
    name: 'your-ingredient', 
    category: 'protein', 
    emoji: '🥩', 
    flavor: ['savory', 'umami'], 
    cuisine: ['universal'], 
    season: 'all' 
}
```

### Custom Fusion Rules
Add new cuisine combinations in `recipe-knowledge.js`:
```javascript
{
    primary: 'cuisine1',
    secondary: 'cuisine2',
    techniques: ['fusion-technique1', 'fusion-technique2'],
    bridgeIngredients: ['common-ingredient1', 'common-ingredient2']
}
```

## 🌟 Example Recipes

### AI-Enhanced Output
**"Silk Road Harmony: Five-Spice Duck with Pomegranate Yogurt"**  
*A fusion of Chinese aromatics meets Middle Eastern tang, creating an unexpected symphony of sweet, savory, and tart that tells the story of ancient trade routes.*

### Rule-Based Output
**"Asian-Style Duck with Middle Eastern Twist"**  
*Traditional duck preparation enhanced with pomegranate and yogurt for a unique fusion experience.*

## 🔮 Future Enhancements

### Planned Features
- [ ] **Recipe Scaling**: Automatic portion adjustments
- [ ] **Shopping Lists**: Generate ingredient shopping lists
- [ ] **Recipe Rating**: User feedback and learning system
- [ ] **Meal Planning**: Weekly fusion meal suggestions
- [ ] **Video Integration**: Cooking technique demonstrations

### AI Improvements
- [ ] **Image Generation**: AI-created recipe photos
- [ ] **Voice Instructions**: Audio cooking guidance
- [ ] **Personalization**: Learning from user preferences
- [ ] **Seasonal Menus**: AI-curated seasonal recipe collections

## 🤝 Contributing

This project welcomes contributions! Areas of interest:
- Additional ingredients and cuisines
- New fusion combinations and techniques  
- AI prompt engineering improvements
- Mobile app development
- Recipe validation and testing

## 📄 License

MIT License - Use freely for personal and commercial projects.

## 🔒 Privacy Policy

### What We Store Locally
- Recipe history and favorites
- User preferences and settings
- AI API key (if provided, encrypted in browser storage)

### What We Don't Collect
- Personal information
- Recipe data on external servers
- Usage analytics
- Any data without your explicit consent

### AI Data Usage
When AI features are enabled:
- Recipe data is sent to Google Gemini AI for enhancement
- No personal data is included in AI requests
- API keys are stored locally and never transmitted to our servers
- You can disable AI features anytime

---

**🔮 Flavor Prophet** - Creating fusion recipes that have never existed before! ✨🍳🌍

*Built with culinary passion, powered by AI creativity, and designed for food lovers everywhere.*