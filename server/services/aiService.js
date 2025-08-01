const { GoogleGenerativeAI } = require('@google/generative-ai');
const OpenAI = require('openai');

class AIService {
    constructor() {
        this.geminiClient = null;
        this.openaiClient = null;
        this.initializeClients();
    }

    initializeClients() {
        // Initialize Google Gemini
        if (process.env.GEMINI_API_KEY) {
            try {
                this.geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
                console.log('✅ Google Gemini AI initialized');
            } catch (error) {
                console.error('❌ Failed to initialize Gemini AI:', error.message);
            }
        }

        // Initialize OpenAI
        if (process.env.OPENAI_API_KEY) {
            try {
                this.openaiClient = new OpenAI({
                    apiKey: process.env.OPENAI_API_KEY
                });
                console.log('✅ OpenAI initialized');
            } catch (error) {
                console.error('❌ Failed to initialize OpenAI:', error.message);
            }
        }

        if (!this.geminiClient && !this.openaiClient) {
            console.warn('⚠️  No AI services configured. Add GEMINI_API_KEY or OPENAI_API_KEY to enable AI features.');
        }
    }

    async generateRecipe(ingredients, preferences = {}) {
        const prompt = this.buildRecipePrompt(ingredients, preferences);
        
        try {
            // Try Gemini first, then OpenAI
            if (this.geminiClient) {
                return await this.generateWithGemini(prompt);
            } else if (this.openaiClient) {
                return await this.generateWithOpenAI(prompt);
            } else {
                throw new Error('No AI service available');
            }
        } catch (error) {
            console.error('AI recipe generation failed:', error);
            throw new Error('AI recipe generation temporarily unavailable');
        }
    }

    buildRecipePrompt(ingredients, preferences) {
        const {
            cuisine = 'fusion',
            difficulty = 'Medium',
            cookingTime = 30,
            dietaryRestrictions = [],
            servings = 4
        } = preferences;

        return `Create an innovative fusion recipe using these ingredients: ${ingredients.join(', ')}.

Requirements:
- Cuisine style: ${cuisine}
- Difficulty level: ${difficulty}
- Cooking time: approximately ${cookingTime} minutes
- Servings: ${servings}
- Dietary restrictions: ${dietaryRestrictions.join(', ') || 'None'}

Please provide a detailed response in JSON format with these exact keys:
{
  "title": "Creative and appealing recipe name",
  "description": "Brief, enticing description of the dish",
  "ingredients": [
    {
      "name": "ingredient name",
      "amount": "quantity",
      "unit": "measurement unit",
      "notes": "preparation notes (optional)"
    }
  ],
  "instructions": [
    "Step-by-step cooking instructions"
  ],
  "cookingTime": ${cookingTime},
  "difficulty": "${difficulty}",
  "servings": ${servings},
  "cuisine": "${cuisine}",
  "tips": [
    "Professional cooking tips and techniques"
  ],
  "nutritionalInfo": {
    "calories": "estimated calories per serving",
    "protein": "grams of protein",
    "carbs": "grams of carbohydrates", 
    "fat": "grams of fat"
  },
  "plating": {
    "style": "plating style suggestion",
    "garnish": "garnish recommendations",
    "servingTemp": "ideal serving temperature"
  }
}

Focus on creating a unique, delicious recipe that combines the given ingredients in an innovative way. Make the recipe detailed enough to follow but creative enough to be exciting.`;
    }

