const express = require('express');
const { body, validationResult } = require('express-validator');
const Recipe = require('../models/Recipe');
const Analytics = require('../models/Analytics');
const auth = require('../middleware/auth');
const aiService = require('../services/aiService');

const router = express.Router();

// Generate recipe using AI
router.post('/generate-recipe', auth, [
    body('ingredients').isArray({ min: 1 }),
    body('cuisine').optional().isString(),
    body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']),
    body('cookingTime').optional().isNumeric(),
    body('dietaryRestrictions').optional().isArray(),
    body('servings').optional().isNumeric()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const {
            ingredients,
            cuisine,
            difficulty = 'Medium',
            cookingTime = 30,
            dietaryRestrictions = [],
            servings = 4
        } = req.body;

        // Log analytics
        await Analytics.create({
            userId: req.userId,
            action: 'ai_recipe_generation',
            data: {
                ingredients: ingredients.length,
                cuisine,
                difficulty,
                cookingTime,
                aiService: aiService.isAvailable() ? aiService.getAvailableServices() : 'fallback'
            }
        });

        let aiResponse;
        
        // Try AI service first
        if (aiService.isAvailable()) {
            try {
                aiResponse = await aiService.generateRecipe(ingredients, {
                    cuisine,
                    difficulty,
                    cookingTime,
                    dietaryRestrictions,
                    servings
                });
            } catch (aiError) {
                console.warn('AI service failed, using fallback:', aiError.message);
                aiResponse = await generateFallbackRecipe(ingredients, cuisine, difficulty, cookingTime, servings);
            }
        } else {
            // Use fallback if no AI service available
            aiResponse = await generateFallbackRecipe(ingredients, cuisine, difficulty, cookingTime, servings);
        }

        // Validate and clean AI response
        const recipe = {
            title: aiResponse.title || `Fusion ${ingredients[0]} Delight`,
            description: aiResponse.description || 'A creative fusion recipe combining multiple culinary traditions.',
            ingredients: aiResponse.ingredients || ingredients.map(ing => ({
                name: ing,
                amount: '1',
                unit: 'cup'
            })),
            instructions: aiResponse.instructions || [
                'Prepare all ingredients according to the recipe requirements.',
                'Combine ingredients following traditional cooking methods.',
                'Cook until done and serve hot.'
            ],
            cuisine: cuisine || 'Fusion',
            difficulty,
            cookingTime: parseInt(cookingTime),
            servings: parseInt(servings),
            author: req.userId,
            isAIGenerated: aiService.isAvailable(),
            nutritionalInfo: aiResponse.nutritionalInfo || {},
            tips: aiResponse.tips || [],
            plating: aiResponse.plating || {},
            tags: ['AI-Generated', 'Fusion', ...(dietaryRestrictions || [])]
        };

        res.json({
            message: 'Recipe generated successfully',
            recipe
        });

    } catch (error) {
        console.error('AI recipe generation error:', error);
        res.status(500).json({ message: 'Server error generating recipe' });
    }
});

// Enhance existing recipe with AI suggestions
router.post('/enhance-recipe/:id', auth, async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        
        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        if (recipe.author.toString() !== req.userId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Log analytics
        await Analytics.create({
            userId: req.userId,
            action: 'ai_recipe_enhancement',
            data: {
                recipeId: recipe._id,
                originalCuisine: recipe.cuisine,
                aiService: aiService.isAvailable() ? aiService.getAvailableServices() : 'fallback'
            }
        });

        let enhancements;
        
        // Try AI service first
        if (aiService.isAvailable()) {
            try {
                enhancements = await aiService.enhanceRecipe(recipe);
            } catch (aiError) {
                console.warn('AI enhancement failed, using fallback:', aiError.message);
                enhancements = await generateFallbackEnhancements(recipe);
            }
        } else {
            enhancements = await generateFallbackEnhancements(recipe);
        }

        res.json({
            message: 'Recipe enhancements generated',
            enhancements
        });

    } catch (error) {
        console.error('AI recipe enhancement error:', error);
        res.status(500).json({ message: 'Server error enhancing recipe' });
    }
});

// Get ingredient suggestions
router.post('/suggest-ingredients', auth, [
    body('baseIngredients').isArray({ min: 1 }),
    body('cuisine').optional().isString()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { baseIngredients, cuisine } = req.body;

        // Log analytics
        await Analytics.create({
            userId: req.userId,
            action: 'ai_ingredient_suggestions',
            data: {
                baseIngredients: baseIngredients.length,
                cuisine,
                aiService: aiService.isAvailable() ? aiService.getAvailableServices() : 'fallback'
            }
        });

        let suggestions;
        
        // Try AI service first
        if (aiService.isAvailable()) {
            try {
                suggestions = await aiService.generateIngredientSuggestions(baseIngredients, cuisine);
            } catch (aiError) {
                console.warn('AI suggestions failed, using fallback:', aiError.message);
                suggestions = await generateFallbackSuggestions(baseIngredients, cuisine);
            }
        } else {
            suggestions = await generateFallbackSuggestions(baseIngredients, cuisine);
        }

        res.json({
            message: 'Ingredient suggestions generated',
            suggestions
        });

    } catch (error) {
        console.error('AI ingredient suggestions error:', error);
        res.status(500).json({ message: 'Server error generating suggestions' });
    }
});

