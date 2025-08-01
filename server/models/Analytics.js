const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
    sessionId: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    startTime: {
        type: Date,
        required: true,
        default: Date.now
    },
    endTime: Date,
    duration: Number, // in seconds
    
    // User agent and device info
    userAgent: String,
    browser: String,
    os: String,
    device: String,
    isMobile: Boolean,
    
    // Geographic data (anonymized)
    country: String,
    timezone: String,
    
    // Activity tracking
    actions: [{
        type: {
            type: String,
            enum: [
                'recipe_generated',
                'ingredient_added',
                'ingredient_removed',
                'cuisine_selected',
                'complexity_changed',
                'ai_enabled',
                'ai_disabled',
                'recipe_saved',
                'recipe_shared',
                'recipe_rated',
                'recipe_favorited',
                'profile_updated',
                'search_performed'
            ],
            required: true
        },
        timestamp: {
            type: Date,
            default: Date.now
        },
        data: mongoose.Schema.Types.Mixed // Flexible data storage
    }],
    
    // Recipe generation stats for this session
    recipesGenerated: {
        type: Number,
        default: 0
    },
    aiEnhancementsUsed: {
        type: Number,
        default: 0
    },
    ingredientsUsed: [String],
    cuisinesExplored: [String],
    
    // Performance metrics
    pageLoadTime: Number,
    averageGenerationTime: Number,
    errors: [{
        message: String,
        timestamp: {
            type: Date,
            default: Date.now
        },
        stack: String
    }]
}, {
    timestamps: true
});

const dailyStatsSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true,
        unique: true
    },
    
    // User metrics
    totalUsers: {
        type: Number,
        default: 0
    },
    newUsers: {
        type: Number,
        default: 0
    },
    activeUsers: {
        type: Number,
        default: 0
    },
    returningUsers: {
        type: Number,
        default: 0
    },
    
    // Recipe metrics
    recipesGenerated: {
        type: Number,
        default: 0
    },
    aiEnhancedRecipes: {
        type: Number,
        default: 0
    },
    publicRecipes: {
        type: Number,
        default: 0
    },
    averageRating: {
        type: Number,
        default: 0
    },
    
    // Popular ingredients
    topIngredients: [{
        ingredient: String,
        count: Number
    }],
    
    // Popular cuisines
    topCuisines: [{
        cuisine: String,
        count: Number
    }],
    
    // AI usage
    aiRequests: {
        type: Number,
        default: 0
    },
    aiSuccessRate: {
        type: Number,
        default: 0
    },
    
    // Performance metrics
    averageResponseTime: {
        type: Number,
        default: 0
    },
    errorRate: {
        type: Number,
        default: 0
    },
    
    // Geographic distribution
    topCountries: [{
        country: String,
        count: Number
    }],
    
    // Device/browser stats
    deviceStats: {
        desktop: {
            type: Number,
            default: 0
        },
        mobile: {
            type: Number,
            default: 0
        },
        tablet: {
            type: Number,
            default: 0
        }
    },
    
    browserStats: [{
        browser: String,
        count: Number
    }]
}, {
    timestamps: true
});

// User behavior analytics
const userAnalyticsSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    
    // Recipe preferences
    favoriteIngredients: [{
        ingredient: String,
        frequency: Number,
        lastUsed: Date
    }],
    
    favoriteCuisines: [{
        cuisine: String,
        frequency: Number,
        lastUsed: Date
    }],
    
    preferredComplexity: {
        simple: { type: Number, default: 0 },
        moderate: { type: Number, default: 0 },
        advanced: { type: Number, default: 0 }
    },
    
    // Usage patterns
    totalSessions: {
        type: Number,
        default: 0
    },
    totalRecipes: {
        type: Number,
        default: 0
    },
    aiUsageCount: {
        type: Number,
        default: 0
    },
    averageSessionDuration: {
        type: Number,
        default: 0
    },
    
    // Engagement metrics
    recipesShared: {
        type: Number,
        default: 0
    },
    recipesRated: {
        type: Number,
        default: 0
    },
    recipesSaved: {
        type: Number,
        default: 0
    },
    
    // Learning insights
    skillProgression: {
        startLevel: {
            type: String,
            enum: ['beginner', 'intermediate', 'advanced', 'professional']
        },
        currentLevel: {
            type: String,
            enum: ['beginner', 'intermediate', 'advanced', 'professional']
        },
        progressScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        }
    },
    
    // Time-based patterns
    mostActiveHours: [{
        hour: {
            type: Number,
            min: 0,
            max: 23
        },
        count: Number
    }],
    
    mostActiveDays: [{
        day: {
            type: String,
            enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        },
        count: Number
    }],
    
    // Personalization data
    recommendedIngredients: [String],
    recommendedCuisines: [String],
    personalizedTips: [String],
    
    lastUpdated: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexes for performance
sessionSchema.index({ sessionId: 1 });
sessionSchema.index({ userId: 1, startTime: -1 });
sessionSchema.index({ startTime: -1 });

dailyStatsSchema.index({ date: -1 });

userAnalyticsSchema.index({ userId: 1 });
userAnalyticsSchema.index({ lastUpdated: -1 });

// Create models
const Session = mongoose.model('Session', sessionSchema);
const DailyStats = mongoose.model('DailyStats', dailyStatsSchema);
const UserAnalytics = mongoose.model('UserAnalytics', userAnalyticsSchema);

// Static methods for Session
sessionSchema.statics.createNewSession = function(data) {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return this.create({
        sessionId,
        ...data
    });
};

sessionSchema.statics.getActiveSessionsCount = function() {
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    
    return this.countDocuments({
        startTime: { $gte: thirtyMinutesAgo },
        endTime: { $exists: false }
    });
};

// Static methods for DailyStats
dailyStatsSchema.statics.getOrCreateToday = async function() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let stats = await this.findOne({ date: today });
    
    if (!stats) {
        stats = await this.create({ date: today });
    }
    
    return stats;
};

dailyStatsSchema.statics.getLastNDays = function(days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);
    
    return this.find({
        date: { $gte: startDate }
    }).sort({ date: 1 });
};

// Static methods for UserAnalytics
userAnalyticsSchema.statics.updateUserAnalytics = async function(userId, actionData) {
    let analytics = await this.findOne({ userId });
    
    if (!analytics) {
        analytics = await this.create({
            userId,
            skillProgression: {
                startLevel: 'beginner',
                currentLevel: 'beginner'
            }
        });
    }
    
    // Update based on action type
    switch (actionData.type) {
        case 'recipe_generated':
            analytics.totalRecipes += 1;
            break;
        case 'ai_enabled':
            analytics.aiUsageCount += 1;
            break;
        case 'recipe_shared':
            analytics.recipesShared += 1;
            break;
        case 'recipe_rated':
            analytics.recipesRated += 1;
            break;
        case 'recipe_saved':
            analytics.recipesSaved += 1;
            break;
    }
    
    analytics.lastUpdated = new Date();
    return analytics.save();
};

// Export all models
module.exports = {
    Session,
    DailyStats,
    UserAnalytics
};