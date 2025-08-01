class AISettings {
    constructor() {
        this.isVisible = false;
        this.init();
    }

    init() {
        this.createSettingsPanel();
        this.bindEvents();
        this.updateStatus();
    }

    createSettingsPanel() {
        // Create AI settings button
        const controlsSection = document.querySelector('.controls-section');
        const aiToggleSection = document.createElement('div');
        aiToggleSection.className = 'ai-toggle-section';
        aiToggleSection.innerHTML = `
            <div class="ai-status-display">
                <h3>🤖 AI Enhancement</h3>
                <div class="ai-status-indicator">
                    <span class="ai-status-text">Rule-based recipes</span>
                    <button id="aiSettingsBtn" class="ai-settings-btn">⚙️ Enable AI</button>
                </div>
            </div>
        `;
        
        // Insert before generate section
        const generateSection = controlsSection.querySelector('.generate-section');
        controlsSection.insertBefore(aiToggleSection, generateSection);

        // Create AI settings modal
        const modal = document.createElement('div');
        modal.id = 'aiSettingsModal';
        modal.className = 'ai-modal hidden';
        modal.innerHTML = `
            <div class="ai-modal-content">
                <div class="ai-modal-header">
                    <h2>🤖 AI Recipe Enhancement</h2>
                    <button class="ai-modal-close">&times;</button>
                </div>
                
                <div class="ai-modal-body">
                    <div class="ai-info-section">
                        <h3>🌟 What AI Enhancement Adds:</h3>
                        <ul class="ai-features-list">
                            <li>🎨 <strong>Creative Recipe Names:</strong> Unique, poetic names for your fusion dishes</li>
                            <li>📝 <strong>Enhanced Descriptions:</strong> Beautiful, engaging recipe stories</li>
                            <li>👨‍🍳 <strong>Pro Chef Tips:</strong> Advanced techniques and flavor development</li>
                            <li>🔄 <strong>Smart Substitutions:</strong> AI-powered ingredient alternatives</li>
                            <li>🍽️ <strong>Artistic Plating:</strong> Professional presentation ideas</li>
                            <li>🌱 <strong>Dietary Adaptations:</strong> Intelligent recipe modifications</li>
                        </ul>
                    </div>

                    <div class="ai-setup-section">
                        <h3>🔑 Setup Google Gemini AI</h3>
                        <p class="ai-setup-info">
                            To enable AI features, you'll need a free Google Gemini API key:
                        </p>
                        <ol class="ai-setup-steps">
                            <li>Visit <a href="https://makersuite.google.com/app/apikey" target="_blank">Google AI Studio</a></li>
                            <li>Sign in with your Google account</li>
                            <li>Click "Create API Key" and copy it</li>
                            <li>Paste it below and click "Enable AI"</li>
                        </ol>
                        
                        <div class="ai-api-input-section">
                            <input type="password" id="geminiApiKey" placeholder="Paste your Gemini API key here..." class="ai-api-input">
                            <button id="enableAIBtn" class="ai-enable-btn">🚀 Enable AI</button>
                        </div>
                        
                        <div class="ai-status-messages">
                            <div id="aiStatusMessage" class="ai-status-message hidden"></div>
                        </div>
                    </div>

                    <div class="ai-current-status">
                        <h3>📊 Current Status</h3>
                        <div id="aiCurrentStatus" class="ai-status-display">
                            <span class="ai-status-badge disabled">AI Disabled</span>
                            <span class="ai-mode-text">Using rule-based recipe generation</span>
                        </div>
                        
                        <button id="disableAIBtn" class="ai-disable-btn hidden">🔴 Disable AI</button>
                    </div>

                    <div class="ai-privacy-section">
                        <h3>🔒 Privacy & Data</h3>
                        <ul class="ai-privacy-list">
                            <li>✅ Your API key is stored locally in your browser</li>
                            <li>✅ Recipe data is sent to Google Gemini only for enhancement</li>
                            <li>✅ No personal data is stored on our servers</li>
                            <li>✅ You can disable AI anytime</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        this.addAIStyles();
    }

    addAIStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .ai-toggle-section {
                margin-bottom: 25px;
                padding: 20px;
                background: var(--bg-secondary);
                border-radius: 16px;
                border: 1px solid var(--border-color);
            }

            .ai-status-indicator {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 15px;
            }

            .ai-status-text {
                font-size: 0.9rem;
                color: var(--text-secondary);
                flex: 1;
            }

            .ai-settings-btn {
                background: var(--gradient-primary);
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 8px;
                font-size: 0.85rem;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.3s ease;
                white-space: nowrap;
            }

            .ai-settings-btn:hover {
                transform: translateY(-1px);
                box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
            }

            .ai-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.7);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 10000;
                backdrop-filter: blur(4px);
            }

            .ai-modal.hidden {
                display: none;
            }

            .ai-modal-content {
                background: var(--bg-primary);
                border-radius: 20px;
                max-width: 600px;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: var(--shadow-lg);
                border: 1px solid var(--border-color);
            }

            .ai-modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 25px 30px 15px;
                border-bottom: 1px solid var(--border-color);
            }

            .ai-modal-header h2 {
                margin: 0;
                color: var(--text-primary);
                font-size: 1.4rem;
            }

            .ai-modal-close {
                background: none;
                border: none;
                font-size: 2rem;
                color: var(--text-secondary);
                cursor: pointer;
                padding: 0;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: all 0.3s ease;
            }

            .ai-modal-close:hover {
                background: var(--bg-secondary);
                color: var(--text-primary);
            }

            .ai-modal-body {
                padding: 20px 30px 30px;
            }

            .ai-info-section, .ai-setup-section, .ai-current-status, .ai-privacy-section {
                margin-bottom: 25px;
            }

            .ai-info-section h3, .ai-setup-section h3, .ai-current-status h3, .ai-privacy-section h3 {
                color: var(--primary-color);
                margin-bottom: 12px;
                font-size: 1.1rem;
            }

            .ai-features-list, .ai-setup-steps, .ai-privacy-list {
                list-style: none;
                padding: 0;
                margin: 0;
            }

            .ai-features-list li, .ai-privacy-list li {
                padding: 8px 0;
                color: var(--text-secondary);
                font-size: 0.9rem;
            }

            .ai-setup-steps {
                background: var(--bg-secondary);
                padding: 15px;
                border-radius: 8px;
                margin: 15px 0;
            }

            .ai-setup-steps li {
                padding: 5px 0;
                color: var(--text-secondary);
                font-size: 0.9rem;
            }

            .ai-setup-info {
                color: var(--text-secondary);
                font-size: 0.9rem;
                margin-bottom: 10px;
            }

            .ai-api-input-section {
                display: flex;
                gap: 10px;
                margin: 15px 0;
            }

            .ai-api-input {
                flex: 1;
                padding: 12px 16px;
                border: 2px solid var(--border-color);
                border-radius: 8px;
                font-size: 0.9rem;
                font-family: monospace;
                background: var(--bg-secondary);
            }

            .ai-api-input:focus {
                outline: none;
                border-color: var(--primary-color);
                background: white;
            }

            .ai-enable-btn, .ai-disable-btn {
                padding: 12px 20px;
                border: none;
                border-radius: 8px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                white-space: nowrap;
            }

            .ai-enable-btn {
                background: var(--gradient-primary);
                color: white;
            }

            .ai-enable-btn:hover {
                transform: translateY(-1px);
                box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
            }

            .ai-disable-btn {
                background: var(--danger-color);
                color: white;
                margin-top: 10px;
            }

            .ai-status-message {
                padding: 10px 15px;
                border-radius: 8px;
                margin: 10px 0;
                font-size: 0.9rem;
            }

            .ai-status-message.success {
                background: rgba(39, 174, 96, 0.1);
                color: var(--success-color);
                border: 1px solid var(--success-color);
            }

            .ai-status-message.error {
                background: rgba(231, 76, 60, 0.1);
                color: var(--danger-color);
                border: 1px solid var(--danger-color);
            }

            .ai-status-message.info {
                background: rgba(74, 144, 226, 0.1);
                color: var(--secondary-color);
                border: 1px solid var(--secondary-color);
            }

            .ai-status-badge {
                display: inline-block;
                padding: 4px 12px;
                border-radius: 12px;
                font-size: 0.8rem;
                font-weight: 600;
                text-transform: uppercase;
            }

            .ai-status-badge.enabled {
                background: var(--success-color);
                color: white;
            }

            .ai-status-badge.disabled {
                background: var(--text-secondary);
                color: white;
            }

            .ai-mode-text {
                color: var(--text-secondary);
                font-size: 0.85rem;
                margin-left: 10px;
            }

            @media (max-width: 768px) {
                .ai-modal-content {
                    margin: 20px;
                    max-width: none;
                }
                
                .ai-api-input-section {
                    flex-direction: column;
                }
                
                .ai-status-indicator {
                    flex-direction: column;
                    align-items: flex-start;
                    gap: 10px;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    bindEvents() {
        // Settings button
        document.getElementById('aiSettingsBtn').addEventListener('click', () => {
            this.showModal();
        });

        // Modal close
        document.querySelector('.ai-modal-close').addEventListener('click', () => {
            this.hideModal();
        });

        // Click outside to close
        document.getElementById('aiSettingsModal').addEventListener('click', (e) => {
            if (e.target.id === 'aiSettingsModal') {
                this.hideModal();
            }
        });

        // Enable AI button
        document.getElementById('enableAIBtn').addEventListener('click', () => {
            this.enableAI();
        });

        // Disable AI button
        document.getElementById('disableAIBtn').addEventListener('click', () => {
            this.disableAI();
        });

        // API key input
        document.getElementById('geminiApiKey').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.enableAI();
            }
        });
    }

    showModal() {
        const modal = document.getElementById('aiSettingsModal');
        modal.classList.remove('hidden');
        this.updateStatus();
    }

    hideModal() {
        const modal = document.getElementById('aiSettingsModal');
        modal.classList.add('hidden');
    }

    async enableAI() {
        const apiKeyInput = document.getElementById('geminiApiKey');
        const apiKey = apiKeyInput.value.trim();
        
        if (!apiKey) {
            this.showStatusMessage('Please enter your Gemini API key', 'error');
            return;
        }

        this.showStatusMessage('Testing API connection...', 'info');
        
        try {
            await window.aiRecipeEnhancer.enableAI(apiKey);
            this.showStatusMessage('🎉 AI Enhancement enabled successfully!', 'success');
            this.updateStatus();
            
            // Clear the input for security
            apiKeyInput.value = '';
            
            // Update main app
            if (window.flavorProphetApp) {
                window.flavorProphetApp.showSuccess('AI Recipe Enhancement is now active! 🤖✨');
            }
            
        } catch (error) {
            this.showStatusMessage(`Failed to enable AI: ${error.message}`, 'error');
        }
    }

    disableAI() {
        window.aiRecipeEnhancer.disableAI();
        this.showStatusMessage('AI Enhancement disabled', 'info');
        this.updateStatus();
        
        if (window.flavorProphetApp) {
            window.flavorProphetApp.showSuccess('Switched back to rule-based recipe generation');
        }
    }

    updateStatus() {
        const status = window.aiRecipeEnhancer.getStatus();
        
        // Update main status indicator
        const statusText = document.querySelector('.ai-status-text');
        const settingsBtn = document.getElementById('aiSettingsBtn');
        
        if (status.enabled) {
            statusText.textContent = '🤖 AI-enhanced recipes';
            settingsBtn.textContent = '⚙️ AI Settings';
            settingsBtn.style.background = 'var(--success-color)';
        } else {
            statusText.textContent = 'Rule-based recipes';
            settingsBtn.textContent = '⚙️ Enable AI';
            settingsBtn.style.background = 'var(--gradient-primary)';
        }

        // Update modal status
        const statusBadge = document.querySelector('.ai-status-badge');
        const modeText = document.querySelector('.ai-mode-text');
        const disableBtn = document.getElementById('disableAIBtn');
        
        if (status.enabled) {
            statusBadge.textContent = 'AI Enabled';
            statusBadge.className = 'ai-status-badge enabled';
            modeText.textContent = 'Using Google Gemini AI for enhanced recipe generation';
            disableBtn.classList.remove('hidden');
        } else {
            statusBadge.textContent = 'AI Disabled';
            statusBadge.className = 'ai-status-badge disabled';
            modeText.textContent = 'Using rule-based recipe generation';
            disableBtn.classList.add('hidden');
        }
    }

    showStatusMessage(message, type) {
        const statusMessage = document.getElementById('aiStatusMessage');
        statusMessage.textContent = message;
        statusMessage.className = `ai-status-message ${type}`;
        statusMessage.classList.remove('hidden');
        
        // Hide after 5 seconds for non-error messages
        if (type !== 'error') {
            setTimeout(() => {
                statusMessage.classList.add('hidden');
            }, 5000);
        }
    }
}

// Initialize AI Settings when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.aiSettings = new AISettings();
});