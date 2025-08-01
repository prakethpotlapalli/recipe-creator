class AIStatusManager {
    constructor() {
        this.status = {
            available: false,
            services: [],
            features: []
        };
        this.statusElement = null;
        this.init();
    }

    async init() {
        this.createStatusElement();
        await this.checkAIStatus();
        this.updateDisplay();
        
        // Check status periodically
        setInterval(() => this.checkAIStatus(), 30000); // Every 30 seconds
    }

    createStatusElement() {
        // Create AI status indicator in the header
        const header = document.querySelector('header');
        if (!header) return;

        const statusContainer = document.createElement('div');
        statusContainer.className = 'ai-status-container';
        statusContainer.innerHTML = `
            <div class="ai-status" id="aiStatus">
                <div class="ai-indicator">
                    <div class="ai-dot"></div>
                    <span class="ai-text">AI Status</span>
                </div>
                <div class="ai-details hidden" id="aiDetails">
                    <div class="ai-services"></div>
                    <div class="ai-features"></div>
                </div>
            </div>
        `;

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .ai-status-container {
                position: absolute;
                top: 20px;
                right: 20px;
                z-index: 1000;
            }

            .ai-status {
                background: rgba(255, 255, 255, 0.95);
                border-radius: 12px;
                padding: 12px 16px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                cursor: pointer;
                transition: all 0.3s ease;
                border: 2px solid transparent;
            }

            .ai-status:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
            }

            .ai-indicator {
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .ai-dot {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: #dc3545;
                transition: background 0.3s ease;
            }

            .ai-status.available .ai-dot {
                background: #28a745;
                animation: pulse 2s infinite;
            }

            .ai-status.checking .ai-dot {
                background: #ffc107;
                animation: pulse 1s infinite;
            }

            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
            }

            .ai-text {
                font-size: 0.9rem;
                font-weight: 600;
                color: #333;
            }

            .ai-details {
                margin-top: 12px;
                padding-top: 12px;
                border-top: 1px solid #eee;
                font-size: 0.8rem;
            }

            .ai-details.hidden {
                display: none;
            }

            .ai-services, .ai-features {
                margin-bottom: 8px;
            }

            .ai-services strong, .ai-features strong {
                color: #666;
                display: block;
                margin-bottom: 4px;
            }

            .service-tag, .feature-tag {
                display: inline-block;
                background: #e3f2fd;
                color: #1976d2;
                padding: 2px 8px;
                border-radius: 12px;
                margin-right: 4px;
                margin-bottom: 4px;
                font-size: 0.75rem;
            }

            .unavailable-message {
                color: #dc3545;
                font-style: italic;
            }
        `;

        document.head.appendChild(style);
        header.appendChild(statusContainer);

        this.statusElement = document.getElementById('aiStatus');
        this.detailsElement = document.getElementById('aiDetails');

        // Toggle details on click
        this.statusElement.addEventListener('click', () => {
            this.detailsElement.classList.toggle('hidden');
        });

        // Close details when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.statusElement.contains(e.target)) {
                this.detailsElement.classList.add('hidden');
            }
        });
    }

    async checkAIStatus() {
        if (!window.apiClient) return;

        this.statusElement?.classList.add('checking');
        
        try {
            this.status = await window.apiClient.getAIStatus();
        } catch (error) {
            console.error('Failed to check AI status:', error);
            this.status = {
                available: false,
                services: [],
                features: []
            };
        } finally {
            this.statusElement?.classList.remove('checking');
        }

        this.updateDisplay();
    }

    updateDisplay() {
        if (!this.statusElement) return;

        // Update status indicator
        if (this.status.available) {
            this.statusElement.classList.add('available');
            this.statusElement.classList.remove('unavailable');
        } else {
            this.statusElement.classList.remove('available');
            this.statusElement.classList.add('unavailable');
        }

        // Update text
        const textElement = this.statusElement.querySelector('.ai-text');
        if (textElement) {
            textElement.textContent = this.status.available 
                ? '🤖 AI Enhanced' 
                : '🤖 Local Mode';
        }

        // Update details
        if (this.detailsElement) {
            const servicesContainer = this.detailsElement.querySelector('.ai-services');
            const featuresContainer = this.detailsElement.querySelector('.ai-features');

            if (this.status.available) {
                servicesContainer.innerHTML = `
                    <strong>Active Services:</strong>
                    ${this.status.services.map(service => 
                        `<span class="service-tag">${service}</span>`
                    ).join('')}
                `;

                featuresContainer.innerHTML = `
                    <strong>AI Features:</strong>
                    ${this.status.features.map(feature => 
                        `<span class="feature-tag">${feature}</span>`
                    ).join('')}
                `;
            } else {
                servicesContainer.innerHTML = `
                    <div class="unavailable-message">
                        AI services unavailable<br>
                        Using local recipe generation
                    </div>
                `;
                featuresContainer.innerHTML = '';
            }
        }
    }

    isAIAvailable() {
        return this.status.available;
    }

    getAvailableServices() {
        return this.status.services;
    }

    getAvailableFeatures() {
        return this.status.features;
    }

    // Show notification about AI status
    showStatusNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `ai-notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">
                    ${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}
                </span>
                <span class="notification-message">${message}</span>
            </div>
        `;

        // Add notification styles if not already present
        if (!document.querySelector('.ai-notification-styles')) {
            const style = document.createElement('style');
            style.className = 'ai-notification-styles';
            style.textContent = `
                .ai-notification {
                    position: fixed;
                    top: 80px;
                    right: 20px;
                    background: white;
                    border-radius: 8px;
                    padding: 12px 16px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    z-index: 1001;
                    max-width: 300px;
                    border-left: 4px solid #007bff;
                    animation: slideIn 0.3s ease;
                }

                .ai-notification.success {
                    border-left-color: #28a745;
                }

                .ai-notification.error {
                    border-left-color: #dc3545;
                }

                .notification-content {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .notification-message {
                    font-size: 0.9rem;
                    color: #333;
                }

                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(notification);

        // Remove notification after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideIn 0.3s ease reverse';
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }
        }, 5000);
    }
}

// Initialize AI status manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.aiStatusManager = new AIStatusManager();
});

// Listen for AI-related events
document.addEventListener('recipe-generation-start', () => {
    if (window.aiStatusManager && window.aiStatusManager.isAIAvailable()) {
        window.aiStatusManager.showStatusNotification('Using AI-powered recipe generation...', 'info');
    }
});

document.addEventListener('recipe-generation-success', (event) => {
    if (window.aiStatusManager && event.detail.recipe?.isAIGenerated) {
        window.aiStatusManager.showStatusNotification('Recipe enhanced with AI!', 'success');
    }
});

document.addEventListener('recipe-generation-error', () => {
    if (window.aiStatusManager) {
        window.aiStatusManager.showStatusNotification('Falling back to local generation', 'error');
    }
});