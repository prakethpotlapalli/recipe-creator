const mongoose = require('mongoose');

const nutritionSchema = new mongoose.Schema({
    calories: { type: Number, min: 0 },
    protein: { type: Number, min: 0 },
    carbohydrates: { type: Number, min: 0 },
    fat: { type: Number, min: 0 },
    fiber: { type: Number, min: 0 },
    sugar: { type: Number, min: 0 },
    sodium: { type: Number, min: 0 },
    disclaimer: {
        type: String,
        default: 'Nutritional values are estimates'
    }
}, { _id: false });

const ingredientGroupSchema = new mongoose.Schema({
    category: {
        type: String,
        required: true,
        trim: true
    },
    items: [{
        type: String,
        required: true,
        trim: true
    }]
}, { _id: false });

const platingSchema = new mongoose.Schema({
    style: {
        type: String,
        enum: ['rustic-elegant', 'modern-minimalist', 'family-style', 'fine-dining', 'casual'],
        default: 'rustic-elegant'
    },
    description: String,
    tips: [String],
    ideas: [String],
    servingTemp: {
        type: String,
        enum: ['hot', 'warm', 'room-temp', 'cold', 'chilled'],
        default: 'hot'
    },
    garnish: String,
    flavorNotes: String,
    aiEnhanced: {
        type: Boolean,
        default: false
    }
}, { _id: false });

const recipeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Recipe name is required'],
        trim: true,
        maxlength: [200, 'Recipe name cannot exceed 200 characters']
    },
    subtitle: {
        type: String,
        trim: true,
        maxlength: [500, 'Subtitle cannot exceed 500 characters']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    
    // Recipe details
    servings: {
        type: Number,
        required: true,
        min: [1, 'Servings must be at least 1'],
        max: [50, 'Servings cannot exceed 50']
    },
    prepTime: {
        type: Number,
        required: true,
        min: [0, 'Prep time cannot be negative']
    },
    cookTime: {
        type: Number,
        required: true,
        min: [0, 'Cook time cannot be negative']
    },
    totalTime: {
        type: Number,
        required: true,
        min: [1, 'Total time must be at least 1 minute']
    },
    difficulty: {
        type: String,
        enum: ['simple', 'moderate', 'advanced', 'professional'],
        required: true
    },
    
    // Cuisine and style
    cuisine: {
        type: String,
        required: true,
        trim: true
    },
    cuisineTypes: [{
        type: String,
        enum: ['asian', 'mediterranean', 'latin', 'indian', 'middle-eastern', 'african', 'european', 'american', 'fusion']
    }],
    
    // Recipe content
    ingredients: [ingredientGroupSchema],
    instructions: [{
        type: String,
        required: true,
        trim: true,
        maxlength: [1000, 'Instruction cannot exceed 1000 characters']
    }],
    tips: [{
        type: String,
        trim: true,
        maxlength: [500, 'Tip cannot exceed 500 characters']
    }],
    
    // Nutritional information
    nutrition: nutritionSchema,
    
    // Presentation
    plating: platingSchema,
    
    // Tags and categorization
    tags: [{
        type: String,
        trim: true,
        lowercase: true
    }],
    originalIngredients: [{
        type: String,
        required: true,
        trim: true,
        lowercase: true
    }],
    
    // User and creation info
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    
    // AI and generation metadata
    metadata: {
        aiEnhanced: {
            type: Boolean,
            default: false
        },
        aiModel: String,
        aiPromptVersion: String,
        generationMethod: {
            type: String,
            enum: ['rule-based', 'ai-enhanced', 'hybrid'],
            default: 'rule-based'
        },
        fusionType: String,
        technique: String,
        template: String,
        aiSuggestions: [String],
        generationTime: Number, // milliseconds
        originalFlavors: [String],
        flavorBalance: String
    },
    
    // Social features
    ratings: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        rating: {
            type: Number,
            min: 1,
            max: 5,
            required: true
        },
        review: {
            type: String,
            maxlength: [1000, 'Review cannot exceed 1000 characters']
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    
    favorites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    
    // Usage statistics
    stats: {
        views: {
            type: Number,
            default: 0
        },
        generated: {
            type: Number,
            default: 1
        },
        shared: {
            type: Number,
            default: 0
        },
        favorited: {
            type: Number,
            default: 0
        },
        avgRating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },
        ratingCount: {
            type: Number,
            default: 0
        }
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for performance and search
recipeSchema.index({ name: 'text', subtitle: 'text', tags: 'text' });
recipeSchema.index({ createdBy: 1, createdAt: -1 });
recipeSchema.index({ isPublic: 1, createdAt: -1 });
recipeSchema.index({ cuisineTypes: 1 });
recipeSchema.index({ difficulty: 1 });
recipeSchema.index({ 'stats.avgRating': -1 });
recipeSchema.index({ 'stats.views': -1 });
recipeSchema.index({ originalIngredients: 1 });
recipeSchema.index({ tags: 1 });

// Virtual for formatted total time
recipeSchema.virtual('formattedTotalTime').get(function() {
    const hours = Math.floor(this.totalTime / 60);
    const minutes = this.totalTime % 60;
    
    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
});

// Virtual for recipe URL slug
recipeSchema.virtual('slug').get(function() {
    return this.name
        .toLowerCase()
        .replace(/[^\w ]+/g, '')
        .replace(/ +/g, '-');
});

// Pre-save middleware to update calculated fields
recipeSchema.pre('save', function(next) {
    // Update average rating
    if (this.ratings && this.ratings.length > 0) {
        const totalRating = this.ratings.reduce((sum, rating) => sum + rating.rating, 0);
        this.stats.avgRating = Math.round((totalRating / this.ratings.length) * 10) / 10;
        this.stats.ratingCount = this.ratings.length;
    }
    
    // Update favorites count
    this.stats.favorited = this.favorites ? this.favorites.length : 0;
    
    // Ensure total time is calculated
    if (this.prepTime !== undefined && this.cookTime !== undefined) {
        this.totalTime = this.prepTime + this.cookTime;
    }
    
    next();
});

// Instance methods
recipeSchema.methods.addRating = function(userId, rating, review = '') {
    // Remove existing rating from this user
    this.ratings = this.ratings.filter(r => !r.user.equals(userId));
    
    // Add new rating
    this.ratings.push({
        user: userId,
        rating,
        review
    });
    
    return this.save();
};

recipeSchema.methods.toggleFavorite = function(userId) {
    const index = this.favorites.indexOf(userId);
    
    if (index > -1) {
        this.favorites.splice(index, 1);
        return this.save().then(() => false); // Unfavorited
    } else {
        this.favorites.push(userId);
        return this.save().then(() => true); // Favorited
    }
};

recipeSchema.methods.incrementViews = function() {
    this.stats.views += 1;
    return this.save();
};

// Static methods
recipeSchema.statics.findPublic = function(options = {}) {
    const { limit = 20, skip = 0, sort = { createdAt: -1 } } = options;
    
    return this.find({ isPublic: true })
        .populate('createdBy', 'username profile.firstName profile.lastName')
        .limit(limit)
        .skip(skip)
        .sort(sort);
};

recipeSchema.statics.findByIngredients = function(ingredients, options = {}) {
    const { limit = 20, includePrivate = false } = options;
    
    const query = {
        originalIngredients: { $in: ingredients.map(ing => ing.toLowerCase()) }
    };
    
    if (!includePrivate) {
        query.isPublic = true;
    }
    
    return this.find(query)
        .populate('createdBy', 'username profile.firstName profile.lastName')
        .limit(limit)
        .sort({ 'stats.avgRating': -1, createdAt: -1 });
};

recipeSchema.statics.findByCuisine = function(cuisineTypes, options = {}) {
    const { limit = 20 } = options;
    
    return this.find({
        cuisineTypes: { $in: cuisineTypes },
        isPublic: true
    })
        .populate('createdBy', 'username profile.firstName profile.lastName')
        .limit(limit)
        .sort({ 'stats.avgRating': -1 });
};

recipeSchema.statics.getPopular = function(timeframe = 'week', limit = 10) {
    const dateFilter = new Date();
    
    switch (timeframe) {
        case 'day':
            dateFilter.setDate(dateFilter.getDate() - 1);
            break;
        case 'week':
            dateFilter.setDate(dateFilter.getDate() - 7);
            break;
        case 'month':
            dateFilter.setMonth(dateFilter.getMonth() - 1);
            break;
        default:
            dateFilter.setDate(dateFilter.getDate() - 7);
    }
    
    return this.find({
        isPublic: true,
        createdAt: { $gte: dateFilter }
    })
        .populate('createdBy', 'username profile.firstName profile.lastName')
        .sort({ 'stats.views': -1, 'stats.avgRating': -1 })
        .limit(limit);
};

module.exports = mongoose.model('Recipe', recipeSchema);