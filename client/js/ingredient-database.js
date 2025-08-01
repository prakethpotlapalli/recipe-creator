class IngredientDatabase {
    constructor() {
        this.ingredients = new Map();
        this.categories = new Map();
        this.flavorProfiles = new Map();
        
        this.initializeDatabase();
    }

    initializeDatabase() {
        const ingredientData = [
            // Proteins
            { name: 'chicken breast', category: 'protein', emoji: '🐔', flavor: ['savory', 'mild'], cuisine: ['universal'], season: 'all' },
            { name: 'chicken thighs', category: 'protein', emoji: '🍗', flavor: ['savory', 'rich'], cuisine: ['universal'], season: 'all' },
            { name: 'ground beef', category: 'protein', emoji: '🥩', flavor: ['savory', 'umami'], cuisine: ['american', 'mexican', 'italian'], season: 'all' },
            { name: 'salmon', category: 'protein', emoji: '🐟', flavor: ['rich', 'buttery'], cuisine: ['nordic', 'asian', 'mediterranean'], season: 'all' },
            { name: 'shrimp', category: 'protein', emoji: '🦐', flavor: ['sweet', 'briny'], cuisine: ['asian', 'mediterranean', 'cajun'], season: 'all' },
            { name: 'tofu', category: 'protein', emoji: '🥛', flavor: ['neutral', 'absorbent'], cuisine: ['asian', 'fusion'], season: 'all' },
            { name: 'eggs', category: 'protein', emoji: '🥚', flavor: ['rich', 'creamy'], cuisine: ['universal'], season: 'all' },
            { name: 'black beans', category: 'protein', emoji: '🫘', flavor: ['earthy', 'hearty'], cuisine: ['latin', 'southwestern'], season: 'all' },
            { name: 'lentils', category: 'protein', emoji: '🫛', flavor: ['earthy', 'nutty'], cuisine: ['indian', 'mediterranean', 'middle-eastern'], season: 'all' },
            { name: 'chickpeas', category: 'protein', emoji: '🫛', flavor: ['nutty', 'creamy'], cuisine: ['mediterranean', 'indian', 'middle-eastern'], season: 'all' },

            // Vegetables
            { name: 'onion', category: 'vegetable', emoji: '🧅', flavor: ['pungent', 'sweet'], cuisine: ['universal'], season: 'all' },
            { name: 'garlic', category: 'aromatic', emoji: '🧄', flavor: ['pungent', 'savory'], cuisine: ['universal'], season: 'all' },
            { name: 'bell pepper', category: 'vegetable', emoji: '🫑', flavor: ['sweet', 'crisp'], cuisine: ['mediterranean', 'latin', 'asian'], season: 'summer' },
            { name: 'tomato', category: 'vegetable', emoji: '🍅', flavor: ['acidic', 'umami'], cuisine: ['mediterranean', 'latin', 'indian'], season: 'summer' },
            { name: 'spinach', category: 'leafy-green', emoji: '🥬', flavor: ['earthy', 'mild'], cuisine: ['mediterranean', 'indian', 'universal'], season: 'spring' },
            { name: 'mushrooms', category: 'vegetable', emoji: '🍄', flavor: ['umami', 'earthy'], cuisine: ['universal'], season: 'fall' },
            { name: 'zucchini', category: 'vegetable', emoji: '🥒', flavor: ['mild', 'fresh'], cuisine: ['mediterranean', 'italian'], season: 'summer' },
            { name: 'broccoli', category: 'vegetable', emoji: '🥦', flavor: ['bitter', 'fresh'], cuisine: ['asian', 'western'], season: 'fall' },
            { name: 'carrots', category: 'vegetable', emoji: '🥕', flavor: ['sweet', 'earthy'], cuisine: ['universal'], season: 'fall' },
            { name: 'sweet potato', category: 'vegetable', emoji: '🍠', flavor: ['sweet', 'earthy'], cuisine: ['american', 'african', 'asian'], season: 'fall' },
            { name: 'cabbage', category: 'vegetable', emoji: '🥬', flavor: ['mild', 'crisp'], cuisine: ['asian', 'eastern-european'], season: 'winter' },
            { name: 'eggplant', category: 'vegetable', emoji: '🍆', flavor: ['mild', 'absorbent'], cuisine: ['mediterranean', 'middle-eastern', 'asian'], season: 'summer' },

            // Grains & Starches
            { name: 'rice', category: 'grain', emoji: '🍚', flavor: ['neutral', 'starchy'], cuisine: ['asian', 'latin', 'universal'], season: 'all' },
            { name: 'quinoa', category: 'grain', emoji: '🌾', flavor: ['nutty', 'earthy'], cuisine: ['latin', 'health-conscious'], season: 'all' },
            { name: 'pasta', category: 'grain', emoji: '🍝', flavor: ['neutral', 'starchy'], cuisine: ['italian', 'mediterranean'], season: 'all' },
            { name: 'bread', category: 'grain', emoji: '🍞', flavor: ['yeasty', 'comforting'], cuisine: ['universal'], season: 'all' },
            { name: 'potatoes', category: 'starch', emoji: '🥔', flavor: ['starchy', 'earthy'], cuisine: ['universal'], season: 'all' },
            { name: 'couscous', category: 'grain', emoji: '🌾', flavor: ['nutty', 'light'], cuisine: ['north-african', 'middle-eastern'], season: 'all' },
            { name: 'barley', category: 'grain', emoji: '🌾', flavor: ['nutty', 'chewy'], cuisine: ['eastern-european', 'middle-eastern'], season: 'all' },

            // Herbs & Spices
            { name: 'basil', category: 'herb', emoji: '🌿', flavor: ['aromatic', 'sweet'], cuisine: ['italian', 'thai', 'mediterranean'], season: 'summer' },
            { name: 'cilantro', category: 'herb', emoji: '🌿', flavor: ['citrusy', 'fresh'], cuisine: ['latin', 'asian', 'middle-eastern'], season: 'spring' },
            { name: 'parsley', category: 'herb', emoji: '🌿', flavor: ['fresh', 'grassy'], cuisine: ['mediterranean', 'middle-eastern'], season: 'spring' },
            { name: 'thyme', category: 'herb', emoji: '🌿', flavor: ['earthy', 'floral'], cuisine: ['mediterranean', 'french'], season: 'fall' },
            { name: 'rosemary', category: 'herb', emoji: '🌿', flavor: ['piney', 'aromatic'], cuisine: ['mediterranean', 'european'], season: 'winter' },
            { name: 'ginger', category: 'spice', emoji: '🫚', flavor: ['spicy', 'warm'], cuisine: ['asian', 'indian'], season: 'winter' },
            { name: 'turmeric', category: 'spice', emoji: '🟨', flavor: ['earthy', 'bitter'], cuisine: ['indian', 'middle-eastern'], season: 'all' },
            { name: 'cumin', category: 'spice', emoji: '🟤', flavor: ['earthy', 'warm'], cuisine: ['indian', 'middle-eastern', 'mexican'], season: 'all' },
            { name: 'paprika', category: 'spice', emoji: '🌶️', flavor: ['smoky', 'sweet'], cuisine: ['spanish', 'hungarian', 'middle-eastern'], season: 'all' },
            { name: 'chili powder', category: 'spice', emoji: '🌶️', flavor: ['spicy', 'smoky'], cuisine: ['mexican', 'indian', 'southwestern'], season: 'all' },

            // Condiments & Sauces
            { name: 'soy sauce', category: 'condiment', emoji: '🥢', flavor: ['umami', 'salty'], cuisine: ['asian'], season: 'all' },
            { name: 'olive oil', category: 'fat', emoji: '🫒', flavor: ['fruity', 'rich'], cuisine: ['mediterranean'], season: 'all' },
            { name: 'coconut milk', category: 'liquid', emoji: '🥥', flavor: ['rich', 'sweet'], cuisine: ['asian', 'tropical'], season: 'all' },
            { name: 'lemon', category: 'citrus', emoji: '🍋', flavor: ['acidic', 'bright'], cuisine: ['mediterranean', 'universal'], season: 'all' },
            { name: 'lime', category: 'citrus', emoji: '🍋', flavor: ['acidic', 'tart'], cuisine: ['latin', 'asian'], season: 'all' },
            { name: 'vinegar', category: 'acid', emoji: '🥃', flavor: ['acidic', 'sharp'], cuisine: ['universal'], season: 'all' },
            { name: 'honey', category: 'sweetener', emoji: '🍯', flavor: ['sweet', 'floral'], cuisine: ['universal'], season: 'all' },
            { name: 'sesame oil', category: 'fat', emoji: '🥢', flavor: ['nutty', 'aromatic'], cuisine: ['asian'], season: 'all' },
            { name: 'fish sauce', category: 'condiment', emoji: '🐟', flavor: ['umami', 'funky'], cuisine: ['southeast-asian'], season: 'all' },
            { name: 'miso paste', category: 'condiment', emoji: '🍲', flavor: ['umami', 'salty'], cuisine: ['japanese'], season: 'all' },

            // Dairy & Alternatives
            { name: 'cheese', category: 'dairy', emoji: '🧀', flavor: ['rich', 'savory'], cuisine: ['european', 'american'], season: 'all' },
            { name: 'yogurt', category: 'dairy', emoji: '🥛', flavor: ['tangy', 'creamy'], cuisine: ['mediterranean', 'indian'], season: 'all' },
            { name: 'butter', category: 'fat', emoji: '🧈', flavor: ['rich', 'creamy'], cuisine: ['european', 'american'], season: 'all' },
            { name: 'cream', category: 'dairy', emoji: '🥛', flavor: ['rich', 'smooth'], cuisine: ['european', 'indian'], season: 'all' },
            { name: 'coconut cream', category: 'alternative', emoji: '🥥', flavor: ['rich', 'tropical'], cuisine: ['asian', 'tropical'], season: 'all' },

            // Nuts & Seeds
            { name: 'almonds', category: 'nuts', emoji: '🥜', flavor: ['nutty', 'sweet'], cuisine: ['mediterranean', 'middle-eastern'], season: 'all' },
            { name: 'peanuts', category: 'nuts', emoji: '🥜', flavor: ['nutty', 'rich'], cuisine: ['african', 'asian', 'american'], season: 'all' },
            { name: 'sesame seeds', category: 'seeds', emoji: '🌰', flavor: ['nutty', 'toasty'], cuisine: ['asian', 'middle-eastern'], season: 'all' },
            { name: 'pine nuts', category: 'nuts', emoji: '🌰', flavor: ['buttery', 'delicate'], cuisine: ['mediterranean', 'italian'], season: 'all' },

            // Fruits
            { name: 'apple', category: 'fruit', emoji: '🍎', flavor: ['sweet', 'tart'], cuisine: ['universal'], season: 'fall' },
            { name: 'banana', category: 'fruit', emoji: '🍌', flavor: ['sweet', 'creamy'], cuisine: ['tropical', 'universal'], season: 'all' },
            { name: 'mango', category: 'fruit', emoji: '🥭', flavor: ['sweet', 'tropical'], cuisine: ['asian', 'latin', 'indian'], season: 'summer' },
            { name: 'pineapple', category: 'fruit', emoji: '🍍', flavor: ['sweet', 'acidic'], cuisine: ['tropical', 'asian'], season: 'summer' },
            { name: 'orange', category: 'citrus', emoji: '🍊', flavor: ['sweet', 'citrusy'], cuisine: ['universal'], season: 'winter' },
            { name: 'avocado', category: 'fruit', emoji: '🥑', flavor: ['rich', 'buttery'], cuisine: ['latin', 'california'], season: 'spring' },
            { name: 'strawberries', category: 'fruit', emoji: '🍓', flavor: ['sweet', 'tart'], cuisine: ['universal'], season: 'spring' },
            { name: 'blueberries', category: 'fruit', emoji: '🫐', flavor: ['sweet', 'tart'], cuisine: ['american', 'scandinavian'], season: 'summer' },
            { name: 'grapes', category: 'fruit', emoji: '🍇', flavor: ['sweet', 'juicy'], cuisine: ['mediterranean', 'universal'], season: 'fall' },
            { name: 'peach', category: 'fruit', emoji: '🍑', flavor: ['sweet', 'aromatic'], cuisine: ['american', 'mediterranean'], season: 'summer' },
            { name: 'pear', category: 'fruit', emoji: '🍐', flavor: ['sweet', 'delicate'], cuisine: ['european', 'universal'], season: 'fall' },
            { name: 'cherries', category: 'fruit', emoji: '🍒', flavor: ['sweet', 'tart'], cuisine: ['european', 'american'], season: 'summer' },
            { name: 'watermelon', category: 'fruit', emoji: '🍉', flavor: ['sweet', 'refreshing'], cuisine: ['universal'], season: 'summer' },
            { name: 'cantaloupe', category: 'fruit', emoji: '🍈', flavor: ['sweet', 'musky'], cuisine: ['mediterranean', 'middle-eastern'], season: 'summer' },
            { name: 'kiwi', category: 'fruit', emoji: '🥝', flavor: ['tart', 'tropical'], cuisine: ['asian', 'universal'], season: 'winter' },
            { name: 'pomegranate', category: 'fruit', emoji: '🫐', flavor: ['tart', 'sweet'], cuisine: ['middle-eastern', 'mediterranean'], season: 'fall' },
            { name: 'figs', category: 'fruit', emoji: '🫐', flavor: ['sweet', 'earthy'], cuisine: ['mediterranean', 'middle-eastern'], season: 'fall' },
            { name: 'dates', category: 'fruit', emoji: '🫐', flavor: ['sweet', 'rich'], cuisine: ['middle-eastern', 'north-african'], season: 'all' },
            { name: 'coconut', category: 'fruit', emoji: '🥥', flavor: ['sweet', 'nutty'], cuisine: ['tropical', 'asian'], season: 'all' },
            { name: 'passion fruit', category: 'fruit', emoji: '🫐', flavor: ['tart', 'tropical'], cuisine: ['latin', 'tropical'], season: 'summer' },
            { name: 'papaya', category: 'fruit', emoji: '🫐', flavor: ['sweet', 'tropical'], cuisine: ['latin', 'asian'], season: 'summer' },
            { name: 'dragon fruit', category: 'fruit', emoji: '🫐', flavor: ['mild', 'refreshing'], cuisine: ['asian', 'tropical'], season: 'summer' },

            // More Proteins
            { name: 'beef tenderloin', category: 'protein', emoji: '🥩', flavor: ['rich', 'buttery'], cuisine: ['french', 'american'], season: 'all' },
            { name: 'ribeye steak', category: 'protein', emoji: '🥩', flavor: ['rich', 'marbled'], cuisine: ['american', 'steakhouse'], season: 'all' },
            { name: 'pork tenderloin', category: 'protein', emoji: '🐷', flavor: ['mild', 'lean'], cuisine: ['american', 'european'], season: 'all' },
            { name: 'pork belly', category: 'protein', emoji: '🐷', flavor: ['rich', 'fatty'], cuisine: ['asian', 'korean'], season: 'all' },
            { name: 'lamb chops', category: 'protein', emoji: '🐑', flavor: ['gamey', 'rich'], cuisine: ['mediterranean', 'middle-eastern'], season: 'spring' },
            { name: 'duck breast', category: 'protein', emoji: '🦆', flavor: ['rich', 'gamey'], cuisine: ['french', 'asian'], season: 'fall' },
            { name: 'turkey breast', category: 'protein', emoji: '🦃', flavor: ['lean', 'mild'], cuisine: ['american', 'mediterranean'], season: 'fall' },
            { name: 'cod', category: 'protein', emoji: '🐟', flavor: ['mild', 'flaky'], cuisine: ['nordic', 'british'], season: 'winter' },
            { name: 'tuna', category: 'protein', emoji: '🐟', flavor: ['meaty', 'rich'], cuisine: ['japanese', 'mediterranean'], season: 'all' },
            { name: 'halibut', category: 'protein', emoji: '🐟', flavor: ['mild', 'firm'], cuisine: ['pacific', 'american'], season: 'summer' },
            { name: 'sea bass', category: 'protein', emoji: '🐟', flavor: ['delicate', 'buttery'], cuisine: ['mediterranean', 'asian'], season: 'all' },
            { name: 'mussels', category: 'protein', emoji: '🦪', flavor: ['briny', 'sweet'], cuisine: ['mediterranean', 'french'], season: 'fall' },
            { name: 'scallops', category: 'protein', emoji: '🦪', flavor: ['sweet', 'delicate'], cuisine: ['french', 'american'], season: 'all' },
            { name: 'crab', category: 'protein', emoji: '🦀', flavor: ['sweet', 'briny'], cuisine: ['american', 'asian'], season: 'summer' },
            { name: 'lobster', category: 'protein', emoji: '🦞', flavor: ['sweet', 'buttery'], cuisine: ['american', 'french'], season: 'summer' },
            { name: 'octopus', category: 'protein', emoji: '🐙', flavor: ['chewy', 'briny'], cuisine: ['mediterranean', 'japanese'], season: 'all' },
            { name: 'tempeh', category: 'protein', emoji: '🫘', flavor: ['nutty', 'fermented'], cuisine: ['indonesian', 'vegan'], season: 'all' },
            { name: 'seitan', category: 'protein', emoji: '🌾', flavor: ['meaty', 'chewy'], cuisine: ['asian', 'vegan'], season: 'all' },
            { name: 'quail', category: 'protein', emoji: '🐦', flavor: ['gamey', 'delicate'], cuisine: ['french', 'mediterranean'], season: 'fall' },
            { name: 'venison', category: 'protein', emoji: '🦌', flavor: ['gamey', 'lean'], cuisine: ['scandinavian', 'german'], season: 'fall' },

            // More Vegetables  
            { name: 'artichoke', category: 'vegetable', emoji: '🫐', flavor: ['nutty', 'earthy'], cuisine: ['mediterranean', 'italian'], season: 'spring' },
            { name: 'asparagus', category: 'vegetable', emoji: '🫐', flavor: ['grassy', 'nutty'], cuisine: ['european', 'american'], season: 'spring' },
            { name: 'brussels sprouts', category: 'vegetable', emoji: '🥬', flavor: ['nutty', 'bitter'], cuisine: ['northern-european'], season: 'fall' },
            { name: 'cauliflower', category: 'vegetable', emoji: '🥬', flavor: ['mild', 'nutty'], cuisine: ['universal'], season: 'fall' },
            { name: 'fennel', category: 'vegetable', emoji: '🫐', flavor: ['licorice', 'sweet'], cuisine: ['mediterranean', 'italian'], season: 'fall' },
            { name: 'kale', category: 'leafy-green', emoji: '🥬', flavor: ['earthy', 'bitter'], cuisine: ['health-conscious'], season: 'winter' },
            { name: 'arugula', category: 'leafy-green', emoji: '🥬', flavor: ['peppery', 'nutty'], cuisine: ['italian', 'mediterranean'], season: 'spring' },
            { name: 'bok choy', category: 'leafy-green', emoji: '🥬', flavor: ['mild', 'crisp'], cuisine: ['asian', 'chinese'], season: 'all' },
            { name: 'swiss chard', category: 'leafy-green', emoji: '🥬', flavor: ['earthy', 'slightly-bitter'], cuisine: ['mediterranean'], season: 'summer' },
            { name: 'collard greens', category: 'leafy-green', emoji: '🥬', flavor: ['earthy', 'bitter'], cuisine: ['southern-american', 'african'], season: 'winter' },
            { name: 'leeks', category: 'aromatic', emoji: '🧅', flavor: ['mild', 'oniony'], cuisine: ['french', 'european'], season: 'fall' },
            { name: 'shallots', category: 'aromatic', emoji: '🧅', flavor: ['sweet', 'mild'], cuisine: ['french', 'thai'], season: 'all' },
            { name: 'red onion', category: 'aromatic', emoji: '🧅', flavor: ['sharp', 'pungent'], cuisine: ['universal'], season: 'all' },
            { name: 'green onions', category: 'aromatic', emoji: '🧅', flavor: ['mild', 'fresh'], cuisine: ['asian', 'universal'], season: 'spring' },
            { name: 'celery', category: 'vegetable', emoji: '🫐', flavor: ['crisp', 'herbal'], cuisine: ['universal'], season: 'all' },
            { name: 'radishes', category: 'vegetable', emoji: '🫐', flavor: ['peppery', 'crisp'], cuisine: ['european', 'asian'], season: 'spring' },
            { name: 'turnips', category: 'vegetable', emoji: '🫐', flavor: ['peppery', 'earthy'], cuisine: ['northern-european'], season: 'fall' },
            { name: 'parsnips', category: 'vegetable', emoji: '🫐', flavor: ['sweet', 'nutty'], cuisine: ['british', 'northern-european'], season: 'winter' },
            { name: 'beets', category: 'vegetable', emoji: '🫐', flavor: ['earthy', 'sweet'], cuisine: ['eastern-european', 'scandinavian'], season: 'fall' },
            { name: 'butternut squash', category: 'vegetable', emoji: '🎃', flavor: ['sweet', 'nutty'], cuisine: ['american', 'mediterranean'], season: 'fall' },
            { name: 'acorn squash', category: 'vegetable', emoji: '🎃', flavor: ['sweet', 'nutty'], cuisine: ['american'], season: 'fall' },
            { name: 'delicata squash', category: 'vegetable', emoji: '🎃', flavor: ['sweet', 'creamy'], cuisine: ['american'], season: 'fall' },
            { name: 'kabocha squash', category: 'vegetable', emoji: '🎃', flavor: ['sweet', 'creamy'], cuisine: ['japanese'], season: 'fall' },
            { name: 'pumpkin', category: 'vegetable', emoji: '🎃', flavor: ['sweet', 'earthy'], cuisine: ['american', 'universal'], season: 'fall' },
            { name: 'corn', category: 'vegetable', emoji: '🌽', flavor: ['sweet', 'starchy'], cuisine: ['american', 'mexican'], season: 'summer' },
            { name: 'okra', category: 'vegetable', emoji: '🫐', flavor: ['mild', 'mucilaginous'], cuisine: ['southern-american', 'african'], season: 'summer' },
            { name: 'green beans', category: 'vegetable', emoji: '🫐', flavor: ['crisp', 'vegetal'], cuisine: ['universal'], season: 'summer' },
            { name: 'snow peas', category: 'vegetable', emoji: '🫐', flavor: ['sweet', 'crisp'], cuisine: ['asian'], season: 'spring' },
            { name: 'sugar snap peas', category: 'vegetable', emoji: '🫐', flavor: ['sweet', 'crunchy'], cuisine: ['american', 'asian'], season: 'spring' },

            // More Grains & Starches
            { name: 'wild rice', category: 'grain', emoji: '🌾', flavor: ['nutty', 'chewy'], cuisine: ['native-american', 'minnesota'], season: 'all' },
            { name: 'brown rice', category: 'grain', emoji: '🌾', flavor: ['nutty', 'hearty'], cuisine: ['universal'], season: 'all' },
            { name: 'jasmine rice', category: 'grain', emoji: '🌾', flavor: ['aromatic', 'floral'], cuisine: ['thai', 'asian'], season: 'all' },
            { name: 'basmati rice', category: 'grain', emoji: '🌾', flavor: ['aromatic', 'nutty'], cuisine: ['indian', 'middle-eastern'], season: 'all' },
            { name: 'risotto rice', category: 'grain', emoji: '🌾', flavor: ['creamy', 'starchy'], cuisine: ['italian'], season: 'all' },
            { name: 'farro', category: 'grain', emoji: '🌾', flavor: ['nutty', 'chewy'], cuisine: ['italian', 'mediterranean'], season: 'all' },
            { name: 'bulgur', category: 'grain', emoji: '🌾', flavor: ['nutty', 'earthy'], cuisine: ['middle-eastern', 'turkish'], season: 'all' },
            { name: 'freekeh', category: 'grain', emoji: '🌾', flavor: ['smoky', 'nutty'], cuisine: ['middle-eastern'], season: 'all' },
            { name: 'millet', category: 'grain', emoji: '🌾', flavor: ['mild', 'nutty'], cuisine: ['african', 'indian'], season: 'all' },
            { name: 'amaranth', category: 'grain', emoji: '🌾', flavor: ['nutty', 'earthy'], cuisine: ['central-american'], season: 'all' },
            { name: 'teff', category: 'grain', emoji: '🌾', flavor: ['nutty', 'molasses'], cuisine: ['ethiopian'], season: 'all' },
            { name: 'buckwheat', category: 'grain', emoji: '🌾', flavor: ['earthy', 'nutty'], cuisine: ['eastern-european', 'japanese'], season: 'all' },
            { name: 'polenta', category: 'grain', emoji: '🌽', flavor: ['corny', 'creamy'], cuisine: ['italian'], season: 'all' },
            { name: 'oats', category: 'grain', emoji: '🌾', flavor: ['hearty', 'nutty'], cuisine: ['scottish', 'universal'], season: 'all' },
            { name: 'sweet potato noodles', category: 'starch', emoji: '🍠', flavor: ['sweet', 'chewy'], cuisine: ['korean'], season: 'all' },
            { name: 'plantains', category: 'starch', emoji: '🍌', flavor: ['starchy', 'sweet'], cuisine: ['caribbean', 'african'], season: 'all' },
            { name: 'yuca', category: 'starch', emoji: '🫐', flavor: ['starchy', 'nutty'], cuisine: ['latin', 'african'], season: 'all' },
            { name: 'taro', category: 'starch', emoji: '🫐', flavor: ['starchy', 'nutty'], cuisine: ['asian', 'pacific'], season: 'all' },

            // More Herbs & Spices
            { name: 'oregano', category: 'herb', emoji: '🌿', flavor: ['earthy', 'pungent'], cuisine: ['italian', 'greek'], season: 'summer' },
            { name: 'sage', category: 'herb', emoji: '🌿', flavor: ['earthy', 'piney'], cuisine: ['italian', 'british'], season: 'fall' },
            { name: 'mint', category: 'herb', emoji: '🌿', flavor: ['cool', 'refreshing'], cuisine: ['middle-eastern', 'moroccan'], season: 'summer' },
            { name: 'dill', category: 'herb', emoji: '🌿', flavor: ['fresh', 'tangy'], cuisine: ['scandinavian', 'eastern-european'], season: 'summer' },
            { name: 'tarragon', category: 'herb', emoji: '🌿', flavor: ['anise', 'peppery'], cuisine: ['french'], season: 'spring' },
            { name: 'chives', category: 'herb', emoji: '🌿', flavor: ['mild', 'oniony'], cuisine: ['french', 'universal'], season: 'spring' },
            { name: 'lemongrass', category: 'herb', emoji: '🌿', flavor: ['citrusy', 'herbal'], cuisine: ['thai', 'vietnamese'], season: 'all' },
            { name: 'thai basil', category: 'herb', emoji: '🌿', flavor: ['anise', 'spicy'], cuisine: ['thai', 'vietnamese'], season: 'summer' },
            { name: 'curry leaves', category: 'herb', emoji: '🌿', flavor: ['citrusy', 'nutty'], cuisine: ['indian', 'sri-lankan'], season: 'all' },
            { name: 'bay leaves', category: 'herb', emoji: '🌿', flavor: ['earthy', 'floral'], cuisine: ['mediterranean', 'universal'], season: 'all' },
            { name: 'cardamom', category: 'spice', emoji: '🫐', flavor: ['sweet', 'floral'], cuisine: ['indian', 'scandinavian'], season: 'all' },
            { name: 'cinnamon', category: 'spice', emoji: '🫐', flavor: ['sweet', 'warm'], cuisine: ['universal'], season: 'fall' },
            { name: 'cloves', category: 'spice', emoji: '🫐', flavor: ['warm', 'numbing'], cuisine: ['indian', 'indonesian'], season: 'winter' },
            { name: 'nutmeg', category: 'spice', emoji: '🫐', flavor: ['warm', 'sweet'], cuisine: ['european', 'middle-eastern'], season: 'fall' },
            { name: 'allspice', category: 'spice', emoji: '🫐', flavor: ['warm', 'complex'], cuisine: ['caribbean', 'middle-eastern'], season: 'fall' },
            { name: 'star anise', category: 'spice', emoji: '⭐', flavor: ['licorice', 'sweet'], cuisine: ['chinese', 'vietnamese'], season: 'winter' },
            { name: 'fennel seeds', category: 'spice', emoji: '🫐', flavor: ['licorice', 'sweet'], cuisine: ['indian', 'italian'], season: 'all' },
            { name: 'coriander seeds', category: 'spice', emoji: '🫐', flavor: ['citrusy', 'nutty'], cuisine: ['indian', 'middle-eastern'], season: 'all' },
            { name: 'mustard seeds', category: 'spice', emoji: '🫐', flavor: ['pungent', 'nutty'], cuisine: ['indian', 'german'], season: 'all' },
            { name: 'fenugreek', category: 'spice', emoji: '🫐', flavor: ['maple', 'bitter'], cuisine: ['indian', 'middle-eastern'], season: 'all' },
            { name: 'sumac', category: 'spice', emoji: '🫐', flavor: ['tart', 'lemony'], cuisine: ['middle-eastern', 'turkish'], season: 'all' },
            { name: 'za\'atar', category: 'spice', emoji: '🫐', flavor: ['herbal', 'tangy'], cuisine: ['middle-eastern'], season: 'all' },
            { name: 'harissa', category: 'spice', emoji: '🌶️', flavor: ['spicy', 'smoky'], cuisine: ['north-african'], season: 'all' },
            { name: 'ras el hanout', category: 'spice', emoji: '🫐', flavor: ['complex', 'warm'], cuisine: ['moroccan'], season: 'all' },
            { name: 'garam masala', category: 'spice', emoji: '🫐', flavor: ['warm', 'complex'], cuisine: ['indian'], season: 'all' },
            { name: 'chinese five spice', category: 'spice', emoji: '🫐', flavor: ['sweet', 'warm'], cuisine: ['chinese'], season: 'all' },
            { name: 'berbere', category: 'spice', emoji: '🌶️', flavor: ['spicy', 'complex'], cuisine: ['ethiopian'], season: 'all' },
            { name: 'smoked paprika', category: 'spice', emoji: '🌶️', flavor: ['smoky', 'sweet'], cuisine: ['spanish'], season: 'all' },
            { name: 'chipotle', category: 'spice', emoji: '🌶️', flavor: ['smoky', 'spicy'], cuisine: ['mexican'], season: 'all' },
            { name: 'ancho chili', category: 'spice', emoji: '🌶️', flavor: ['sweet', 'mild'], cuisine: ['mexican'], season: 'all' },
            { name: 'cayenne', category: 'spice', emoji: '🌶️', flavor: ['spicy', 'hot'], cuisine: ['cajun', 'universal'], season: 'all' },
            { name: 'red pepper flakes', category: 'spice', emoji: '🌶️', flavor: ['spicy', 'hot'], cuisine: ['italian', 'universal'], season: 'all' },

            // Specialty & International
            { name: 'kimchi', category: 'fermented', emoji: '🥬', flavor: ['spicy', 'sour'], cuisine: ['korean'], season: 'all' },
            { name: 'sauerkraut', category: 'fermented', emoji: '🥬', flavor: ['sour', 'tangy'], cuisine: ['german', 'eastern-european'], season: 'all' },
            { name: 'miso white', category: 'condiment', emoji: '🍲', flavor: ['sweet', 'umami'], cuisine: ['japanese'], season: 'all' },
            { name: 'miso red', category: 'condiment', emoji: '🍲', flavor: ['rich', 'umami'], cuisine: ['japanese'], season: 'all' },
            { name: 'tahini', category: 'condiment', emoji: '🫐', flavor: ['nutty', 'creamy'], cuisine: ['middle-eastern'], season: 'all' },
            { name: 'pomegranate molasses', category: 'condiment', emoji: '🫐', flavor: ['tart', 'sweet'], cuisine: ['middle-eastern'], season: 'all' },
            { name: 'tamarind paste', category: 'condiment', emoji: '🫐', flavor: ['sour', 'fruity'], cuisine: ['thai', 'indian'], session: 'all' },
            { name: 'rice wine vinegar', category: 'acid', emoji: '🍶', flavor: ['mild', 'clean'], cuisine: ['asian'], season: 'all' },
            { name: 'sherry vinegar', category: 'acid', emoji: '🍷', flavor: ['complex', 'nutty'], cuisine: ['spanish'], season: 'all' },
            { name: 'balsamic vinegar', category: 'acid', emoji: '🍇', flavor: ['sweet', 'complex'], cuisine: ['italian'], season: 'all' },
            { name: 'champagne vinegar', category: 'acid', emoji: '🥂', flavor: ['delicate', 'bright'], cuisine: ['french'], season: 'all' },
            { name: 'yuzu', category: 'citrus', emoji: '🍋', flavor: ['floral', 'tart'], cuisine: ['japanese'], season: 'winter' },
            { name: 'meyer lemon', category: 'citrus', emoji: '🍋', flavor: ['sweet', 'floral'], cuisine: ['california'], season: 'winter' },
            { name: 'blood orange', category: 'citrus', emoji: '🍊', flavor: ['berry', 'citrus'], cuisine: ['sicilian'], season: 'winter' },
            { name: 'grapefruit', category: 'citrus', emoji: '🫐', flavor: ['bitter', 'tart'], cuisine: ['american'], season: 'winter' }
        ];

        ingredientData.forEach(ingredient => {
            this.ingredients.set(ingredient.name.toLowerCase(), ingredient);
            
            if (!this.categories.has(ingredient.category)) {
                this.categories.set(ingredient.category, []);
            }
            this.categories.get(ingredient.category).push(ingredient.name);

            ingredient.flavor.forEach(flavor => {
                if (!this.flavorProfiles.has(flavor)) {
                    this.flavorProfiles.set(flavor, []);
                }
                this.flavorProfiles.get(flavor).push(ingredient.name);
            });
        });
    }

    searchIngredients(query) {
        if (!query || query.length < 2) return [];
        
        const queryLower = query.toLowerCase();
        const results = [];

        for (const [name, ingredient] of this.ingredients) {
            if (name.includes(queryLower)) {
                const score = this.calculateRelevanceScore(name, queryLower);
                results.push({ ...ingredient, score });
            }
        }

        return results
            .sort((a, b) => b.score - a.score)
            .slice(0, 8);
    }

    calculateRelevanceScore(name, query) {
        if (name === query) return 100;
        if (name.startsWith(query)) return 90;
        
        const words = name.split(' ');
        if (words.some(word => word.startsWith(query))) return 80;
        
        if (name.includes(query)) return 70;
        
        return 50;
    }

    getIngredientInfo(name) {
        return this.ingredients.get(name.toLowerCase());
    }

    getIngredientsByCategory(category) {
        return this.categories.get(category) || [];
    }

    getIngredientsByFlavor(flavor) {
        return this.flavorProfiles.get(flavor) || [];
    }

    getComplementaryIngredients(ingredientName) {
        const ingredient = this.getIngredientInfo(ingredientName);
        if (!ingredient) return [];

        const complementary = [];
        
        ingredient.cuisine.forEach(cuisine => {
            for (const [name, ing] of this.ingredients) {
                if (name !== ingredientName && ing.cuisine.includes(cuisine)) {
                    complementary.push(ing);
                }
            }
        });

        return complementary.slice(0, 10);
    }

    getSeasonalIngredients(season = null) {
        const currentSeason = season || this.getCurrentSeason();
        const seasonal = [];

        for (const [name, ingredient] of this.ingredients) {
            if (ingredient.season === 'all' || ingredient.season === currentSeason) {
                seasonal.push(ingredient);
            }
        }

        return seasonal;
    }

    getCurrentSeason() {
        const month = new Date().getMonth();
        if (month >= 2 && month <= 4) return 'spring';
        if (month >= 5 && month <= 7) return 'summer';
        if (month >= 8 && month <= 10) return 'fall';
        return 'winter';
    }

    validateIngredient(name) {
        return this.ingredients.has(name.toLowerCase());
    }

    getRandomIngredients(count = 5, category = null) {
        let pool = Array.from(this.ingredients.values());
        
        if (category) {
            pool = pool.filter(ing => ing.category === category);
        }
        
        const shuffled = pool.sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    analyzeFlavorProfile(ingredientNames) {
        const flavorCounts = new Map();
        const cuisineCounts = new Map();
        const categories = new Set();

        ingredientNames.forEach(name => {
            const ingredient = this.getIngredientInfo(name);
            if (ingredient) {
                categories.add(ingredient.category);
                
                ingredient.flavor.forEach(flavor => {
                    flavorCounts.set(flavor, (flavorCounts.get(flavor) || 0) + 1);
                });
                
                ingredient.cuisine.forEach(cuisine => {
                    cuisineCounts.set(cuisine, (cuisineCounts.get(cuisine) || 0) + 1);
                });
            }
        });

        const dominantFlavors = Array.from(flavorCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([flavor]) => flavor);

        const dominantCuisines = Array.from(cuisineCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([cuisine]) => cuisine);

        return {
            flavors: dominantFlavors,
            cuisines: dominantCuisines,
            categories: Array.from(categories),
            balance: this.assessFlavorBalance(flavorCounts),
            complexity: ingredientNames.length
        };
    }

    assessFlavorBalance(flavorCounts) {
        const flavors = Array.from(flavorCounts.keys());
        let balance = 'balanced';
        
        if (flavors.includes('spicy') && flavorCounts.get('spicy') > 2) {
            balance = 'spicy';
        } else if (flavors.includes('sweet') && flavorCounts.get('sweet') > 2) {
            balance = 'sweet';
        } else if (flavors.includes('acidic') && flavorCounts.get('acidic') > 2) {
            balance = 'acidic';
        } else if (flavors.includes('umami') && flavorCounts.get('umami') > 2) {
            balance = 'savory';
        }
        
        return balance;
    }

    suggestMissingElements(ingredientNames) {
        const analysis = this.analyzeFlavorProfile(ingredientNames);
        const suggestions = [];

        if (!analysis.categories.includes('protein')) {
            suggestions.push({
                type: 'protein',
                reason: 'Add protein for a complete meal',
                options: this.getRandomIngredients(3, 'protein').map(ing => ing.name)
            });
        }

        if (!analysis.categories.includes('vegetable')) {
            suggestions.push({
                type: 'vegetable',
                reason: 'Add vegetables for nutrition and texture',
                options: this.getRandomIngredients(3, 'vegetable').map(ing => ing.name)
            });
        }

        if (!analysis.flavors.includes('acidic')) {
            suggestions.push({
                type: 'acid',
                reason: 'Add brightness with citrus or vinegar',
                options: ['lemon', 'lime', 'vinegar']
            });
        }

        if (!analysis.categories.includes('herb') && !analysis.categories.includes('spice')) {
            suggestions.push({
                type: 'seasoning',
                reason: 'Add herbs or spices for flavor depth',
                options: this.getRandomIngredients(3, 'herb').map(ing => ing.name)
            });
        }

        return suggestions;
    }

    getAllCategories() {
        return Array.from(this.categories.keys());
    }

    getAllFlavors() {
        return Array.from(this.flavorProfiles.keys());
    }

    getIngredientCount() {
        return this.ingredients.size;
    }

    exportDatabase() {
        return {
            ingredients: Array.from(this.ingredients.entries()),
            categories: Array.from(this.categories.entries()),
            flavorProfiles: Array.from(this.flavorProfiles.entries()),
            metadata: {
                ingredientCount: this.ingredients.size,
                categoryCount: this.categories.size,
                flavorCount: this.flavorProfiles.size,
                exportDate: new Date().toISOString()
            }
        };
    }
}

window.ingredientDatabase = new IngredientDatabase();