const express = require('express');
const { body, validationResult } = require('express-validator');
const Analytics = require('../models/Analytics');
const Recipe = require('../models/Recipe');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Log user action
router.post('/track', auth, [
    body('action').isString().notEmpty(),
    body('data').optional().isObject()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { action, data = {} } = req.body;

        await Analytics.create({
            userId: req.userId,
            action,
            data,
            timestamp: new Date()
        });

        res.json({ message: 'Action tracked successfully' });

    } catch (error) {
        console.error('Track analytics error:', error);
        res.status(500).json({ message: 'Server error tracking action' });
    }
});

// Get user analytics dashboard
router.get('/dashboard', auth, async (req, res) => {
    try {
        const { timeframe = '30' } = req.query;
        const days = parseInt(timeframe);
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // User activity analytics
        const userActions = await Analytics.find({
            userId: req.userId,
            timestamp: { $gte: startDate }
        }).sort({ timestamp: -1 });

        // Recipe performance for user's recipes
        const userRecipes = await Recipe.find({ author: req.userId });
        const recipeStats = userRecipes.map(recipe => ({
            id: recipe._id,
            title: recipe.title,
            views: recipe.views,
            favorites: recipe.favorites.length,
            ratings: recipe.ratings.length,
            averageRating: recipe.averageRating || 0,
            createdAt: recipe.createdAt
        }));

        // Activity breakdown
        const actionCounts = userActions.reduce((acc, action) => {
            acc[action.action] = (acc[action.action] || 0) + 1;
            return acc;
        }, {});

        // Daily activity
        const dailyActivity = {};
        userActions.forEach(action => {
            const date = action.timestamp.toISOString().split('T')[0];
            dailyActivity[date] = (dailyActivity[date] || 0) + 1;
        });

        // Most popular recipes
        const popularRecipes = recipeStats
            .sort((a, b) => b.views - a.views)
            .slice(0, 5);

        // Recent achievements
        const achievements = [];
        if (userRecipes.length >= 5) achievements.push('Recipe Creator');
        if (recipeStats.some(r => r.views >= 100)) achievements.push('Popular Chef');
        if (recipeStats.some(r => r.averageRating >= 4.5)) achievements.push('Highly Rated');

        res.json({
            summary: {
                totalActions: userActions.length,
                recipesCreated: userRecipes.length,
                totalViews: recipeStats.reduce((sum, r) => sum + r.views, 0),
                totalFavorites: recipeStats.reduce((sum, r) => sum + r.favorites, 0),
                averageRating: recipeStats.length > 0 
                    ? recipeStats.reduce((sum, r) => sum + r.averageRating, 0) / recipeStats.length
                    : 0
            },
            actionCounts,
            dailyActivity,
            popularRecipes,
            achievements,
            timeframe: days
        });

    } catch (error) {
        console.error('Get analytics dashboard error:', error);
        res.status(500).json({ message: 'Server error fetching analytics' });
    }
});

// Get recipe performance analytics
router.get('/recipe/:id', auth, async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        
        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        if (recipe.author.toString() !== req.userId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Get analytics for this recipe
        const recipeAnalytics = await Analytics.find({
            'data.recipeId': req.params.id
        }).sort({ timestamp: -1 });

        // Views over time (mock data - in real app, track view events)
        const viewsOverTime = {};
        const last30Days = Array.from({ length: 30 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            viewsOverTime[dateStr] = Math.floor(Math.random() * 10); // Mock data
            return dateStr;
        }).reverse();

        // Rating distribution
        const ratingDistribution = recipe.ratings.reduce((acc, rating) => {
            acc[rating.rating] = (acc[rating.rating] || 0) + 1;
            return acc;
        }, {});

        // User engagement metrics
        const engagement = {
            views: recipe.views,
            favorites: recipe.favorites.length,
            ratings: recipe.ratings.length,
            averageRating: recipe.averageRating || 0,
            engagementRate: recipe.views > 0 
                ? ((recipe.favorites.length + recipe.ratings.length) / recipe.views * 100).toFixed(2)
                : 0
        };

        res.json({
            recipe: {
                id: recipe._id,
                title: recipe.title,
                createdAt: recipe.createdAt
            },
            engagement,
            viewsOverTime,
            ratingDistribution,
            relatedActions: recipeAnalytics.slice(0, 20)
        });

    } catch (error) {
        console.error('Get recipe analytics error:', error);
        res.status(500).json({ message: 'Server error fetching recipe analytics' });
    }
});

// Get platform-wide analytics (admin only - simplified for demo)
router.get('/platform-stats', async (req, res) => {
    try {
        const { timeframe = '30' } = req.query;
        const days = parseInt(timeframe);
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // Platform statistics
        const totalUsers = await User.countDocuments();
        const totalRecipes = await Recipe.countDocuments();
        const totalViews = await Recipe.aggregate([
            { $group: { _id: null, total: { $sum: '$views' } } }
        ]);

        const recentActions = await Analytics.find({
            timestamp: { $gte: startDate }
        }).limit(100);

        // Most popular cuisines
        const cuisineStats = await Recipe.aggregate([
            { $group: { _id: '$cuisine', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        // Most active users
        const activeUsers = await Analytics.aggregate([
            { $match: { timestamp: { $gte: startDate } } },
            { $group: { _id: '$userId', actionCount: { $sum: 1 } } },
            { $sort: { actionCount: -1 } },
            { $limit: 10 },
            { $lookup: { 
                from: 'users', 
                localField: '_id', 
                foreignField: '_id', 
                as: 'user' 
            } },
            { $unwind: '$user' },
            { $project: { 
                username: '$user.username', 
                actionCount: 1 
            } }
        ]);

        res.json({
            overview: {
                totalUsers,
                totalRecipes,
                totalViews: totalViews[0]?.total || 0,
                recentActions: recentActions.length
            },
            cuisineStats,
            activeUsers,
            timeframe: days
        });

    } catch (error) {
        console.error('Get platform stats error:', error);
        res.status(500).json({ message: 'Server error fetching platform stats' });
    }
});

// Export user data
router.get('/export', auth, async (req, res) => {
    try {
        const { format = 'json' } = req.query;

        // Get all user data
        const user = await User.findById(req.userId).select('-password');
        const userRecipes = await Recipe.find({ author: req.userId });
        const userAnalytics = await Analytics.find({ userId: req.userId });

        const exportData = {
            user,
            recipes: userRecipes,
            analytics: userAnalytics,
            exportDate: new Date().toISOString()
        };

        if (format === 'json') {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Content-Disposition', `attachment; filename="flavor-prophet-data-${Date.now()}.json"`);
            res.json(exportData);
        } else {
            res.status(400).json({ message: 'Unsupported export format' });
        }

    } catch (error) {
        console.error('Export data error:', error);
        res.status(500).json({ message: 'Server error exporting data' });
    }
});

module.exports = router;