const express = require('express');
const { body, validationResult } = require('express-validator');
const Recipe = require('../models/Recipe');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all recipes (public)
router.get('/', async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            cuisine, 
            difficulty, 
            cookingTime,
            search 
        } = req.query;

        const query = { isPublic: true };
        
        if (cuisine) query.cuisine = new RegExp(cuisine, 'i');
        if (difficulty) query.difficulty = difficulty;
        if (cookingTime) query.cookingTime = { $lte: parseInt(cookingTime) };
        if (search) {
            query.$or = [
                { title: new RegExp(search, 'i') },
                { description: new RegExp(search, 'i') },
                { 'ingredients.name': new RegExp(search, 'i') }
            ];
        }

        const recipes = await Recipe.find(query)
            .populate('author', 'username')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Recipe.countDocuments(query);

        res.json({
            recipes,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });

    } catch (error) {
        console.error('Get recipes error:', error);
        res.status(500).json({ message: 'Server error fetching recipes' });
    }
});

// Get user's recipes
router.get('/my-recipes', auth, async (req, res) => {
    try {
        const recipes = await Recipe.find({ author: req.userId })
            .sort({ createdAt: -1 });

        res.json({ recipes });

    } catch (error) {
        console.error('Get user recipes error:', error);
        res.status(500).json({ message: 'Server error fetching user recipes' });
    }
});

// Get single recipe
router.get('/:id', async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id)
            .populate('author', 'username');

        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        // Increment view count
        recipe.views += 1;
        await recipe.save();

        res.json({ recipe });

    } catch (error) {
        console.error('Get recipe error:', error);
        res.status(500).json({ message: 'Server error fetching recipe' });
    }
});

// Create recipe
router.post('/', auth, [
    body('title').notEmpty().trim().escape(),
    body('description').notEmpty().trim(),
    body('ingredients').isArray({ min: 1 }),
    body('instructions').isArray({ min: 1 }),
    body('cuisine').notEmpty().trim(),
    body('difficulty').isIn(['Easy', 'Medium', 'Hard']),
    body('cookingTime').isNumeric(),
    body('servings').isNumeric()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const recipeData = {
            ...req.body,
            author: req.userId
        };

        const recipe = new Recipe(recipeData);
        await recipe.save();

        await recipe.populate('author', 'username');

        res.status(201).json({
            message: 'Recipe created successfully',
            recipe
        });

    } catch (error) {
        console.error('Create recipe error:', error);
        res.status(500).json({ message: 'Server error creating recipe' });
    }
});

// Update recipe
router.put('/:id', auth, [
    body('title').optional().notEmpty().trim().escape(),
    body('description').optional().notEmpty().trim(),
    body('ingredients').optional().isArray({ min: 1 }),
    body('instructions').optional().isArray({ min: 1 }),
    body('cuisine').optional().notEmpty().trim(),
    body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']),
    body('cookingTime').optional().isNumeric(),
    body('servings').optional().isNumeric()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const recipe = await Recipe.findById(req.params.id);

        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        if (recipe.author.toString() !== req.userId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        Object.assign(recipe, req.body);
        await recipe.save();

        await recipe.populate('author', 'username');

        res.json({
            message: 'Recipe updated successfully',
            recipe
        });

    } catch (error) {
        console.error('Update recipe error:', error);
        res.status(500).json({ message: 'Server error updating recipe' });
    }
});

// Delete recipe
router.delete('/:id', auth, async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);

        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        if (recipe.author.toString() !== req.userId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        await Recipe.findByIdAndDelete(req.params.id);

        res.json({ message: 'Recipe deleted successfully' });

    } catch (error) {
        console.error('Delete recipe error:', error);
        res.status(500).json({ message: 'Server error deleting recipe' });
    }
});

// Rate recipe
router.post('/:id/rate', auth, [
    body('rating').isInt({ min: 1, max: 5 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { rating } = req.body;
        const recipe = await Recipe.findById(req.params.id);

        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        // Check if user already rated this recipe
        const existingRating = recipe.ratings.find(
            r => r.user.toString() === req.userId
        );

        if (existingRating) {
            existingRating.rating = rating;
        } else {
            recipe.ratings.push({ user: req.userId, rating });
        }

        // Calculate average rating
        const totalRatings = recipe.ratings.length;
        const sum = recipe.ratings.reduce((acc, r) => acc + r.rating, 0);
        recipe.averageRating = sum / totalRatings;

        await recipe.save();

        res.json({
            message: 'Recipe rated successfully',
            averageRating: recipe.averageRating,
            totalRatings
        });

    } catch (error) {
        console.error('Rate recipe error:', error);
        res.status(500).json({ message: 'Server error rating recipe' });
    }
});

// Favorite/unfavorite recipe
router.post('/:id/favorite', auth, async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);

        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        const isFavorited = recipe.favorites.includes(req.userId);

        if (isFavorited) {
            recipe.favorites.pull(req.userId);
        } else {
            recipe.favorites.push(req.userId);
        }

        await recipe.save();

        res.json({
            message: isFavorited ? 'Recipe unfavorited' : 'Recipe favorited',
            isFavorited: !isFavorited,
            favoritesCount: recipe.favorites.length
        });

    } catch (error) {
        console.error('Favorite recipe error:', error);
        res.status(500).json({ message: 'Server error favoriting recipe' });
    }
});

module.exports = router;