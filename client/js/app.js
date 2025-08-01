class FlavorProphetApp {
    constructor() {
        this.selectedIngredients = [];
        this.isGenerating = false;
        
        this.elements = {
            ingredientInput: document.getElementById('ingredientInput'),
            addButton: document.getElementById('addIngredient'),
            suggestionsContainer: document.getElementById('ingredientSuggestions'),
            selectedContainer: document.getElementById('selectedIngredients'),
            generateButton: document.getElementById('generateRecipe'),
            btnText: document.querySelector('.btn-text'),
            btnLoader: document.querySelector('.btn-loader')
        };
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateGenerateButton();
        
        if (window.mutationVisualizer) {
            window.mutationVisualizer.init();
        }
        
        console.log('🔮 Flavor Prophet initialized successfully!');
    }

    bindEvents() {
        // Ingredient input events
        this.elements.ingredientInput.addEventListener('input', (e) => {
            this.handleIngredientSearch(e.target.value);
        });

        this.elements.ingredientInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addIngredient();
            }
        });

        this.elements.addButton.addEventListener('click', () => {
            this.addIngredient();
        });

        // Generate recipe button
        this.elements.generateButton.addEventListener('click', () => {
            this.generateRecipe();
        });

        // Close suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.ingredient-input-container') && 
                !e.target.closest('.ingredient-suggestions')) {
                this.hideSuggestions();
            }
        });

        // Form submission prevention
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
                e.preventDefault();
            }
        });
    }

    handleIngredientSearch(query) {
        if (!window.ingredientDatabase) {
            console.error('Ingredient database not loaded');
            return;
        }

        if (!query || query.length < 2) {
            this.hideSuggestions();
            return;
        }

        const suggestions = window.ingredientDatabase.searchIngredients(query);
        this.displaySuggestions(suggestions);
    }

    displaySuggestions(suggestions) {
        const container = this.elements.suggestionsContainer;
        
        if (suggestions.length === 0) {
            this.hideSuggestions();
            return;
        }

        container.innerHTML = suggestions.map(ingredient => `
            <div class="suggestion-item" data-ingredient="${ingredient.name}">
                <span class="ingredient-emoji">${ingredient.emoji}</span>
                <span class="ingredient-name">${ingredient.name}</span>
                <span class="ingredient-category">(${ingredient.category})</span>
            </div>
        `).join('');

        // Bind click events to suggestions
        container.querySelectorAll('.suggestion-item').forEach(item => {
            item.addEventListener('click', () => {
                const ingredientName = item.dataset.ingredient;
                this.addIngredientByName(ingredientName);
                this.hideSuggestions();
            });
        });

        container.classList.add('visible');
    }

    hideSuggestions() {
        this.elements.suggestionsContainer.classList.remove('visible');
    }

    addIngredient() {
        const input = this.elements.ingredientInput;
        const ingredientName = input.value.trim().toLowerCase();
        
        if (!ingredientName) return;
        
        this.addIngredientByName(ingredientName);
        input.value = '';
        this.hideSuggestions();
    }

    addIngredientByName(ingredientName) {
        if (!window.ingredientDatabase) {
            this.showError('Ingredient database not available');
            return;
        }

        // Check if ingredient exists in database
        const ingredientInfo = window.ingredientDatabase.getIngredientInfo(ingredientName);
        if (!ingredientInfo) {
            this.showError(`"${ingredientName}" is not in our ingredient database. Try something else!`);
            return;
        }

        // Check if already added
        if (this.selectedIngredients.includes(ingredientName)) {
            this.showError(`"${ingredientName}" is already in your recipe!`);
            return;
        }

        // Add to selected ingredients
        this.selectedIngredients.push(ingredientName);
        this.updateSelectedIngredients();
        this.updateGenerateButton();
        
        console.log('Added ingredient:', ingredientName);
    }

    removeIngredient(ingredientName) {
        this.selectedIngredients = this.selectedIngredients.filter(
            ingredient => ingredient !== ingredientName
        );
        this.updateSelectedIngredients();
        this.updateGenerateButton();
    }

    updateSelectedIngredients() {
        const container = this.elements.selectedContainer;
        
        if (this.selectedIngredients.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">🍳</span>
                    <p>Start adding ingredients to create magical recipes!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.selectedIngredients.map(ingredientName => {
            const info = window.ingredientDatabase.getIngredientInfo(ingredientName);
            return `
                <div class="ingredient-chip">
                    <span class="ingredient-emoji">${info.emoji}</span>
                    <span class="ingredient-name">${ingredientName}</span>
                    <button class="remove-btn" data-ingredient="${ingredientName}">×</button>
                </div>
            `;
        }).join('');

        // Bind remove events
        container.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const ingredientName = btn.dataset.ingredient;
                this.removeIngredient(ingredientName);
            });
        });
    }

    updateGenerateButton() {
        const hasIngredients = this.selectedIngredients.length >= 2;
        this.elements.generateButton.disabled = !hasIngredients || this.isGenerating;
        
        if (!hasIngredients) {
            this.elements.btnText.textContent = `✨ Add ${2 - this.selectedIngredients.length} more ingredient${this.selectedIngredients.length === 1 ? '' : 's'}`;
        } else {
            this.elements.btnText.textContent = '✨ Mutate Recipe';
        }
    }

    async generateRecipe() {
        if (this.isGenerating || this.selectedIngredients.length < 2) return;
        
        this.isGenerating = true;
        this.elements.generateButton.disabled = true;
        this.elements.btnText.style.display = 'none';
        this.elements.btnLoader.classList.remove('hidden');

        try {
            // Get user preferences
            const preferences = this.getUserPreferences();
            
            // Start mutation visualization
            if (window.mutationVisualizer) {
                window.mutationVisualizer.visualizeMutation(async () => {
                    try {
                        // Generate the recipe
                        const recipe = await window.fusionEngine.generateRecipe(
                            this.selectedIngredients, 
                            preferences
                        );
                        
                        // Display the recipe
                        window.mutationVisualizer.displayRecipe(recipe);
                        
                        console.log('Generated recipe:', recipe);
                    } catch (error) {
                        console.error('Recipe generation failed:', error);
                        window.mutationVisualizer.showError(
                            error.message || 'Failed to generate recipe. Please try again!'
                        );
                    } finally {
                        this.resetGenerateButton();
                    }
                });
            } else {
                throw new Error('Mutation visualizer not available');
            }

        } catch (error) {
            console.error('Recipe generation error:', error);
            this.showError(error.message || 'Failed to generate recipe. Please try again!');
            this.resetGenerateButton();
        }
    }

    getUserPreferences() {
        const preferences = {
            cuisines: {},
            dietary: {},
            complexity: 'simple'
        };

        // Get cuisine preferences
        document.querySelectorAll('.cuisine-tag input[type="checkbox"]').forEach(input => {
            preferences.cuisines[input.value] = input.checked;
        });

        // Get dietary preferences
        document.querySelectorAll('.dietary-tag input[type="checkbox"]').forEach(input => {
            preferences.dietary[input.value] = input.checked;
        });

        // Get complexity
        const complexityInput = document.querySelector('input[name="complexity"]:checked');
        if (complexityInput) {
            preferences.complexity = complexityInput.value;
        }

        return preferences;
    }

    resetGenerateButton() {
        this.isGenerating = false;
        this.elements.btnText.style.display = 'inline';
        this.elements.btnLoader.classList.add('hidden');
        this.updateGenerateButton();
    }

    showError(message) {
        // Create a temporary error notification
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.textContent = message;
        
        // Style the error notification
        Object.assign(errorDiv.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: 'var(--danger-color)',
            color: 'white',
            padding: '15px 20px',
            borderRadius: '8px',
            boxShadow: 'var(--shadow-lg)',
            zIndex: '1000',
            maxWidth: '400px',
            fontSize: '0.9rem',
            fontWeight: '500'
        });
        
        document.body.appendChild(errorDiv);
        
        // Remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                document.body.removeChild(errorDiv);
            }
        }, 5000);
        
        console.error('App Error:', message);
    }

    showSuccess(message) {
        // Create a temporary success notification
        const successDiv = document.createElement('div');
        successDiv.className = 'success-notification';
        successDiv.textContent = message;
        
        // Style the success notification
        Object.assign(successDiv.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: 'var(--success-color)',
            color: 'white',
            padding: '15px 20px',
            borderRadius: '8px',
            boxShadow: 'var(--shadow-lg)',
            zIndex: '1000',
            maxWidth: '400px',
            fontSize: '0.9rem',
            fontWeight: '500'
        });
        
        document.body.appendChild(successDiv);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (successDiv.parentNode) {
                document.body.removeChild(successDiv);
            }
        }, 3000);
    }

    // Utility methods
    clearAllIngredients() {
        this.selectedIngredients = [];
        this.updateSelectedIngredients();
        this.updateGenerateButton();
    }

    getRandomIngredients(count = 5) {
        if (!window.ingredientDatabase) return;
        
        const randomIngredients = window.ingredientDatabase.getRandomIngredients(count);
        randomIngredients.forEach(ingredient => {
            this.addIngredientByName(ingredient.name);
        });
        
        this.showSuccess(`Added ${randomIngredients.length} random ingredients!`);
    }

    exportRecipe(recipe, format = 'json') {
        if (!window.fusionEngine || !recipe) {
            this.showError('No recipe to export');
            return;
        }
        
        try {
            const exported = window.fusionEngine.exportRecipe(recipe, format);
            
            // Create download
            const blob = new Blob([exported], { 
                type: format === 'json' ? 'application/json' : 'text/plain' 
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${recipe.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${format}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showSuccess(`Recipe exported as ${format.toUpperCase()}!`);
        } catch (error) {
            this.showError(`Export failed: ${error.message}`);
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.flavorProphetApp = new FlavorProphetApp();
});

// Add some global utility functions for debugging/development
window.debugApp = {
    addRandomIngredients: (count = 5) => {
        if (window.flavorProphetApp) {
            window.flavorProphetApp.getRandomIngredients(count);
        }
    },
    clearIngredients: () => {
        if (window.flavorProphetApp) {
            window.flavorProphetApp.clearAllIngredients();
        }
    },
    getAppState: () => {
        if (window.flavorProphetApp) {
            return {
                selectedIngredients: window.flavorProphetApp.selectedIngredients,
                isGenerating: window.flavorProphetApp.isGenerating
            };
        }
    }
};