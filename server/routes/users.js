const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Recipe = require('../models/Recipe');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user profile (public)
router.get('/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password -email');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Get user's public recipes
        const recipes = await Recipe.find({ 
            author: req.params.id, 
            isPublic: true 
        }).select('title description cuisine difficulty cookingTime averageRating createdAt');

        const userStats = {
            recipesCount: recipes.length,
            totalViews: recipes.reduce((sum, recipe) => sum + recipe.views, 0),
            averageRating: recipes.length > 0 
                ? recipes.reduce((sum, recipe) => sum + (recipe.averageRating || 0), 0) / recipes.length
                : 0
        };

        res.json({
            user,
            recipes,
            stats: userStats
        });

    } catch (error) {
        console.error('Get user profile error:', error);
        res.status(500).json({ message: 'Server error fetching user profile' });
    }
});

// Get user's favorites
router.get('/:id/favorites', async (req, res) => {
    try {
        const favorites = await Recipe.find({ 
            favorites: req.params.id,
            isPublic: true 
        })
        .populate('author', 'username')
        .select('title description cuisine difficulty cookingTime averageRating createdAt');

        res.json({ favorites });

    } catch (error) {
        console.error('Get user favorites error:', error);
        res.status(500).json({ message: 'Server error fetching favorites' });
    }
});

// Follow/unfollow user
router.post('/:id/follow', auth, async (req, res) => {
    try {
        if (req.params.id === req.userId) {
            return res.status(400).json({ message: 'Cannot follow yourself' });
        }

        const userToFollow = await User.findById(req.params.id);
        const currentUser = await User.findById(req.userId);

        if (!userToFollow) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isFollowing = currentUser.following.includes(req.params.id);

        if (isFollowing) {
            // Unfollow
            currentUser.following.pull(req.params.id);
            userToFollow.followers.pull(req.userId);
        } else {
            // Follow
            currentUser.following.push(req.params.id);
            userToFollow.followers.push(req.userId);
        }

        await currentUser.save();
        await userToFollow.save();

        res.json({
            message: isFollowing ? 'User unfollowed' : 'User followed',
            isFollowing: !isFollowing,
            followersCount: userToFollow.followers.length
        });

    } catch (error) {
        console.error('Follow user error:', error);
        res.status(500).json({ message: 'Server error following user' });
    }
});

// Get user's dashboard data (authenticated)
router.get('/dashboard/stats', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .populate('following', 'username')
            .populate('followers', 'username');

        const userRecipes = await Recipe.find({ author: req.userId });
        const favoriteRecipes = await Recipe.find({ favorites: req.userId })
            .populate('author', 'username')
            .limit(5)
            .sort({ createdAt: -1 });

        // Recent activity from followed users
        const recentActivity = await Recipe.find({ 
            author: { $in: user.following },
            isPublic: true 
        })
        .populate('author', 'username')
        .limit(10)
        .sort({ createdAt: -1 });

        const stats = {
            recipesCount: userRecipes.length,
            favoritesCount: favoriteRecipes.length,
            followersCount: user.followers.length,
            followingCount: user.following.length,
            totalViews: userRecipes.reduce((sum, recipe) => sum + recipe.views, 0),
            averageRating: userRecipes.length > 0 
                ? userRecipes.reduce((sum, recipe) => sum + (recipe.averageRating || 0), 0) / userRecipes.length
                : 0
        };

        res.json({
            user: {
                id: user._id,
                username: user.username,
                preferences: user.preferences,
                following: user.following,
                followers: user.followers
            },
            stats,
            favoriteRecipes,
            recentActivity
        });

    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({ message: 'Server error fetching dashboard data' });
    }
});

// Search users
router.get('/search/:query', async (req, res) => {
    try {
        const query = req.params.query;
        const users = await User.find({
            username: new RegExp(query, 'i')
        })
        .select('username preferences createdAt')
        .limit(10);

        // Add recipe count for each user
        const usersWithStats = await Promise.all(
            users.map(async (user) => {
                const recipeCount = await Recipe.countDocuments({ 
                    author: user._id, 
                    isPublic: true 
                });
                return {
                    ...user.toObject(),
                    recipeCount
                };
            })
        );

        res.json({ users: usersWithStats });

    } catch (error) {
        console.error('Search users error:', error);
        res.status(500).json({ message: 'Server error searching users' });
    }
});

// Update user preferences
router.put('/preferences', auth, [
    body('cuisinePreferences').optional().isArray(),
    body('dietaryRestrictions').optional().isArray(),
    body('skillLevel').optional().isIn(['Beginner', 'Intermediate', 'Advanced']),
    body('cookingTime').optional().isNumeric()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const user = await User.findByIdAndUpdate(
            req.userId,
            { preferences: req.body },
            { new: true }
        ).select('-password');

        res.json({
            message: 'Preferences updated successfully',
            user
        });

    } catch (error) {
        console.error('Update preferences error:', error);
        res.status(500).json({ message: 'Server error updating preferences' });
    }
});

module.exports = router;