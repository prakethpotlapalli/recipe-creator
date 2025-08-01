class RecipeKnowledgeBase {
    constructor() {
        this.cuisines = new Map();
        this.techniques = new Map();
        this.flavorPairings = new Map();
        this.cookingMethods = new Map();
        this.fusionRules = new Map();
        
        this.initializeKnowledgeBase();
    }

    initializeKnowledgeBase() {
        this.initializeCuisines();
        this.initializeTechniques();
        this.initializeFlavorPairings();
        this.initializeCookingMethods();
        this.initializeFusionRules();
    }

    initializeCuisines() {
        const cuisineData = [
            {
                name: 'asian',
                displayName: 'Asian Fusion',
                characteristics: ['umami-rich', 'balanced', 'textural-contrast'],
                keyIngredients: ['soy sauce', 'ginger', 'garlic', 'sesame oil', 'rice'],
                techniques: ['stir-fry', 'steam', 'braise', 'pickle'],
                flavorProfile: ['umami', 'sweet', 'salty', 'aromatic'],
                commonSpices: ['ginger', 'garlic', 'sesame seeds', 'chili'],
                preferredProteins: ['chicken', 'pork', 'tofu', 'fish', 'shrimp'],
                signature: 'Balance of sweet, salty, and umami with fresh aromatics'
            },
            {
                name: 'mediterranean',
                displayName: 'Mediterranean',
                characteristics: ['herb-forward', 'olive-oil-based', 'fresh'],
                keyIngredients: ['olive oil', 'tomato', 'garlic', 'basil', 'lemon'],
                techniques: ['grill', 'roast', 'braise', 'marinate'],
                flavorProfile: ['herbal', 'acidic', 'fruity', 'earthy'],
                commonSpices: ['basil', 'oregano', 'thyme', 'rosemary'],
                preferredProteins: ['fish', 'lamb', 'chicken', 'legumes'],
                signature: 'Bright herbs, quality olive oil, and sun-ripened vegetables'
            },
            {
                name: 'latin',
                displayName: 'Latin American',
                characteristics: ['bold-flavors', 'spice-forward', 'citrus-bright'],
                keyIngredients: ['lime', 'cilantro', 'chili', 'cumin', 'beans'],
                techniques: ['grill', 'braise', 'pickle', 'char'],
                flavorProfile: ['spicy', 'citrusy', 'smoky', 'earthy'],
                commonSpices: ['cumin', 'chili powder', 'paprika', 'cilantro'],
                preferredProteins: ['beef', 'pork', 'chicken', 'beans'],
                signature: 'Vibrant citrus, warming spices, and robust flavors'
            },
            {
                name: 'indian',
                displayName: 'Indian',
                characteristics: ['spice-complex', 'layered-flavors', 'aromatic'],
                keyIngredients: ['turmeric', 'cumin', 'garam masala', 'ginger', 'yogurt'],
                techniques: ['curry', 'tandoor', 'temper', 'grind-fresh'],
                flavorProfile: ['spicy', 'warm', 'aromatic', 'complex'],
                commonSpices: ['turmeric', 'cumin', 'coriander', 'garam masala'],
                preferredProteins: ['chicken', 'lamb', 'lentils', 'paneer'],
                signature: 'Complex spice blends with warming, aromatic qualities'
            },
            {
                name: 'middle-eastern',
                displayName: 'Middle Eastern',
                characteristics: ['spice-warm', 'nutty', 'dried-fruit-sweet'],
                keyIngredients: ['tahini', 'pomegranate', 'sumac', 'za\'atar', 'dates'],
                techniques: ['grill', 'stuff', 'pickle', 'slow-cook'],
                flavorProfile: ['nutty', 'tart', 'warm', 'floral'],
                commonSpices: ['sumac', 'za\'atar', 'cinnamon', 'cardamom'],
                preferredProteins: ['lamb', 'chicken', 'legumes', 'fish'],
                signature: 'Warm spices, nuts, and bright acidic elements'
            },
            {
                name: 'african',
                displayName: 'African',
                characteristics: ['earthy', 'peanut-rich', 'one-pot'],
                keyIngredients: ['peanuts', 'yams', 'plantains', 'berbere', 'harissa'],
                techniques: ['stew', 'one-pot', 'grill', 'ferment'],
                flavorProfile: ['earthy', 'nutty', 'spicy', 'rich'],
                commonSpices: ['berbere', 'harissa', 'ginger', 'coriander'],
                preferredProteins: ['goat', 'chicken', 'fish', 'legumes'],
                signature: 'Rich stews with peanuts, earthy vegetables, and bold spices'
            }
        ];

        cuisineData.forEach(cuisine => {
            this.cuisines.set(cuisine.name, cuisine);
        });
    }

    initializeTechniques() {
        const techniqueData = [
            {
                name: 'stir-fry',
                description: 'High-heat quick cooking with constant motion',
                timeRange: [5, 15],
                difficulty: 'simple',
                equipment: ['wok', 'high-heat-source'],
                bestFor: ['vegetables', 'thin-proteins', 'noodles'],
                flavorResult: 'crisp-tender with concentrated flavors'
            },
            {
                name: 'braise',
                description: 'Slow cooking in liquid for tender results',
                timeRange: [60, 180],
                difficulty: 'moderate',
                equipment: ['dutch-oven', 'oven'],
                bestFor: ['tough-cuts', 'root-vegetables'],
                flavorResult: 'deep, melded flavors with fork-tender texture'
            },
            {
                name: 'grill',
                description: 'High-heat direct cooking for char and smoke',
                timeRange: [10, 30],
                difficulty: 'simple',
                equipment: ['grill', 'high-heat'],
                bestFor: ['proteins', 'vegetables', 'fruits'],
                flavorResult: 'smoky char with caramelized exterior'
            },
            {
                name: 'steam',
                description: 'Gentle cooking with moist heat',
                timeRange: [15, 45],
                difficulty: 'simple',
                equipment: ['steamer', 'bamboo-basket'],
                bestFor: ['delicate-fish', 'vegetables', 'dumplings'],
                flavorResult: 'clean, pure flavors with tender texture'
            },
            {
                name: 'confit',
                description: 'Slow cooking in fat at low temperature',
                timeRange: [120, 480],
                difficulty: 'advanced',
                equipment: ['low-oven', 'thermometer'],
                bestFor: ['duck', 'garlic', 'tomatoes'],
                flavorResult: 'incredibly tender with concentrated flavors'
            },
            {
                name: 'pickle',
                description: 'Quick acidic preservation for brightness',
                timeRange: [30, 1440],
                difficulty: 'simple',
                equipment: ['jar', 'acid'],
                bestFor: ['vegetables', 'fruits', 'onions'],
                flavorResult: 'bright, tangy contrast element'
            },
            {
                name: 'ferment',
                description: 'Controlled bacterial transformation',
                timeRange: [1440, 10080],
                difficulty: 'advanced',
                equipment: ['jar', 'salt', 'time'],
                bestFor: ['cabbage', 'beans', 'grains'],
                flavorResult: 'complex umami with probiotic benefits'
            }
        ];

        techniqueData.forEach(technique => {
            this.techniques.set(technique.name, technique);
        });
    }

    initializeFlavorPairings() {
        const pairingData = [
            { ingredient: 'chicken', pairs: ['lemon', 'thyme', 'garlic', 'ginger', 'soy sauce'], strength: 'strong' },
            { ingredient: 'salmon', pairs: ['dill', 'lemon', 'capers', 'ginger', 'miso'], strength: 'strong' },
            { ingredient: 'beef', pairs: ['mushrooms', 'red wine', 'thyme', 'garlic', 'blue cheese'], strength: 'strong' },
            { ingredient: 'pork', pairs: ['apple', 'sage', 'fennel', 'soy sauce', 'hoisin'], strength: 'strong' },
            { ingredient: 'tofu', pairs: ['ginger', 'soy sauce', 'sesame oil', 'chili', 'lime'], strength: 'strong' },
            { ingredient: 'tomato', pairs: ['basil', 'mozzarella', 'balsamic', 'garlic', 'oregano'], strength: 'strong' },
            { ingredient: 'mushrooms', pairs: ['thyme', 'garlic', 'wine', 'cream', 'parsley'], strength: 'medium' },
            { ingredient: 'spinach', pairs: ['feta', 'nutmeg', 'garlic', 'lemon', 'pine nuts'], strength: 'medium' },
            { ingredient: 'rice', pairs: ['coconut', 'saffron', 'ginger', 'soy sauce', 'lime'], strength: 'medium' },
            { ingredient: 'beans', pairs: ['cumin', 'lime', 'cilantro', 'chili', 'tomato'], strength: 'medium' }
        ];

        pairingData.forEach(pairing => {
            this.flavorPairings.set(pairing.ingredient, {
                pairs: pairing.pairs,
                strength: pairing.strength
            });
        });
    }

    initializeCookingMethods() {
        const methodData = [
            {
                name: 'sear-then-braise',
                steps: ['sear for color', 'add liquid', 'slow cook until tender'],
                timeEstimate: 90,
                difficulty: 'moderate',
                bestFor: ['tough proteins', 'root vegetables']
            },
            {
                name: 'marinate-then-grill',
                steps: ['marinate for flavor', 'high heat grill', 'rest before serving'],
                timeEstimate: 45,
                difficulty: 'simple',
                bestFor: ['proteins', 'firm vegetables']
            },
            {
                name: 'quick-pickle-and-serve',
                steps: ['slice thin', 'salt briefly', 'add acid and serve'],
                timeEstimate: 20,
                difficulty: 'simple',
                bestFor: ['vegetables', 'onions', 'radishes']
            },
            {
                name: 'build-flavor-base',
                steps: ['sauté aromatics', 'add main ingredients', 'simmer until done'],
                timeEstimate: 60,
                difficulty: 'moderate',
                bestFor: ['curries', 'stews', 'sauces']
            }
        ];

        methodData.forEach(method => {
            this.cookingMethods.set(method.name, method);
        });
    }

    initializeFusionRules() {
        const fusionData = [
            {
                primary: 'asian',
                secondary: 'latin',
                techniques: ['stir-fry with cilantro-lime', 'asian-spiced tacos', 'kimchi-salsa fusion'],
                bridgeIngredients: ['lime', 'chili', 'garlic', 'ginger'],
                examples: ['Korean BBQ Tacos', 'Thai-Spiced Ceviche', 'Miso-Glazed Street Corn']
            },
            {
                primary: 'mediterranean',
                secondary: 'middle-eastern',
                techniques: ['herb-crusted with za\'atar', 'olive-tahini fusion', 'pomegranate-basil combination'],
                bridgeIngredients: ['olive oil', 'lemon', 'garlic', 'herbs'],
                examples: ['Za\'atar Caprese', 'Tahini Caesar Dressing', 'Pomegranate Tabbouleh']
            },
            {
                primary: 'indian',
                secondary: 'mediterranean',
                techniques: ['spice-herb combination', 'yogurt-based marinades', 'curry-olive oil fusion'],
                bridgeIngredients: ['yogurt', 'garlic', 'lemon', 'herbs'],
                examples: ['Turmeric-Herb Roasted Vegetables', 'Curry-Spiced Ratatouille', 'Masala Focaccia']
            },
            {
                primary: 'asian',
                secondary: 'mediterranean',
                techniques: ['umami-herb balance', 'soy-olive oil emulsion', 'miso-herb crusts'],
                bridgeIngredients: ['garlic', 'ginger', 'olive oil', 'herbs'],
                examples: ['Miso-Herb Salmon', 'Soy-Balsamic Glaze', 'Asian-Style Ratatouille']
            }
        ];

        fusionData.forEach(fusion => {
            const key = `${fusion.primary}-${fusion.secondary}`;
            this.fusionRules.set(key, fusion);
        });
    }

    getFusionPossibilities(cuisines) {
        const possibilities = [];
        
        for (let i = 0; i < cuisines.length; i++) {
            for (let j = i + 1; j < cuisines.length; j++) {
                const key1 = `${cuisines[i]}-${cuisines[j]}`;
                const key2 = `${cuisines[j]}-${cuisines[i]}`;
                
                const fusion = this.fusionRules.get(key1) || this.fusionRules.get(key2);
                if (fusion) {
                    possibilities.push(fusion);
                }
            }
        }
        
        return possibilities;
    }

    getCuisineInfo(cuisineName) {
        return this.cuisines.get(cuisineName);
    }

    getTechniqueInfo(techniqueName) {
        return this.techniques.get(techniqueName);
    }

    getFlavorPairings(ingredient) {
        return this.flavorPairings.get(ingredient.toLowerCase()) || { pairs: [], strength: 'weak' };
    }

    suggestTechniques(ingredients, complexity = 'simple', timeLimit = 60) {
        const suitableTechniques = [];
        
        for (const [name, technique] of this.techniques) {
            if (technique.difficulty === complexity || complexity === 'any') {
                if (technique.timeRange[1] <= timeLimit || timeLimit === 0) {
                    const compatibility = this.assessTechniqueCompatibility(technique, ingredients);
                    if (compatibility > 0.5) {
                        suitableTechniques.push({
                            name,
                            ...technique,
                            compatibility
                        });
                    }
                }
            }
        }
        
        return suitableTechniques.sort((a, b) => b.compatibility - a.compatibility);
    }

    assessTechniqueCompatibility(technique, ingredients) {
        let score = 0.5; // base compatibility
        
        ingredients.forEach(ingredient => {
            const info = window.ingredientDatabase?.getIngredientInfo(ingredient);
            if (info) {
                if (technique.bestFor.includes(info.category)) {
                    score += 0.3;
                }
                if (technique.bestFor.some(category => ingredient.includes(category))) {
                    score += 0.2;
                }
            }
        });
        
        return Math.min(score, 1.0);
    }

    generateFusionConcept(ingredients, selectedCuisines, complexity = 'simple') {
        const analysis = window.ingredientDatabase?.analyzeFlavorProfile(ingredients);
        if (!analysis) return null;

        const primaryCuisine = selectedCuisines[0] || analysis.cuisines[0];
        const secondaryCuisine = selectedCuisines[1] || analysis.cuisines[1];
        
        const fusion = this.getFusionPossibilities([primaryCuisine, secondaryCuisine])[0];
        const primaryInfo = this.getCuisineInfo(primaryCuisine);
        const secondaryInfo = this.getCuisineInfo(secondaryCuisine);
        
        const techniques = this.suggestTechniques(ingredients, complexity, 0);
        const primaryTechnique = techniques[0];
        
        return {
            concept: {
                primary: primaryInfo,
                secondary: secondaryInfo,
                fusion: fusion,
                technique: primaryTechnique
            },
            flavorProfile: analysis,
            bridgeElements: fusion?.bridgeIngredients || [],
            estimatedTime: primaryTechnique?.timeRange[1] || 45,
            complexity: complexity
        };
    }

    createFlavorNarrative(concept, ingredients) {
        const { primary, secondary, fusion } = concept;
        
        const narratives = [
            `This ${primary?.displayName}-inspired dish gets a ${secondary?.displayName} twist`,
            `A fusion of ${primary?.signature} meets ${secondary?.signature}`,
            `${primary?.displayName} techniques enhanced with ${secondary?.displayName} flavors`,
            `Traditional ${primary?.displayName} ingredients reimagined through a ${secondary?.displayName} lens`
        ];
        
        const selectedNarrative = narratives[Math.floor(Math.random() * narratives.length)];
        
        const techniqueDescription = concept.technique ? 
            `, using ${concept.technique.description.toLowerCase()}` : '';
        
        return `${selectedNarrative}${techniqueDescription}. ${fusion?.examples?.[0] || 'A unique fusion creation'} energy with unexpected harmony.`;
    }

    generateCookingTips(concept, ingredients) {
        const tips = [];
        
        if (concept.technique) {
            tips.push(`${concept.technique.name}: ${concept.technique.flavorResult}`);
        }
        
        if (concept.primary) {
            tips.push(`${concept.primary.displayName} approach: ${concept.primary.signature}`);
        }
        
        if (concept.fusion) {
            concept.fusion.bridgeIngredients.forEach(ingredient => {
                if (ingredients.includes(ingredient)) {
                    tips.push(`${ingredient} acts as a bridge between cuisines`);
                }
            });
        }
        
        tips.push('Taste and adjust seasoning throughout cooking');
        tips.push('Let flavors meld for best results');
        
        return tips;
    }

    getAllCuisines() {
        return Array.from(this.cuisines.values());
    }

    getAllTechniques() {
        return Array.from(this.techniques.values());
    }

    getCuisineCompatibility(cuisine1, cuisine2) {
        const fusion = this.fusionRules.get(`${cuisine1}-${cuisine2}`) || 
                      this.fusionRules.get(`${cuisine2}-${cuisine1}`);
        
        return fusion ? {
            compatible: true,
            techniques: fusion.techniques,
            bridgeIngredients: fusion.bridgeIngredients,
            examples: fusion.examples
        } : {
            compatible: false,
            reason: 'No established fusion patterns found'
        };
    }

    exportKnowledge() {
        return {
            cuisines: Array.from(this.cuisines.entries()),
            techniques: Array.from(this.techniques.entries()),
            flavorPairings: Array.from(this.flavorPairings.entries()),
            cookingMethods: Array.from(this.cookingMethods.entries()),
            fusionRules: Array.from(this.fusionRules.entries()),
            metadata: {
                cuisineCount: this.cuisines.size,
                techniqueCount: this.techniques.size,
                fusionRuleCount: this.fusionRules.size,
                exportDate: new Date().toISOString()
            }
        };
    }
}

window.recipeKnowledge = new RecipeKnowledgeBase();