    async generateWithGemini(prompt) {
        try {
            const model = this.geminiClient.getGenerativeModel({ model: 'gemini-pro' });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            
            // Parse JSON response
            const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[1] || jsonMatch[0]);
            } else {
                return JSON.parse(text);
            }
        } catch (error) {
            console.error('Gemini generation error:', error);
            throw error;
        }
    }

    async generateWithOpenAI(prompt) {
        try {
            const completion = await this.openaiClient.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a professional chef and recipe developer specializing in fusion cuisine. Always respond with valid JSON only.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.8,
                max_tokens: 2000
            });

            const response = completion.choices[0].message.content;
            return JSON.parse(response);
        } catch (error) {
            console.error('OpenAI generation error:', error);
            throw error;
        }
    }

    async enhanceRecipe(recipe) {
        if (!this.geminiClient && !this.openaiClient) {
            throw new Error('No AI service available for recipe enhancement');
        }

        const prompt = `Enhance this recipe with professional chef insights:

Recipe: ${recipe.title}
Ingredients: ${recipe.ingredients?.map(ing => typeof ing === 'string' ? ing : `${ing.amount || ''} ${ing.unit || ''} ${ing.name}`).join(', ')}
Instructions: ${recipe.instructions?.join('. ')}

Please provide enhancement suggestions in JSON format:
{
  "flavorEnhancements": ["specific flavor improvement suggestions"],
  "techniqueImprovements": ["cooking technique refinements"],
  "presentationTips": ["professional plating and presentation ideas"],
  "nutritionalBoosts": ["ways to improve nutritional value"],
  "variations": ["creative recipe variations"],
  "expertTips": ["professional chef secrets and tips"]
}`;

        try {
            if (this.geminiClient) {
                const model = this.geminiClient.getGenerativeModel({ model: 'gemini-pro' });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                const text = response.text();
                
                const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    return JSON.parse(jsonMatch[1] || jsonMatch[0]);
                } else {
                    return JSON.parse(text);
                }
            } else if (this.openaiClient) {
                const completion = await this.openaiClient.chat.completions.create({
                    model: 'gpt-3.5-turbo',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a professional chef providing recipe enhancement suggestions. Always respond with valid JSON only.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 1500
                });

                const response = completion.choices[0].message.content;
                return JSON.parse(response);
            }
        } catch (error) {
            console.error('Recipe enhancement error:', error);
            throw error;
        }
    }

    async generateIngredientSuggestions(baseIngredients, cuisine) {
        if (!this.geminiClient && !this.openaiClient) {
            throw new Error('No AI service available for ingredient suggestions');
        }

        const prompt = `Based on these base ingredients: ${baseIngredients.join(', ')} and ${cuisine} cuisine style, suggest complementary ingredients.

Provide suggestions in JSON format:
{
  "proteins": ["protein suggestions that would work well"],
  "vegetables": ["vegetable suggestions for flavor and texture"],
  "aromatics": ["aromatic ingredients like herbs, spices, garlic"],
  "acids": ["acidic ingredients for brightness and balance"],
  "fats": ["cooking fats and oils that would enhance the dish"],
  "seasonings": ["spices and seasonings specific to the cuisine"],
  "garnishes": ["finishing touches and garnish ideas"]
}

Focus on ingredients that create harmonious flavor combinations and authentic fusion cuisine.`;

        try {
            if (this.geminiClient) {
                const model = this.geminiClient.getGenerativeModel({ model: 'gemini-pro' });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                const text = response.text();
                
                const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    return JSON.parse(jsonMatch[1] || jsonMatch[0]);
                } else {
                    return JSON.parse(text);
                }
            } else if (this.openaiClient) {
                const completion = await this.openaiClient.chat.completions.create({
                    model: 'gpt-3.5-turbo',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a culinary expert providing ingredient pairing suggestions. Always respond with valid JSON only.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.6,
                    max_tokens: 1000
                });

                const response = completion.choices[0].message.content;
                return JSON.parse(response);
            }
        } catch (error) {
            console.error('Ingredient suggestions error:', error);
            throw error;
        }
    }

    async generateCookingTips(technique, ingredients = []) {
        if (!this.geminiClient && !this.openaiClient) {
            throw new Error('No AI service available for cooking tips');
        }

        const prompt = `Provide professional cooking tips for the technique "${technique}"${ingredients.length > 0 ? ` when working with ingredients like: ${ingredients.join(', ')}` : ''}.

Provide tips in JSON format:
{
  "generalTips": ["general technique tips"],
  "ingredientSpecific": ["tips specific to the ingredients mentioned"],
  "commonMistakes": ["common mistakes to avoid"],
  "proSecrets": ["professional chef secrets"],
  "timing": ["timing and temperature guidelines"],
  "equipment": ["recommended equipment and tools"]
}

Focus on actionable, practical advice that will help achieve better results.`;

        try {
            if (this.geminiClient) {
                const model = this.geminiClient.getGenerativeModel({ model: 'gemini-pro' });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                const text = response.text();
                
                const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    return JSON.parse(jsonMatch[1] || jsonMatch[0]);
                } else {
                    return JSON.parse(text);
                }
            } else if (this.openaiClient) {
                const completion = await this.openaiClient.chat.completions.create({
                    model: 'gpt-3.5-turbo',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a professional chef providing cooking technique guidance. Always respond with valid JSON only.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.5,
                    max_tokens: 1200
                });

                const response = completion.choices[0].message.content;
                return JSON.parse(response);
            }
        } catch (error) {
            console.error('Cooking tips error:', error);
            throw error;
        }
    }

    isAvailable() {
        return !!(this.geminiClient || this.openaiClient);
    }

    getAvailableServices() {
        const services = [];
        if (this.geminiClient) services.push('Google Gemini');
        if (this.openaiClient) services.push('OpenAI GPT');
        return services;
    }
}

module.exports = new AIService();