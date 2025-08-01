class MutationVisualizer {
    constructor() {
        this.steps = [
            { id: 'analyze', duration: 1500 },
            { id: 'fusion', duration: 2000 },
            { id: 'techniques', duration: 1800 },
            { id: 'recipe', duration: 2500 }
        ];
    }

    async visualizeMutation(onComplete) {
        const processElement = document.getElementById('mutationProcess');
        const recipeResultElement = document.getElementById('recipeResult');
        
        processElement.style.display = 'block';
        recipeResultElement.style.display = 'none';
        
        this.resetSteps();
        
        for (let i = 0; i < this.steps.length; i++) {
            const step = this.steps[i];
            await this.animateStep(step, i === this.steps.length - 1);
        }
        
        setTimeout(() => {
            processElement.style.display = 'none';
            recipeResultElement.style.display = 'block';
            recipeResultElement.classList.add('fade-in-up');
            if (onComplete) onComplete();
        }, 500);
    }

    async animateStep(step, isLast) {
        const stepElement = document.querySelector(`.mutation-step[data-step="${step.id}"]`);
        const statusElement = stepElement.querySelector('.step-status');
        
        stepElement.classList.add('active');
        statusElement.textContent = '⚡';
        statusElement.classList.add('pulse');
        
        await this.delay(step.duration);
        
        stepElement.classList.remove('active');
        stepElement.classList.add('completed');
        statusElement.textContent = '✅';
        statusElement.classList.remove('pulse');
        
        if (!isLast) {
            await this.delay(300);
        }
    }

    resetSteps() {
        const steps = document.querySelectorAll('.mutation-step');
        steps.forEach(step => {
            step.classList.remove('active', 'completed');
            const status = step.querySelector('.step-status');
            status.textContent = '⏳';
            status.classList.remove('pulse');
        });
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    displayRecipe(recipe) {
        const resultElement = document.getElementById('recipeResult');
        
        resultElement.innerHTML = `
            <div class="recipe-header">
                <h2 class="recipe-title">${recipe.name}</h2>
                <p class="recipe-subtitle">${recipe.subtitle}</p>
                <div class="recipe-meta">
                    <span>🍽️ Serves ${recipe.servings}</span>
                    <span>⏱️ ${recipe.totalTime} minutes</span>
                    <span>👨‍🍳 ${this.capitalize(recipe.difficulty)}</span>
                    <span>🌍 ${recipe.cuisine}</span>
                </div>
            </div>
            
            <div class="recipe-body">
                <div class="recipe-section">
                    <h3>🥘 Ingredients</h3>
                    <div class="ingredients-grid">
                        ${recipe.ingredients.map(group => `
                            <div class="ingredient-group">
                                <h4>${group.category}</h4>
                                <ul class="ingredient-list">
                                    ${group.items.map(item => `<li>${item}</li>`).join('')}
                                </ul>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="recipe-section">
                    <h3>👨‍🍳 Instructions</h3>
                    <ol class="instructions-list">
                        ${recipe.instructions.map(instruction => `<li>${instruction}</li>`).join('')}
                    </ol>
                </div>
                
                ${recipe.tips && recipe.tips.length > 0 ? `
                    <div class="recipe-tips">
                        <h4>💡 Chef's Tips</h4>
                        <ul>
                            ${recipe.tips.map(tip => `<li>${tip}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
                
                <div class="recipe-section">
                    <h3>📊 Nutrition (per serving)</h3>
                    <div class="nutrition-info">
                        <span>🔥 ${recipe.nutrition.calories} calories</span>
                        <span>🥩 ${recipe.nutrition.protein}g protein</span>
                        <span>🍞 ${recipe.nutrition.carbohydrates}g carbs</span>
                        <span>🥑 ${recipe.nutrition.fat}g fat</span>
                    </div>
                    <p class="nutrition-disclaimer">${recipe.nutrition.disclaimer}</p>
                </div>
                
                <div class="recipe-section">
                    <h3>🎨 Plating & Presentation ${recipe.metadata?.aiEnhanced ? '🤖' : ''}</h3>
                    <div class="plating-info">
                        <p><strong>Style:</strong> ${this.capitalize(recipe.plating.style)}</p>
                        <p><strong>Description:</strong> ${recipe.plating.description}</p>
                        ${recipe.plating.flavorNotes ? `<p><strong>Flavor Journey:</strong> ${recipe.plating.flavorNotes}</p>` : ''}
                        <ul class="plating-tips">
                            ${(recipe.plating.ideas || recipe.plating.tips).map(tip => `<li>${tip}</li>`).join('')}
                        </ul>
                        <p><strong>Serving Temperature:</strong> ${this.capitalize(recipe.plating.servingTemp)}</p>
                        <p><strong>Garnish:</strong> ${recipe.plating.garnish}</p>
                    </div>
                </div>
                
                ${recipe.metadata?.aiEnhanced ? `
                    <div class="recipe-section ai-enhanced-section">
                        <h3>🤖 AI Enhancement Applied</h3>
                        <div class="ai-enhancement-info">
                            <p>This recipe has been enhanced with Google Gemini AI for:</p>
                            <ul class="ai-enhancement-list">
                                <li>✨ Creative naming and descriptions</li>
                                <li>👨‍🍳 Professional cooking techniques</li>
                                <li>🎨 Artistic plating suggestions</li>
                                <li>📖 Enhanced flavor narratives</li>
                            </ul>
                            ${recipe.metadata.aiSuggestions && recipe.metadata.aiSuggestions.length > 0 ? `
                                <div class="ai-suggestions">
                                    <h4>💡 AI Suggestions:</h4>
                                    <ul>
                                        ${recipe.metadata.aiSuggestions.map(suggestion => `<li>${suggestion}</li>`).join('')}
                                    </ul>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                ` : ''}
                
                <div class="recipe-tags">
                    ${recipe.tags.map(tag => `<span class="recipe-tag">#${tag}</span>`).join('')}
                </div>
            </div>
        `;
        
        this.updateRecipeHistory(recipe);
    }

    updateRecipeHistory(recipe) {
        let history = JSON.parse(localStorage.getItem('flavorProphetHistory') || '[]');
        
        history.unshift({
            id: Date.now(),
            name: recipe.name,
            subtitle: recipe.subtitle,
            totalTime: recipe.totalTime,
            difficulty: recipe.difficulty,
            createdAt: new Date().toISOString()
        });
        
        if (history.length > 10) {
            history = history.slice(0, 10);
        }
        
        localStorage.setItem('flavorProphetHistory', JSON.stringify(history));
        this.displayRecipeHistory();
    }

    displayRecipeHistory() {
        const historyElement = document.getElementById('recentRecipes');
        const history = JSON.parse(localStorage.getItem('flavorProphetHistory') || '[]');
        
        if (history.length === 0) {
            historyElement.innerHTML = '<div class="no-history">No recipes created yet - start cooking!</div>';
            return;
        }
        
        historyElement.innerHTML = history.map(recipe => `
            <div class="recipe-card" data-recipe-id="${recipe.id}">
                <h4>${recipe.name}</h4>
                <p>${recipe.subtitle}</p>
                <div class="recipe-card-meta">
                    <span>⏱️ ${recipe.totalTime}min</span>
                    <span>👨‍🍳 ${this.capitalize(recipe.difficulty)}</span>
                </div>
            </div>
        `).join('');
    }

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    showError(message) {
        const resultElement = document.getElementById('recipeResult');
        resultElement.innerHTML = `
            <div class="error-state">
                <div class="error-icon">⚠️</div>
                <h3>Oops! Recipe mutation failed</h3>
                <p>${message}</p>
                <button onclick="location.reload()" class="retry-btn">Try Again</button>
            </div>
        `;
        resultElement.style.display = 'block';
    }

    addCustomStyles() {
        if (document.getElementById('visualizer-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'visualizer-styles';
        style.textContent = `
            .nutrition-info {
                display: flex;
                flex-wrap: wrap;
                gap: 15px;
                margin-bottom: 10px;
                font-weight: 500;
            }
            
            .nutrition-disclaimer {
                font-size: 0.85rem;
                color: var(--text-secondary);
                font-style: italic;
                margin: 0;
            }
            
            .plating-info {
                background: var(--bg-secondary);
                padding: 20px;
                border-radius: 12px;
                margin-bottom: 15px;
            }
            
            .plating-tips {
                list-style: none;
                padding: 0;
                margin: 10px 0;
            }
            
            .plating-tips li {
                padding: 5px 0;
                color: var(--text-secondary);
                display: flex;
                align-items: center;
                gap: 8px;
            }
            
            .plating-tips li:before {
                content: "🎨";
                flex-shrink: 0;
            }
            
            .recipe-tags {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                margin-top: 25px;
                padding: 20px;
                background: var(--bg-secondary);
                border-radius: 12px;
            }
            
            .recipe-tag {
                background: var(--primary-color);
                color: white;
                padding: 4px 12px;
                border-radius: 15px;
                font-size: 0.85rem;
                font-weight: 500;
            }
            
            .error-state {
                text-align: center;
                padding: 60px 40px;
                color: var(--text-secondary);
            }
            
            .error-icon {
                font-size: 4rem;
                margin-bottom: 20px;
            }
            
            .error-state h3 {
                color: var(--danger-color);
                margin-bottom: 15px;
            }
            
            .retry-btn {
                background: var(--primary-color);
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 8px;
                cursor: pointer;
                font-weight: 600;
                margin-top: 20px;
                transition: all 0.3s ease;
            }
            
            .retry-btn:hover {
                background: var(--primary-hover);
                transform: translateY(-1px);
            }

            .ai-enhanced-section {
                background: linear-gradient(135deg, rgba(74, 144, 226, 0.05) 0%, rgba(155, 89, 182, 0.05) 100%);
                border: 1px solid rgba(74, 144, 226, 0.2);
                border-radius: 12px;
                padding: 20px;
                margin-top: 25px;
            }

            .ai-enhanced-section h3 {
                color: var(--secondary-color);
                margin-bottom: 15px;
            }

            .ai-enhancement-info p {
                color: var(--text-secondary);
                margin-bottom: 15px;
            }

            .ai-enhancement-list {
                list-style: none;
                padding: 0;
                margin: 0 0 15px 0;
            }

            .ai-enhancement-list li {
                padding: 5px 0;
                color: var(--text-secondary);
                font-size: 0.9rem;
            }

            .ai-suggestions {
                background: rgba(255, 255, 255, 0.5);
                padding: 15px;
                border-radius: 8px;
                margin-top: 15px;
            }

            .ai-suggestions h4 {
                color: var(--secondary-color);
                margin: 0 0 10px 0;
                font-size: 1rem;
            }

            .ai-suggestions ul {
                list-style: none;
                padding: 0;
                margin: 0;
            }

            .ai-suggestions li {
                padding: 4px 0;
                color: var(--text-secondary);
                font-size: 0.85rem;
            }
        `;
        
        document.head.appendChild(style);
    }

    init() {
        this.addCustomStyles();
        this.displayRecipeHistory();
        
        const processElement = document.getElementById('mutationProcess');
        const recipeResultElement = document.getElementById('recipeResult');
        
        processElement.style.display = 'none';
        recipeResultElement.style.display = 'none';
    }
}

window.mutationVisualizer = new MutationVisualizer();