// Generate cooking tips
router.post('/cooking-tips', auth, [
    body('technique').isString(),
    body('ingredients').optional().isArray()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { technique, ingredients = [] } = req.body;

        let tips;
        
        // Try AI service first
        if (aiService.isAvailable()) {
            try {
                tips = await aiService.generateCookingTips(technique, ingredients);
            } catch (aiError) {
                console.warn('AI cooking tips failed, using fallback:', aiError.message);
                tips = await generateFallbackTips(technique, ingredients);
            }
        } else {
            tips = await generateFallbackTips(technique, ingredients);
        }

        res.json({
            message: 'Cooking tips generated',
            tips
        });

    } catch (error) {
        console.error('AI cooking tips error:', error);
        res.status(500).json({ message: 'Server error generating tips' });
    }
});

// Get AI service status
router.get('/status', (req, res) => {
    res.json({
        available: aiService.isAvailable(),
        services: aiService.getAvailableServices(),
        features: [
            'Recipe Generation',
            'Recipe Enhancement',
            'Ingredient Suggestions',
            'Cooking Tips'
        ]
    });
});

// Fallback functions when AI service is unavailable
async function generateFallbackRecipe(ingredients, cuisine, difficulty, cookingTime, servings) {
    return {
        title: `Fusion ${ingredients[0]} ${cuisine || 'Delight'}`,
        description: `A creative ${difficulty.toLowerCase()} fusion recipe that combines ${ingredients.join(', ')} in an innovative way, bringing together flavors from multiple culinary traditions.`,
        ingredients: ingredients.map((ing, index) => ({
            name: ing,
            amount: (index % 3 + 1).toString(),
            unit: ['cup', 'tbsp', 'tsp', 'piece'][index % 4]
        })),
        instructions: [
            'Prepare and wash all ingredients thoroughly.',
            `Heat a large pan over medium heat and add oil.`,
            `Add ${ingredients[0]} and cook for 3-5 minutes until fragrant.`,
            `Incorporate remaining ingredients one by one, stirring gently.`,
            `Season with salt, pepper, and your favorite spices.`,
            `Cook for ${Math.floor(cookingTime * 0.7)} minutes, stirring occasionally.`,
            'Taste and adjust seasoning as needed.',
            'Serve hot with your choice of sides.'
        ],
        tips: [
            'Always taste and adjust seasoning throughout cooking.',
            'Let ingredients come to room temperature before cooking for better flavor.',
            'Don\'t overcrowd the pan to ensure even cooking.'
        ],
        nutritionalInfo: {
            calories: Math.floor(Math.random() * 200 + 300),
            protein: Math.floor(Math.random() * 20 + 15),
            carbs: Math.floor(Math.random() * 30 + 20),
            fat: Math.floor(Math.random() * 15 + 10)
        }
    };
}

async function generateFallbackEnhancements(recipe) {
    return {
        flavorEnhancements: [
            'Add a pinch of smoked paprika for depth',
            'Finish with fresh herbs for brightness',
            'Try adding citrus zest for freshness'
        ],
        techniqueImprovements: [
            'Toast spices before adding for more complex flavors',
            'Let ingredients marinate for enhanced taste',
            'Use high heat for better caramelization'
        ],
        presentationTips: [
            'Garnish with fresh microgreens',
            'Serve on warmed plates',
            'Add colorful vegetable julienne for visual appeal'
        ],
        nutritionalBoosts: [
            'Add leafy greens for extra vitamins',
            'Include nuts or seeds for healthy fats',
            'Use whole grains for added fiber'
        ]
    };
}

async function generateFallbackSuggestions(baseIngredients, cuisine) {
    const suggestions = {
        proteins: ['chicken thighs', 'tofu', 'salmon', 'chickpeas'],
        vegetables: ['bell peppers', 'zucchini', 'mushrooms', 'spinach'],
        aromatics: ['garlic', 'ginger', 'onions', 'lemongrass'],
        spices: ['cumin', 'coriander', 'turmeric', 'paprika'],
        herbs: ['cilantro', 'basil', 'mint', 'parsley']
    };

    return suggestions;
}

async function generateFallbackTips(technique, ingredients) {
    const tips = [
        `When ${technique.toLowerCase()}, ensure your pan is properly heated before adding ingredients.`,
        'Always season in layers throughout the cooking process.',
        'Taste frequently and adjust flavors as needed.',
        'Keep ingredients at consistent sizes for even cooking.',
        'Don\'t rush the process - good flavors take time to develop.'
    ];

    return tips;
}

module.exports = router;