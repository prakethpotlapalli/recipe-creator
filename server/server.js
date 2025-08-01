const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const recipeRoutes = require('./routes/recipes');
const userRoutes = require('./routes/users');
const aiRoutes = require('./routes/ai');
const analyticsRoutes = require('./routes/analytics');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://generativelanguage.googleapis.com"],
            connectSrc: ["'self'", "https://generativelanguage.googleapis.com"],
            imgSrc: ["'self'", "data:", "https:"],
            fontSrc: ["'self'", "https:", "data:"]
        }
    }
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests from this IP, please try again later.'
    }
});

const aiLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // limit AI requests to 10 per minute
    message: {
        error: 'AI request limit exceeded, please wait before generating more recipes.'
    }
});

app.use('/api/', limiter);
app.use('/api/ai/', aiLimiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// CORS configuration
const corsOptions = {
    origin: process.env.NODE_ENV === 'production' 
        ? ['https://yourdomain.com', 'https://www.yourdomain.com']
        : ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Logging middleware
if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('combined'));
}

// Static files - serve client
app.use(express.static(path.join(__dirname, '../client')));

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        version: process.env.npm_package_version || '1.0.0'
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/analytics', analyticsRoutes);

// API info endpoint
app.get('/api', (req, res) => {
    res.json({
        name: 'Flavor Prophet API',
        version: '1.0.0',
        description: 'AI-powered fusion recipe generation engine',
        endpoints: {
            auth: '/api/auth',
            recipes: '/api/recipes',
            users: '/api/users',
            ai: '/api/ai',
            analytics: '/api/analytics'
        },
        features: [
            'User authentication & profiles',
            'Recipe generation & management',
            'AI-enhanced recipe creation',
            'Usage analytics & insights',
            'Ingredient database management'
        ]
    });
});

// Serve client app for all non-API routes
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(__dirname, '../client/index.html'));
    }
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Database connection
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/flavor-prophet';
        
        await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log(`🍃 MongoDB connected: ${mongoose.connection.host}`);
        
        // Set up database indexes for performance
        const { Recipe, User, Analytics } = require('./models');
        
        await Recipe.createIndexes();
        await User.createIndexes();
        await Analytics.createIndexes();
        
        console.log('📊 Database indexes created');
        
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        
        if (process.env.NODE_ENV !== 'test') {
            process.exit(1);
        }
    }
};

// Graceful shutdown
const gracefulShutdown = () => {
    console.log('\n🔄 Received shutdown signal, closing HTTP server...');
    
    server.close(() => {
        console.log('✅ HTTP server closed');
        
        mongoose.connection.close(false, () => {
            console.log('🍃 MongoDB connection closed');
            process.exit(0);
        });
    });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
const startServer = async () => {
    if (process.env.NODE_ENV !== 'test') {
        await connectDB();
    }
    
    const server = app.listen(PORT, () => {
        console.log(`
🔮 Flavor Prophet Server Running
┌─────────────────────────────────────┐
│  Environment: ${process.env.NODE_ENV || 'development'} ${' '.repeat(Math.max(0, 16 - (process.env.NODE_ENV || 'development').length))} │
│  Port: ${PORT} ${' '.repeat(Math.max(0, 26 - PORT.toString().length))} │
│  Client: http://localhost:${PORT} ${' '.repeat(Math.max(0, 12 - PORT.toString().length))} │
│  API: http://localhost:${PORT}/api ${' '.repeat(Math.max(0, 8 - PORT.toString().length))} │
└─────────────────────────────────────┘
🚀 Ready to generate fusion recipes!
        `);
    });

    return server;
};

// Export for testing
module.exports = { app, startServer };

// Start server if not in test mode
if (require.main === module) {
    startServer().catch(error => {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    });
}