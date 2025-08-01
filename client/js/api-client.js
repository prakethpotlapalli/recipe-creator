class APIClient {
    constructor() {
        this.baseURL = window.location.origin + '/api';
        this.token = localStorage.getItem('authToken');
        this.refreshPromise = null;
    }

    // Authentication methods
    async login(email, password) {
        try {
            const response = await this.makeRequest('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });

            if (response.token) {
                this.setToken(response.token);
                localStorage.setItem('user', JSON.stringify(response.user));
                return response;
            }

            throw new Error(response.message || 'Login failed');
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    async register(username, email, password) {
        try {
            const response = await this.makeRequest('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ username, email, password })
            });

            if (response.token) {
                this.setToken(response.token);
                localStorage.setItem('user', JSON.stringify(response.user));
                return response;
            }

            throw new Error(response.message || 'Registration failed');
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    }

    async logout() {
        this.token = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        
        // Redirect to login page or refresh
        window.location.reload();
    }

    async getCurrentUser() {
        try {
            const response = await this.makeRequest('/auth/me');
            return response.user;
        } catch (error) {
            console.error('Get current user error:', error);
            throw error;
        }
    }

    // Recipe methods
    async generateRecipe(ingredients, preferences = {}) {
        try {
            const response = await this.makeRequest('/ai/generate-recipe', {
                method: 'POST',
                body: JSON.stringify({
                    ingredients,
                    cuisine: preferences.cuisine,
                    difficulty: preferences.complexity === 'simple' ? 'Easy' : 
                              preferences.complexity === 'complex' ? 'Hard' : 'Medium',
                    cookingTime: preferences.cookingTime || 30,
                    dietaryRestrictions: this.extractDietaryRestrictions(preferences.dietary),
                    servings: preferences.servings || 4
                })
            });

            return response.recipe;
        } catch (error) {
            console.error('Generate recipe error:', error);
            throw error;
        }
    }

    async saveRecipe(recipe) {
        try {
            const response = await this.makeRequest('/recipes', {
                method: 'POST',
                body: JSON.stringify(recipe)
            });

            return response.recipe;
        } catch (error) {
            console.error('Save recipe error:', error);
            throw error;
        }
    }

    async getRecipes(filters = {}) {
        try {
            const queryParams = new URLSearchParams();
            
            Object.keys(filters).forEach(key => {
                if (filters[key]) {
                    queryParams.append(key, filters[key]);
                }
            });

            const response = await this.makeRequest(`/recipes?${queryParams}`);
            return response;
        } catch (error) {
            console.error('Get recipes error:', error);
            throw error;
        }
    }

    async getMyRecipes() {
        try {
            const response = await this.makeRequest('/recipes/my-recipes');
            return response.recipes;
        } catch (error) {
            console.error('Get my recipes error:', error);
            throw error;
        }
    }

    async getRecipe(id) {
        try {
            const response = await this.makeRequest(`/recipes/${id}`);
            return response.recipe;
        } catch (error) {
            console.error('Get recipe error:', error);
            throw error;
        }
    }

    async updateRecipe(id, recipe) {
        try {
            const response = await this.makeRequest(`/recipes/${id}`, {
                method: 'PUT',
                body: JSON.stringify(recipe)
            });

            return response.recipe;
        } catch (error) {
            console.error('Update recipe error:', error);
            throw error;
        }
    }

    async deleteRecipe(id) {
        try {
            const response = await this.makeRequest(`/recipes/${id}`, {
                method: 'DELETE'
            });

            return response;
        } catch (error) {
            console.error('Delete recipe error:', error);
            throw error;
        }
    }

    async rateRecipe(id, rating) {
        try {
            const response = await this.makeRequest(`/recipes/${id}/rate`, {
                method: 'POST',
                body: JSON.stringify({ rating })
            });

            return response;
        } catch (error) {
            console.error('Rate recipe error:', error);
            throw error;
        }
    }

    async favoriteRecipe(id) {
        try {
            const response = await this.makeRequest(`/recipes/${id}/favorite`, {
                method: 'POST'
            });

            return response;
        } catch (error) {
            console.error('Favorite recipe error:', error);
            throw error;
        }
    }

    // AI service status
    async getAIStatus() {
        try {
            const response = await this.makeRequest('/ai/status');
            return response;
        } catch (error) {
            console.error('Get AI status error:', error);
            return { available: false, services: [], features: [] };
        }
    }

    // AI Enhancement methods
    async enhanceRecipe(id) {
        try {
            const response = await this.makeRequest(`/ai/enhance-recipe/${id}`, {
                method: 'POST'
            });

            return response.enhancements;
        } catch (error) {
            console.error('Enhance recipe error:', error);
            throw error;
        }
    }

    async getIngredientSuggestions(baseIngredients, cuisine) {
        try {
            const response = await this.makeRequest('/ai/suggest-ingredients', {
                method: 'POST',
                body: JSON.stringify({ baseIngredients, cuisine })
            });

            return response.suggestions;
        } catch (error) {
            console.error('Get ingredient suggestions error:', error);
            throw error;
        }
    }

    async getCookingTips(technique, ingredients) {
        try {
            const response = await this.makeRequest('/ai/cooking-tips', {
                method: 'POST',
                body: JSON.stringify({ technique, ingredients })
            });

            return response.tips;
        } catch (error) {
            console.error('Get cooking tips error:', error);
            throw error;
        }
    }

    // Analytics methods
    async trackAction(action, data = {}) {
        try {
            // Only track if user is authenticated
            if (!this.token) return;

            await this.makeRequest('/analytics/track', {
                method: 'POST',
                body: JSON.stringify({ action, data })
            });
        } catch (error) {
            console.error('Track action error:', error);
            // Don't throw - analytics shouldn't break the app
        }
    }

    async getAnalyticsDashboard(timeframe = '30') {
        try {
            const response = await this.makeRequest(`/analytics/dashboard?timeframe=${timeframe}`);
            return response;
        } catch (error) {
            console.error('Get analytics dashboard error:', error);
            throw error;
        }
    }

    async getRecipeAnalytics(id) {
        try {
            const response = await this.makeRequest(`/analytics/recipe/${id}`);
            return response;
        } catch (error) {
            console.error('Get recipe analytics error:', error);
            throw error;
        }
    }

    async exportUserData(format = 'json') {
        try {
            const response = await fetch(`${this.baseURL}/analytics/export?format=${format}`, {
                headers: this.getHeaders()
            });

            if (!response.ok) {
                throw new Error(`Export failed: ${response.statusText}`);
            }

            // Handle file download
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `flavor-prophet-data-${Date.now()}.${format}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            return true;
        } catch (error) {
            console.error('Export user data error:', error);
            throw error;
        }
    }

    // User methods
    async updateProfile(profileData) {
        try {
            const response = await this.makeRequest('/auth/profile', {
                method: 'PUT',
                body: JSON.stringify(profileData)
            });

            // Update stored user data
            localStorage.setItem('user', JSON.stringify(response.user));
            return response.user;
        } catch (error) {
            console.error('Update profile error:', error);
            throw error;
        }
    }

    async getUserProfile(id) {
        try {
            const response = await this.makeRequest(`/users/${id}`);
            return response;
        } catch (error) {
            console.error('Get user profile error:', error);
            throw error;
        }
    }

    async followUser(id) {
        try {
            const response = await this.makeRequest(`/users/${id}/follow`, {
                method: 'POST'
            });

            return response;
        } catch (error) {
            console.error('Follow user error:', error);
            throw error;
        }
    }

    async getDashboardStats() {
        try {
            const response = await this.makeRequest('/users/dashboard/stats');
            return response;
        } catch (error) {
            console.error('Get dashboard stats error:', error);
            throw error;
        }
    }

    async searchUsers(query) {
        try {
            const response = await this.makeRequest(`/users/search/${encodeURIComponent(query)}`);
            return response.users;
        } catch (error) {
            console.error('Search users error:', error);
            throw error;
        }
    }

    // Utility methods
    setToken(token) {
        this.token = token;
        localStorage.setItem('authToken', token);
    }

    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (this.token) {
            headers.Authorization = `Bearer ${this.token}`;
        }

        return headers;
    }

    async makeRequest(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: this.getHeaders(),
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                // Handle specific error cases
                if (response.status === 401) {
                    // Token expired or invalid
                    this.logout();
                    throw new Error('Session expired. Please log in again.');
                }

                throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
            }

            return data;
        } catch (error) {
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('Network error. Please check your connection.');
            }
            throw error;
        }
    }

    extractDietaryRestrictions(dietary) {
        if (!dietary) return [];
        
        return Object.keys(dietary).filter(key => dietary[key]);
    }

    // Health check
    async healthCheck() {
        try {
            const response = await fetch(`${window.location.origin}/health`);
            return response.ok;
        } catch (error) {
            return false;
        }
    }

    // Check authentication status
    isAuthenticated() {
        return !!this.token;
    }

    getStoredUser() {
        try {
            const user = localStorage.getItem('user');
            return user ? JSON.parse(user) : null;
        } catch (error) {
            return null;
        }
    }
}

// Initialize global API client
window.apiClient = new APIClient();

// Auto-track page views for authenticated users
document.addEventListener('DOMContentLoaded', () => {
    if (window.apiClient.isAuthenticated()) {
        window.apiClient.trackAction('page_view', {
            path: window.location.pathname,
            timestamp: new Date().toISOString()
        });
    }
});

// Track recipe generation attempts
document.addEventListener('recipe-generation-start', (event) => {
    window.apiClient.trackAction('recipe_generation_start', {
        ingredients: event.detail.ingredients,
        preferences: event.detail.preferences
    });
});

document.addEventListener('recipe-generation-success', (event) => {
    window.apiClient.trackAction('recipe_generation_success', {
        recipeTitle: event.detail.recipe.title,
        cuisine: event.detail.recipe.cuisine,
        difficulty: event.detail.recipe.difficulty
    });
});

document.addEventListener('recipe-generation-error', (event) => {
    window.apiClient.trackAction('recipe_generation_error', {
        error: event.detail.error,
        ingredients: event.detail.ingredients
    });
});