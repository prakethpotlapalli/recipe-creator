const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters'],
        maxlength: [30, 'Username cannot exceed 30 characters'],
        match: [/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false // Don't include password in queries by default
    },
    profile: {
        firstName: {
            type: String,
            trim: true,
            maxlength: [50, 'First name cannot exceed 50 characters']
        },
        lastName: {
            type: String,
            trim: true,
            maxlength: [50, 'Last name cannot exceed 50 characters']
        },
        avatar: {
            type: String,
            default: null
        },
        bio: {
            type: String,
            maxlength: [500, 'Bio cannot exceed 500 characters']
        },
        dietaryRestrictions: [{
            type: String,
            enum: ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'low-carb', 'keto', 'paleo', 'halal', 'kosher']
        }],
        favoriteCuisines: [{
            type: String,
            enum: ['asian', 'mediterranean', 'latin', 'indian', 'middle-eastern', 'african', 'european', 'american']
        }],
        skillLevel: {
            type: String,
            enum: ['beginner', 'intermediate', 'advanced', 'professional'],
            default: 'beginner'
        }
    },
    preferences: {
        aiEnabled: {
            type: Boolean,
            default: false
        },
        defaultComplexity: {
            type: String,
            enum: ['simple', 'moderate', 'advanced'],
            default: 'simple'
        },
        autoSaveRecipes: {
            type: Boolean,
            default: true
        },
        emailNotifications: {
            type: Boolean,
            default: true
        },
        publicProfile: {
            type: Boolean,
            default: false
        }
    },
    stats: {
        recipesGenerated: {
            type: Number,
            default: 0
        },
        recipesShared: {
            type: Number,
            default: 0
        },
        favoriteRecipes: {
            type: Number,
            default: 0
        },
        joinDate: {
            type: Date,
            default: Date.now
        },
        lastActive: {
            type: Date,
            default: Date.now
        }
    },
    aiUsage: {
        requestsThisMonth: {
            type: Number,
            default: 0
        },
        lastRequestMonth: {
            type: Number,
            default: new Date().getMonth()
        },
        totalRequests: {
            type: Number,
            default: 0
        }
    },
    role: {
        type: String,
        enum: ['user', 'premium', 'admin'],
        default: 'user'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    emailVerified: {
        type: Boolean,
        default: false
    },
    emailVerificationToken: String,
    passwordResetToken: String,
    passwordResetExpires: Date
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ 'stats.lastActive': -1 });
userSchema.index({ role: 1 });

// Virtual for full name
userSchema.virtual('profile.fullName').get(function() {
    if (this.profile.firstName && this.profile.lastName) {
        return `${this.profile.firstName} ${this.profile.lastName}`;
    }
    return this.profile.firstName || this.profile.lastName || this.username;
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Update lastActive on save
userSchema.pre('save', function(next) {
    if (this.isModified() && !this.isNew) {
        this.stats.lastActive = new Date();
    }
    next();
});

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
    if (!this.password) return false;
    return await bcrypt.compare(candidatePassword, this.password);
};

// Instance method to generate JWT token
userSchema.methods.generateAuthToken = function() {
    const payload = {
        id: this._id,
        username: this.username,
        email: this.email,
        role: this.role
    };
    
    return jwt.sign(payload, process.env.JWT_SECRET || 'fallback-secret', {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
};

// Instance method to update AI usage
userSchema.methods.incrementAIUsage = function() {
    const currentMonth = new Date().getMonth();
    
    if (this.aiUsage.lastRequestMonth !== currentMonth) {
        this.aiUsage.requestsThisMonth = 1;
        this.aiUsage.lastRequestMonth = currentMonth;
    } else {
        this.aiUsage.requestsThisMonth += 1;
    }
    
    this.aiUsage.totalRequests += 1;
    return this.save();
};

// Instance method to check AI usage limits
userSchema.methods.canUseAI = function() {
    const currentMonth = new Date().getMonth();
    
    if (this.aiUsage.lastRequestMonth !== currentMonth) {
        return true; // New month, reset limits
    }
    
    // Check limits based on user role
    const limits = {
        user: 50,      // 50 AI requests per month
        premium: 500,  // 500 AI requests per month
        admin: 1000    // 1000 AI requests per month
    };
    
    return this.aiUsage.requestsThisMonth < (limits[this.role] || limits.user);
};

// Static method to find active users
userSchema.statics.findActive = function() {
    return this.find({ isActive: true });
};

// Static method to find by email or username
userSchema.statics.findByLogin = function(loginField) {
    return this.findOne({
        $or: [
            { email: loginField.toLowerCase() },
            { username: loginField }
        ]
    }).select('+password');
};

module.exports = mongoose.model('User', userSchema);