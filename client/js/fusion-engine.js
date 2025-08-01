class FusionEngine {
    constructor() {
        this.recipeTemplates = new Map();
        this.namingPatterns = new Map();
        this.platingStyles = new Map();
        
        this.initializeTemplates();
        this.initializeNamingPatterns();
        this.initializePlatingStyles();
    }

    initializeTemplates() {
        const templates = [
            {
                id: 'protein-vegetable-grain',
                name: 'Classic Trio',
                structure: {
                    protein: { required: true, amount: '1 main', role: 'star' },
                    vegetable: { required: true, amount: '2-3 types', role: 'supporting' },
                    grain: { required: true, amount: '1 base', role: 'foundation' },
                    aromatics: { required: true, amount: 'as needed', role: 'flavor-base' },
                    acid: { required: false, amount: 'to taste', role: 'brightness' },
                    fat: { required: true, amount: 'for cooking', role: 'medium' }
                },
                cookingFlow: [
                    'Prepare aromatics and flavor base',
                    'Cook protein using primary technique',
                    'Prepare grain/starch component',
                    'Cook vegetables to desired doneness',
                    'Combine elements with finishing touches',
                    'Adjust seasoning and serve'
                ],
                estimatedTime: 45
            },
            {
                id: 'one-pot-fusion',
                name: 'One-Pot Wonder',
                structure: {
                    protein: { required: true, amount: '1 main', role: 'star' },
                    vegetables: { required: true, amount: '3-4 types', role: 'bulk' },
                    liquid: { required: true, amount: 'to cover', role: 'cooking-medium' },
                    aromatics: { required: true, amount: 'generous', role: 'flavor-base' },
                    spices: { required: true, amount: 'to taste', role: 'character' }
                },
                cookingFlow: [
                    'Build flavor base with aromatics',
                    'Add protein and sear if needed',
                    'Layer in vegetables by cooking time',
                    'Add liquid and spices',
                    'Simmer until everything is tender',
                    'Finish with fresh herbs or acid'
                ],
                estimatedTime: 60
            },
            {
                id: 'composed-plate',
                name: 'Composed Elegance',
                structure: {
                    protein: { required: true, amount: '1 centerpiece', role: 'star' },
                    sauce: { required: true, amount: '1 signature', role: 'unifier' },
                    vegetable: { required: true, amount: '2 preparations', role: 'contrast' },
                    starch: { required: false, amount: '1 refined', role: 'base' },
                    garnish: { required: true, amount: 'for finish', role: 'accent' }
                },
                cookingFlow: [
                    'Prepare components separately',
                    'Create signature sauce',
                    'Cook protein to perfection',
                    'Prepare vegetable components',
                    'Plate with artistic arrangement',
                    'Finish with sauce and garnish'
                ],
                estimatedTime: 90
            }
        ];

        templates.forEach(template => {
            this.recipeTemplates.set(template.id, template);
        });
    }

    initializeNamingPatterns() {
        const patterns = [
            {
                type: 'cuisine-fusion',
                patterns: [
                    '{cuisine1}-Style {protein} with {cuisine2} {technique}',
                    '{cuisine1}-Inspired {protein} meets {cuisine2} {flavors}',
                    '{technique} {protein} with {cuisine1}-{cuisine2} Fusion {garnish}'
                ]
            },
            {
                type: 'technique-focused',
                patterns: [
                    '{technique} {protein} with {signature-ingredient} and {accent}',
                    '{cooking-method} {protein} featuring {hero-vegetable}',
                    '{preparation} {protein} in {sauce-style} with {seasonal-element}'
                ]
            },
            {
                type: 'poetic',
                patterns: [
                    '{ingredient} Dreams with {technique} {protein}',
                    'Harmony of {element1} and {element2}',
                    '{season} {protein} with {cultural-twist} Soul'
                ]
            }
        ];

        patterns.forEach(pattern => {
            this.namingPatterns.set(pattern.type, pattern.patterns);
        });
    }

    initializePlatingStyles() {
        const styles = [
            {
                name: 'rustic-elegant',
                description: 'Casual sophistication with natural presentation',
                platingTips: [
                    'Serve in shallow bowls for communal feeling',
                    'Scatter herbs naturally over the dish',
                    'Use rustic wooden serving pieces',
                    'Keep garnishes simple and edible'
                ]
            },
            {
                name: 'modern-minimalist',
                description: 'Clean lines with focused composition',
                platingTips: [
                    'Use white plates to highlight colors',
                    'Create height with strategic stacking',
                    'Limit color palette to 3-4 tones',
                    'Sauce dots or smears for elegance'
                ]
            },
            {
                name: 'family-style',
                description: 'Generous portions meant for sharing',
                platingTips: [
                    'Serve in large platters or bowls',
                    'Provide serving utensils for sharing',
                    'Garnish the entire dish, not individual portions',
                    'Focus on abundance and comfort'
                ]
            }
        ];

        styles.forEach(style => {
            this.platingStyles.set(style.name, style);
        });
    }

    async generateRecipe(ingredients, preferences = {}) {
        try {
            // Dispatch recipe generation start event
            document.dispatchEvent(new CustomEvent('recipe-generation-start', {
                detail: { ingredients, preferences }
            }));

            // Try AI-powered generation first if available
            if (window.apiClient && window.apiClient.isAuthenticated()) {
                try {
                    const aiRecipe = await window.apiClient.generateRecipe(ingredients, preferences);
                    
                    // Dispatch success event
                    document.dispatchEvent(new CustomEvent('recipe-generation-success', {
                        detail: { recipe: aiRecipe }
                    }));
                    
                    return aiRecipe;
                } catch (aiError) {
                    console.warn('AI generation failed, falling back to local generation:', aiError);
                }
            }

            // Fallback to local generation
            const analysis = window.ingredientDatabase?.analyzeFlavorProfile(ingredients);
            if (!analysis) throw new Error('Could not analyze ingredients');

            const selectedCuisines = this.getSelectedCuisines(preferences);
            const concept = window.recipeKnowledge?.generateFusionConcept(
                ingredients, 
                selectedCuisines, 
                preferences.complexity || 'simple'
            );

            if (!concept) throw new Error('Could not generate fusion concept');

            const template = this.selectTemplate(ingredients, preferences.complexity);
            let baseRecipe = await this.buildRecipe(ingredients, concept, template, preferences);

            // 🤖 AI Enhancement: Enhance the recipe with AI if available
            if (window.aiRecipeEnhancer) {
                baseRecipe = await window.aiRecipeEnhancer.enhanceRecipeWithAI(
                    baseRecipe, 
                    ingredients, 
                    preferences
                );
            }

            // Dispatch success event
            document.dispatchEvent(new CustomEvent('recipe-generation-success', {
                detail: { recipe: baseRecipe }
            }));

            return baseRecipe;

        } catch (error) {
            console.error('Recipe generation error:', error);
            
            // Dispatch error event
            document.dispatchEvent(new CustomEvent('recipe-generation-error', {
                detail: { error: error.message, ingredients }
            }));
            
            throw error;
        }
    }

    getSelectedCuisines(preferences) {
        const selected = [];
        
        if (preferences.cuisines) {
            Object.entries(preferences.cuisines).forEach(([cuisine, isSelected]) => {
                if (isSelected) selected.push(cuisine);
            });
        }

        if (selected.length === 0) {
            selected.push('asian', 'mediterranean');
        }

        return selected.slice(0, 2);
    }

    selectTemplate(ingredients, complexity = 'simple') {
        const analysis = window.ingredientDatabase?.analyzeFlavorProfile(ingredients);
        
        if (complexity === 'advanced') {
            return this.recipeTemplates.get('composed-plate');
        } else if (analysis?.categories?.length >= 4) {
            return this.recipeTemplates.get('one-pot-fusion');
        } else {
            return this.recipeTemplates.get('protein-vegetable-grain');
        }
    }

    async buildRecipe(ingredients, concept, template, preferences) {
        const categorizedIngredients = this.categorizeIngredients(ingredients);
        const recipeName = this.generateRecipeName(concept, categorizedIngredients);
        const narrative = window.recipeKnowledge?.createFlavorNarrative(concept.concept, ingredients);
        
        const recipe = {
            name: recipeName,
            subtitle: narrative,
            servings: 4,
            prepTime: Math.floor(concept.estimatedTime * 0.3),
            cookTime: Math.floor(concept.estimatedTime * 0.7),
            totalTime: concept.estimatedTime,
            difficulty: preferences.complexity || 'simple',
            cuisine: `${concept.concept.primary?.displayName}-${concept.concept.secondary?.displayName} Fusion`,
            
            ingredients: this.organizeIngredients(categorizedIngredients, template),
            instructions: this.generateInstructions(categorizedIngredients, concept, template),
            tips: window.recipeKnowledge?.generateCookingTips(concept.concept, ingredients) || [],
            
            nutrition: this.estimateNutrition(categorizedIngredients),
            tags: this.generateTags(concept, preferences),
            plating: this.suggestPlating(template, concept),
            
            metadata: {
                createdAt: new Date().toISOString(),
                fusionType: `${concept.concept.primary?.name}-${concept.concept.secondary?.name}`,
                technique: concept.concept.technique?.name,
                template: template.id,
                originalIngredients: ingredients
            }
        };

        return recipe;
    }

    categorizeIngredients(ingredients) {
        const categorized = {
            proteins: [],
            vegetables: [],
            grains: [],
            aromatics: [],
            herbs: [],
            spices: [],
            fats: [],
            acids: [],
            dairy: [],
            others: []
        };

        ingredients.forEach(ingredient => {
            const info = window.ingredientDatabase?.getIngredientInfo(ingredient);
            if (info) {
                switch (info.category) {
                    case 'protein':
                        categorized.proteins.push({ name: ingredient, info });
                        break;
                    case 'vegetable':
                    case 'leafy-green':
                        categorized.vegetables.push({ name: ingredient, info });
                        break;
                    case 'grain':
                    case 'starch':
                        categorized.grains.push({ name: ingredient, info });
                        break;
                    case 'aromatic':
                        categorized.aromatics.push({ name: ingredient, info });
                        break;
                    case 'herb':
                        categorized.herbs.push({ name: ingredient, info });
                        break;
                    case 'spice':
                        categorized.spices.push({ name: ingredient, info });
                        break;
                    case 'fat':
                        categorized.fats.push({ name: ingredient, info });
                        break;
                    case 'acid':
                    case 'citrus':
                        categorized.acids.push({ name: ingredient, info });
                        break;
                    case 'dairy':
                        categorized.dairy.push({ name: ingredient, info });
                        break;
                    default:
                        categorized.others.push({ name: ingredient, info });
                }
            }
        });

        return categorized;
    }

    organizeIngredients(categorized, template) {
        const organized = [];

        if (categorized.proteins.length > 0) {
            organized.push({
                category: 'Protein',
                items: categorized.proteins.map(p => `1 lb ${p.name}, cut into serving pieces`)
            });
        }

        if (categorized.vegetables.length > 0) {
            organized.push({
                category: 'Vegetables',
                items: categorized.vegetables.map(v => this.generateIngredientAmount(v))
            });
        }

        if (categorized.grains.length > 0) {
            organized.push({
                category: 'Base',
                items: categorized.grains.map(g => this.generateIngredientAmount(g))
            });
        }

        if (categorized.aromatics.length > 0 || categorized.herbs.length > 0 || categorized.spices.length > 0) {
            const flavorings = [
                ...categorized.aromatics.map(a => this.generateIngredientAmount(a)),
                ...categorized.herbs.map(h => this.generateIngredientAmount(h)),
                ...categorized.spices.map(s => this.generateIngredientAmount(s))
            ];
            
            organized.push({
                category: 'Aromatics & Seasonings',
                items: flavorings
            });
        }

        if (categorized.fats.length > 0 || categorized.acids.length > 0 || categorized.dairy.length > 0) {
            const finishing = [
                ...categorized.fats.map(f => this.generateIngredientAmount(f)),
                ...categorized.acids.map(a => this.generateIngredientAmount(a)),
                ...categorized.dairy.map(d => this.generateIngredientAmount(d))
            ];
            
            organized.push({
                category: 'Finishing Elements',
                items: finishing
            });
        }

        return organized;
    }

    generateIngredientAmount(ingredient) {
        const amounts = {
            'protein': '1 lb',
            'vegetable': '2 cups',
            'grain': '1 cup',
            'aromatic': '3 cloves',
            'herb': '2 tbsp fresh',
            'spice': '1 tsp',
            'fat': '2 tbsp',
            'acid': '2 tbsp',
            'dairy': '1/2 cup'
        };

        const specialCases = {
            'onion': '1 medium',
            'garlic': '4 cloves',
            'ginger': '1 inch piece',
            'lemon': '1 whole',
            'lime': '2 whole',
            'rice': '1 cup',
            'pasta': '12 oz',
            'olive oil': '3 tbsp',
            'soy sauce': '3 tbsp',
            'salt': 'to taste',
            'pepper': 'to taste'
        };

        const amount = specialCases[ingredient.name] || amounts[ingredient.info.category] || '1 cup';
        return `${amount} ${ingredient.name}`;
    }

    generateInstructions(categorized, concept, template) {
        const instructions = [];
        const technique = concept.concept.technique;

        instructions.push('Prepare all ingredients by washing, chopping, and measuring as needed.');

        if (categorized.aromatics.length > 0) {
            const aromatics = categorized.aromatics.map(a => a.name).join(', ');
            instructions.push(`Heat oil in a large pan over medium heat. Add ${aromatics} and cook until fragrant, about 2-3 minutes.`);
        }

        if (categorized.proteins.length > 0) {
            const protein = categorized.proteins[0].name;
            if (technique?.name === 'stir-fry') {
                instructions.push(`Increase heat to high. Add ${protein} and stir-fry until just cooked through, 4-6 minutes.`);
            } else if (technique?.name === 'braise') {
                instructions.push(`Add ${protein} and sear on all sides until golden. Add liquid to partially cover and simmer covered for 45-60 minutes until tender.`);
            } else {
                instructions.push(`Add ${protein} and cook until golden brown and cooked through, 8-12 minutes.`);
            }
        }

        if (categorized.vegetables.length > 0) {
            const vegetables = categorized.vegetables.map(v => v.name).join(', ');
            instructions.push(`Add ${vegetables} and cook until tender-crisp, 5-7 minutes. Season with salt and pepper.`);
        }

        if (categorized.grains.length > 0 && template.id !== 'one-pot-fusion') {
            const grain = categorized.grains[0].name;
            instructions.push(`Meanwhile, prepare ${grain} according to package directions until tender.`);
        }

        if (categorized.spices.length > 0) {
            const spices = categorized.spices.map(s => s.name).join(', ');
            instructions.push(`Stir in ${spices} and cook for 1 minute until aromatic.`);
        }

        if (categorized.acids.length > 0 || categorized.herbs.length > 0) {
            const finishing = [
                ...categorized.acids.map(a => a.name),
                ...categorized.herbs.map(h => h.name)
            ].join(', ');
            instructions.push(`Remove from heat and stir in ${finishing}. Taste and adjust seasoning.`);
        }

        instructions.push('Serve immediately while hot, garnished with additional fresh herbs if desired.');

        return instructions;
    }

    generateRecipeName(concept, categorized) {
        const protein = categorized.proteins[0]?.name || 'vegetable medley';
        const cuisine1 = concept.concept.primary?.displayName || 'Global';
        const cuisine2 = concept.concept.secondary?.displayName || 'Fusion';
        const technique = concept.concept.technique?.name || 'sautéed';
        
        const nameTemplates = [
            `${cuisine1}-Style ${this.capitalize(protein)} with ${cuisine2} Twist`,
            `${this.capitalize(technique)} ${this.capitalize(protein)} ${cuisine1}-${cuisine2} Fusion`,
            `${cuisine2}-Inspired ${this.capitalize(protein)} with ${cuisine1} Aromatics`,
            `Fusion ${this.capitalize(protein)} Bowl with ${cuisine1}-${cuisine2} Flavors`
        ];

        return nameTemplates[Math.floor(Math.random() * nameTemplates.length)];
    }

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    estimateNutrition(categorized) {
        let calories = 0;
        let protein = 0;
        let carbs = 0;
        let fat = 0;

        // Rough estimates based on categories
        categorized.proteins.forEach(() => {
            calories += 250;
            protein += 25;
            fat += 10;
        });

        categorized.vegetables.forEach(() => {
            calories += 50;
            carbs += 10;
            protein += 2;
        });

        categorized.grains.forEach(() => {
            calories += 200;
            carbs += 45;
            protein += 6;
        });

        categorized.fats.forEach(() => {
            calories += 120;
            fat += 14;
        });

        return {
            calories: Math.round(calories),
            protein: Math.round(protein),
            carbohydrates: Math.round(carbs),
            fat: Math.round(fat),
            disclaimer: 'Nutritional values are estimates'
        };
    }

    generateTags(concept, preferences) {
        const tags = [];
        
        if (concept.concept.primary) tags.push(concept.concept.primary.displayName);
        if (concept.concept.secondary) tags.push(concept.concept.secondary.displayName);
        if (concept.concept.technique) tags.push(concept.concept.technique.name);
        
        tags.push('fusion');
        tags.push(preferences.complexity || 'simple');
        
        if (preferences.dietary) {
            Object.entries(preferences.dietary).forEach(([diet, selected]) => {
                if (selected) tags.push(diet);
            });
        }

        return tags;
    }

    suggestPlating(template, concept) {
        const styles = Array.from(this.platingStyles.values());
        const selectedStyle = styles[Math.floor(Math.random() * styles.length)];
        
        return {
            style: selectedStyle.name,
            description: selectedStyle.description,
            tips: selectedStyle.platingTips,
            servingTemp: 'hot',
            garnish: 'fresh herbs and citrus zest'
        };
    }

    async generateMultipleRecipes(ingredients, preferences = {}, count = 3) {
        const recipes = [];
        const complexities = ['simple', 'moderate', 'advanced'];
        
        for (let i = 0; i < count; i++) {
            try {
                const modifiedPreferences = {
                    ...preferences,
                    complexity: complexities[i % complexities.length]
                };
                
                const recipe = await this.generateRecipe(ingredients, modifiedPreferences);
                recipes.push(recipe);
            } catch (error) {
                console.error(`Failed to generate recipe ${i + 1}:`, error);
            }
        }
        
        return recipes;
    }

    validateRecipe(recipe) {
        const errors = [];
        
        if (!recipe.name) errors.push('Recipe name is required');
        if (!recipe.ingredients || recipe.ingredients.length === 0) errors.push('Ingredients are required');
        if (!recipe.instructions || recipe.instructions.length === 0) errors.push('Instructions are required');
        if (recipe.totalTime <= 0) errors.push('Total time must be positive');
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    exportRecipe(recipe, format = 'json') {
        switch (format) {
            case 'json':
                return JSON.stringify(recipe, null, 2);
            case 'text':
                return this.formatRecipeAsText(recipe);
            default:
                throw new Error(`Unsupported export format: ${format}`);
        }
    }

    formatRecipeAsText(recipe) {
        let text = `${recipe.name}\n`;
        text += `${recipe.subtitle}\n\n`;
        text += `Serves: ${recipe.servings} | Total Time: ${recipe.totalTime} minutes\n\n`;
        
        text += `INGREDIENTS:\n`;
        recipe.ingredients.forEach(group => {
            text += `\n${group.category}:\n`;
            group.items.forEach(item => text += `- ${item}\n`);
        });
        
        text += `\nINSTRUCTIONS:\n`;
        recipe.instructions.forEach((instruction, index) => {
            text += `${index + 1}. ${instruction}\n`;
        });
        
        if (recipe.tips.length > 0) {
            text += `\nTIPS:\n`;
            recipe.tips.forEach(tip => text += `- ${tip}\n`);
        }
        
        return text;
    }
}

window.fusionEngine = new FusionEngine();