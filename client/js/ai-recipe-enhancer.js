class AIRecipeEnhancer {
    constructor() {
        this.apiKey = null;
        this.isEnabled = false;
        this.fallbackMode = true;
        
        // Initialize AI capabilities
        this.init();
    }

    async init() {
        // Check if user wants to enable AI features
        this.checkAIPreference();
        
        console.log('🤖 AI Recipe Enhancer initialized');
        console.log(`AI Mode: ${this.isEnabled ? 'Enabled' : 'Fallback to rule-based system'}`);
    }

    checkAIPreference() {
        const savedPreference = localStorage.getItem('flavorProphet_aiEnabled');
        const savedApiKey = localStorage.getItem('flavorProphet_geminiApiKey');
        
        if (savedPreference === 'true' && savedApiKey) {
            this.apiKey = savedApiKey;
            this.isEnabled = true;
            this.fallbackMode = false;
        }
    }

    async enableAI(apiKey) {
        if (!apiKey || apiKey.length < 20) {
            throw new Error('Invalid API key. Please provide a valid Gemini API key.');
        }

        this.apiKey = apiKey;
        this.isEnabled = true;
        this.fallbackMode = false;

        // Test the API key
        try {
            await this.testAPIConnection();
            
            // Save preferences
            localStorage.setItem('flavorProphet_aiEnabled', 'true');
            localStorage.setItem('flavorProphet_geminiApiKey', apiKey);
            
            return true;
        } catch (error) {
            this.isEnabled = false;
            this.fallbackMode = true;
            throw new Error(`Failed to connect to Gemini AI: ${error.message}`);
        }
    }

    disableAI() {
        this.isEnabled = false;
        this.fallbackMode = true;
        localStorage.setItem('flavorProphet_aiEnabled', 'false');
        localStorage.removeItem('flavorProphet_geminiApiKey');
    }

    async testAPIConnection() {
        const testPrompt = "Say 'Hello' if you can help with recipes.";
        const response = await this.callGeminiAPI(testPrompt);
        
        if (!response || !response.toLowerCase().includes('hello')) {
            throw new Error('API test failed');
        }
        
        return true;
    }

    async callGeminiAPI(prompt, maxTokens = 1000) {
        if (!this.isEnabled || !this.apiKey) {
            throw new Error('AI not enabled or API key missing');
        }

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    maxOutputTokens: maxTokens,
                    temperature: 0.8,
                    topP: 0.9,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.statusText}`);
        }

        const data = await response.json();
        
        if (!data.candidates || data.candidates.length === 0) {
            throw new Error('No response from Gemini AI');
        }

        return data.candidates[0].content.parts[0].text;
    }

    async enhanceRecipeWithAI(baseRecipe, ingredients, preferences) {
        if (!this.isEnabled) {
            return baseRecipe; // Return unchanged if AI disabled
        }

        try {
            const enhancedRecipe = await this.generateAIEnhancedRecipe(baseRecipe, ingredients, preferences);
            return enhancedRecipe;
        } catch (error) {
            console.warn('AI enhancement failed, using base recipe:', error.message);
            return baseRecipe; // Fallback to base recipe
        }
    }

    async generateAIEnhancedRecipe(baseRecipe, ingredients, preferences) {
        const prompt = this.buildRecipePrompt(baseRecipe, ingredients, preferences);
        const aiResponse = await this.callGeminiAPI(prompt, 1500);
        
        return this.parseAIRecipeResponse(aiResponse, baseRecipe);
    }

    buildRecipePrompt(baseRecipe, ingredients, preferences) {
        const ingredientList = ingredients.join(', ');
        const cuisinePrefs = Object.entries(preferences.cuisines || {})
            .filter(([_, selected]) => selected)
            .map(([cuisine, _]) => cuisine)
            .join(', ') || 'any cuisine';
        
        const dietaryRestrictions = Object.entries(preferences.dietary || {})
            .filter(([_, selected]) => selected)
            .map(([diet, _]) => diet)
            .join(', ') || 'no restrictions';

        return `You are a world-class fusion chef and recipe innovator. Create an enhanced, creative recipe using these ingredients: ${ingredientList}

Current base recipe name: "${baseRecipe.name}"
Cuisine preferences: ${cuisinePrefs}
Dietary restrictions: ${dietaryRestrictions}
Complexity level: ${preferences.complexity || 'simple'}

Please enhance this recipe with:
1. A more creative and appealing name that captures the fusion essence
2. An improved, poetic subtitle/description (1-2 sentences)
3. Enhanced cooking instructions with professional techniques
4. Creative ingredient substitutions or additions that would elevate the dish
5. Pro chef tips for better flavor development
6. Unique plating/presentation suggestions

Return your response in this JSON format:
{
  "enhancedName": "Creative recipe name here",
  "enhancedSubtitle": "Poetic description here",
  "creativeTips": ["tip1", "tip2", "tip3"],
  "techniqueEnhancements": ["enhancement1", "enhancement2"],
  "ingredientSuggestions": ["suggestion1", "suggestion2"],
  "platingIdeas": ["idea1", "idea2"],
  "flavorNotes": "Description of the flavor journey and experience"
}

Make it creative, professional, and delicious!`;
    }

    parseAIRecipeResponse(aiResponse, baseRecipe) {
        try {
            // Extract JSON from AI response (it might have extra text)
            const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('No JSON found in AI response');
            }

            const aiEnhancements = JSON.parse(jsonMatch[0]);
            
            // Merge AI enhancements with base recipe
            const enhancedRecipe = {
                ...baseRecipe,
                name: aiEnhancements.enhancedName || baseRecipe.name,
                subtitle: aiEnhancements.enhancedSubtitle || baseRecipe.subtitle,
                tips: [
                    ...baseRecipe.tips,
                    ...(aiEnhancements.creativeTips || []),
                    ...(aiEnhancements.techniqueEnhancements || [])
                ],
                plating: {
                    ...baseRecipe.plating,
                    aiEnhanced: true,
                    ideas: aiEnhancements.platingIdeas || baseRecipe.plating.tips,
                    flavorNotes: aiEnhancements.flavorNotes || baseRecipe.plating.description
                },
                metadata: {
                    ...baseRecipe.metadata,
                    aiEnhanced: true,
                    aiSuggestions: aiEnhancements.ingredientSuggestions || []
                }
            };

            return enhancedRecipe;

        } catch (error) {
            console.warn('Failed to parse AI response:', error);
            
            // If JSON parsing fails, try to extract useful text
            return this.extractTextEnhancements(aiResponse, baseRecipe);
        }
    }

    extractTextEnhancements(aiResponse, baseRecipe) {
        // Simple text extraction as fallback
        const lines = aiResponse.split('\n').filter(line => line.trim());
        
        const enhancedRecipe = { ...baseRecipe };
        
        // Try to find a better recipe name in the first few lines
        const nameCandidate = lines.find(line => 
            line.toLowerCase().includes('name') || 
            line.toLowerCase().includes('title')
        );
        
        if (nameCandidate) {
            const extractedName = nameCandidate.replace(/.*[:]\s*/, '').replace(/['"]/g, '').trim();
            if (extractedName && extractedName.length > 5 && extractedName.length < 100) {
                enhancedRecipe.name = extractedName;
            }
        }

        // Add any tips found in the response
        const tipLines = lines.filter(line => 
            line.toLowerCase().includes('tip') || 
            line.toLowerCase().includes('technique') ||
            line.toLowerCase().includes('enhance')
        );

        if (tipLines.length > 0) {
            enhancedRecipe.tips = [
                ...baseRecipe.tips,
                ...tipLines.map(tip => tip.replace(/^\d+\.\s*/, '').trim())
            ];
        }

        enhancedRecipe.metadata = {
            ...baseRecipe.metadata,
            aiEnhanced: true,
            aiResponseRaw: aiResponse.substring(0, 500) // Store first 500 chars for debugging
        };

        return enhancedRecipe;
    }

    async generateIngredientSubstitutions(missingIngredient, availableIngredients, recipeContext) {
        if (!this.isEnabled) {
            return this.getRuleBased Substitutions(missingIngredient);
        }

        try {
            const prompt = `As a professional chef, suggest 3 good substitutions for "${missingIngredient}" in a ${recipeContext.cuisine || 'fusion'} dish. 
            
Available ingredients: ${availableIngredients.join(', ')}
Recipe context: ${recipeContext.description || 'fusion recipe'}

Return a JSON array of substitutions with reasons:
[
  {"substitute": "ingredient name", "reason": "why it works", "ratio": "1:1 or other"},
  {"substitute": "ingredient name", "reason": "why it works", "ratio": "1:1 or other"},
  {"substitute": "ingredient name", "reason": "why it works", "ratio": "1:1 or other"}
]`;

            const response = await this.callGeminiAPI(prompt, 500);
            const substitutions = JSON.parse(response.match(/\[[\s\S]*\]/)[0]);
            
            return substitutions;
        } catch (error) {
            console.warn('AI substitution failed, using rule-based:', error);
            return this.getRuleBasedSubstitutions(missingIngredient);
        }
    }

    getRuleBasedSubstitutions(ingredient) {
        const substitutions = {
            'chicken': [
                { substitute: 'turkey', reason: 'Similar lean protein', ratio: '1:1' },
                { substitute: 'tofu', reason: 'Plant-based alternative', ratio: '1:1' }
            ],
            'beef': [
                { substitute: 'lamb', reason: 'Similar red meat', ratio: '1:1' },
                { substitute: 'mushrooms', reason: 'Umami-rich vegetarian option', ratio: '1.5:1' }
            ],
            'butter': [
                { substitute: 'olive oil', reason: 'Healthy fat alternative', ratio: '3/4:1' },
                { substitute: 'coconut oil', reason: 'Plant-based fat', ratio: '3/4:1' }
            ]
        };

        return substitutions[ingredient.toLowerCase()] || [
            { substitute: 'similar ingredient', reason: 'Based on category', ratio: '1:1' }
        ];
    }

    async generateDietaryAdaptation(recipe, dietaryRestriction) {
        if (!this.isEnabled) {
            return this.getRuleBasedDietaryAdaptation(recipe, dietaryRestriction);
        }

        try {
            const prompt = `Adapt this recipe for ${dietaryRestriction} diet:

Recipe: ${recipe.name}
Ingredients: ${recipe.ingredients.map(group => group.items.join(', ')).join('; ')}
Instructions: ${recipe.instructions.slice(0, 3).join(' ')}

Provide specific ingredient substitutions and instruction modifications needed for ${dietaryRestriction}. Return as JSON:
{
  "adaptedIngredients": ["list of substitutions needed"],
  "instructionChanges": ["list of instruction modifications"],
  "additionalTips": ["list of helpful tips for this dietary adaptation"]
}`;

            const response = await this.callGeminiAPI(prompt, 800);
            const adaptation = JSON.parse(response.match(/\{[\s\S]*\}/)[0]);
            
            return adaptation;
        } catch (error) {
            console.warn('AI dietary adaptation failed:', error);
            return this.getRuleBasedDietaryAdaptation(recipe, dietaryRestriction);
        }
    }

    getRuleBasedDietaryAdaptation(recipe, restriction) {
        const adaptations = {
            'vegan': {
                adaptedIngredients: ['Replace dairy with plant alternatives', 'Use plant proteins instead of meat'],
                instructionChanges: ['Check all seasonings are vegan'],
                additionalTips: ['Nutritional yeast adds umami flavor', 'Cashew cream works great as dairy substitute']
            },
            'gluten-free': {
                adaptedIngredients: ['Use gluten-free grains and flours', 'Check all sauces and seasonings'],
                instructionChanges: ['Avoid cross-contamination with wheat products'],
                additionalTips: ['Rice flour or almond flour work well as thickeners']
            }
        };

        return adaptations[restriction] || {
            adaptedIngredients: ['Check ingredients for dietary compliance'],
            instructionChanges: ['Modify cooking methods as needed'],
            additionalTips: ['Consult dietary guidelines for this restriction']
        };
    }

    getStatus() {
        return {
            enabled: this.isEnabled,
            fallbackMode: this.fallbackMode,
            hasApiKey: !!this.apiKey,
            ready: this.isEnabled && !!this.apiKey
        };
    }

    async generateCookingTips(ingredients, technique, skillLevel) {
        if (!this.isEnabled) {
            return [`Cook with ${technique} technique`, 'Taste and adjust seasoning', 'Let flavors develop'];
        }

        try {
            const prompt = `Generate 3-4 specific cooking tips for a ${skillLevel} level cook making a dish with: ${ingredients.join(', ')} using ${technique} technique. Make tips practical and technique-focused.

Return as a JSON array: ["tip1", "tip2", "tip3", "tip4"]`;

            const response = await this.callGeminiAPI(prompt, 400);
            const tips = JSON.parse(response.match(/\[[\s\S]*\]/)[0]);
            
            return tips;
        } catch (error) {
            return [`Master the ${technique} technique`, 'Control your heat carefully', 'Taste frequently and adjust'];
        }
    }
}

window.aiRecipeEnhancer = new AIRecipeEnhancer();