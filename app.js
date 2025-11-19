/**
 * Kiosk LED Simulator
 * Controls and simulates LED glow effects for the kiosk device
 */

class LEDController {
    constructor() {
        this.ledGlow = document.getElementById('ledGlow');
        this.currentMode = 'idle';
        this.intensity = 70;
        this.speed = 5;
        this.color = '#ffffff';
        this.proximityAngle = 90;
        this.proximityDistance = 50;
        this.deviceCenter = { x: 0, y: 0 };
        
        // Voice mode properties
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.voiceAnimationFrame = null;
        this.audioDataArray = null;
        
        // Tap card mode properties
        this.cardCursor = null;
        this.cardPosition = { x: 0, y: 0 };
        this.isCardNearBottom = false;
        
        this.init();
    }
    
    init() {
        this.setupModeButtons();
        this.setupControls();
        this.setupMouseTracking();
        this.setupInteractionButton();
        this.setupCardCursor();
        this.setMode('idle');
        
        // Set initial active button
        const idleBtn = document.querySelector('[data-mode="idle"]');
        if (idleBtn) {
            idleBtn.classList.add('active');
        }
    }
    
    setupInteractionButton() {
        const interactionBtn = document.getElementById('interactionBtn');
        if (!interactionBtn) return;
        
        interactionBtn.addEventListener('click', () => {
            this.handleInteraction();
        });
    }
    
    handleInteraction() {
        const ledPath = document.querySelector('.led-path');
        
        switch(this.currentMode) {
            case 'processing':
                // Check-in: Delightful ripple effect
                this.ledGlow.classList.add('processing-active');
                setTimeout(() => {
                    this.ledGlow.classList.remove('processing-active');
                }, 1500);
                break;
                
            case 'tap':
                // Tap to Pay: Fade out idle, then light up only the bottom with pulsing
                const ledPath = document.querySelector('.led-path');
                
                if (ledPath) {
                    // Step 1: Fade out current state
                    ledPath.style.transition = 'opacity 0.6s ease-out';
                    ledPath.style.opacity = '0';
                    
                    setTimeout(() => {
                        // Step 2: Switch to tap-active mode (bottom glow only)
                        this.ledGlow.classList.remove('tap');
                        this.ledGlow.classList.add('tap-active');
                        
                        // Reset transition and fade in the bottom glow
                        ledPath.style.transition = 'opacity 0.8s ease-in';
                        ledPath.style.opacity = '1';
                    }, 600);
                }
                break;
                
            case 'voice':
                // Voice: Start with base aura, then activate listening mode
                this.startVoiceMode();
                break;
                
            case 'success':
                // Success: Show thinking animation, then quick green pulse
                this.ledGlow.classList.remove('success');
                this.ledGlow.classList.add('success-processing');
                setTimeout(() => {
                    this.ledGlow.classList.remove('success-processing');
                    this.ledGlow.classList.add('success-active');
                    setTimeout(() => {
                        this.ledGlow.classList.remove('success-active');
                        this.ledGlow.classList.add('success');
                    }, 800);
                }, 1200);
                break;
                
            case 'error':
                // Error: Show thinking animation, then quick red pulse
                this.ledGlow.classList.remove('error');
                this.ledGlow.classList.add('error-processing');
                setTimeout(() => {
                    this.ledGlow.classList.remove('error-processing');
                    this.ledGlow.classList.add('error-active');
                    setTimeout(() => {
                        this.ledGlow.classList.remove('error-active');
                        this.ledGlow.classList.add('error');
                    }, 800);
                }, 1200);
                break;
                
            case 'party':
                // Party: Intensify the party with extra burst effect!
                this.ledGlow.classList.add('party-burst');
                setTimeout(() => {
                    this.ledGlow.classList.remove('party-burst');
                }, 1000);
                break;
        }
    }
    
    setupCardCursor() {
        // Create card cursor element
        this.cardCursor = document.createElement('div');
        this.cardCursor.className = 'tap-card-cursor';
        this.cardCursor.innerHTML = '<div class="card"></div>';
        this.cardCursor.style.display = 'none';
        document.body.appendChild(this.cardCursor);
    }
    
    setupMouseTracking() {
        // Track mouse movement for proximity mode and tap-card mode
        document.addEventListener('mousemove', (e) => {
            if (this.currentMode === 'proximity') {
                this.handleMouseProximity(e.clientX, e.clientY);
            } else if (this.currentMode === 'tap-card') {
                this.handleCardMovement(e.clientX, e.clientY);
            }
        });
        
        // Handle click for tap-card mode
        document.addEventListener('click', (e) => {
            if (this.currentMode === 'tap-card' && this.isCardNearBottom) {
                this.handleCardTap();
            }
        });
        
        // Calculate device center on load and resize
        const updateDeviceCenter = () => {
            const device = document.querySelector('.device-body');
            if (device) {
                const rect = device.getBoundingClientRect();
                this.deviceCenter = {
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2
                };
            }
        };
        
        updateDeviceCenter();
        window.addEventListener('resize', updateDeviceCenter);
        
        // Update center after a short delay to ensure layout is complete
        setTimeout(updateDeviceCenter, 100);
    }
    
    handleMouseProximity(mouseX, mouseY) {
        const dx = mouseX - this.deviceCenter.x;
        const dy = mouseY - this.deviceCenter.y;
        
        // Calculate angle in degrees (0 = right, 90 = bottom, 180 = left, 270 = top)
        let angle = Math.atan2(dy, dx) * (180 / Math.PI);
        // Convert to 0-360 range
        angle = (angle + 360) % 360;
        
        // Calculate distance (normalized)
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDistance = 500; // Maximum distance for full effect
        const normalizedDistance = Math.min(distance / maxDistance, 1);
        
        // Update gradient rotation to point toward mouse
        // Add 90 to align with top and flip direction (SVG coordinate system)
        const rotationAngle = angle + 90;
        
        this.updateProximityGradient(rotationAngle, normalizedDistance);
    }
    
    updateProximityGradient(angle, intensity) {
        const gradient = document.getElementById('proximityGradient');
        if (!gradient) return;
        
        // Smooth transition for gradient transform
        gradient.setAttribute('gradientTransform', `rotate(${angle} 0.5 0.5)`);
        
        // Adjust glow intensity based on distance
        const ledPath = document.querySelector('.led-path');
        if (ledPath) {
            const glowIntensity = 0.5 + (intensity * 0.5); // Range from 0.5 to 1
            ledPath.style.filter = `
                drop-shadow(0 0 ${2 * glowIntensity}px rgba(255, 255, 255, ${0.6 * glowIntensity}))
                drop-shadow(0 0 ${6 * glowIntensity}px rgba(255, 255, 255, ${0.5 * glowIntensity}))
                drop-shadow(0 0 ${12 * glowIntensity}px rgba(255, 255, 255, ${0.4 * glowIntensity}))
                drop-shadow(0 0 ${22 * glowIntensity}px rgba(255, 255, 255, ${0.3 * glowIntensity}))
                drop-shadow(0 0 ${35 * glowIntensity}px rgba(255, 255, 255, ${0.2 * glowIntensity}))
            `;
        }
    }
    
    handleCardMovement(mouseX, mouseY) {
        // Update card cursor position
        this.cardCursor.style.left = mouseX + 'px';
        this.cardCursor.style.top = mouseY + 'px';
        
        this.cardPosition = { x: mouseX, y: mouseY };
        
        // Get device position and dimensions
        const device = document.querySelector('.device-body');
        if (!device) return;
        
        const deviceRect = device.getBoundingClientRect();
        
        // Check if cursor is near the device (with some padding)
        const proximityPadding = 150;
        const isNearDevice = 
            mouseX >= deviceRect.left - proximityPadding &&
            mouseX <= deviceRect.right + proximityPadding &&
            mouseY >= deviceRect.top - proximityPadding &&
            mouseY <= deviceRect.bottom + proximityPadding;
        
        // Smooth transition for card visibility and system cursor
        if (isNearDevice) {
            this.cardCursor.style.opacity = '1';
            this.cardCursor.style.transform = 'translate(-50%, -50%) rotate(45deg) scale(1)';
            document.body.style.cursor = 'none';
        } else {
            this.cardCursor.style.opacity = '0';
            this.cardCursor.style.transform = 'translate(-50%, -50%) rotate(45deg) scale(0.7)';
            document.body.style.cursor = '';
        }
        
        const deviceBottom = deviceRect.bottom;
        const bottomThreshold = 150; // Distance from bottom to trigger effect
        
        // Calculate if card is near bottom
        const distanceFromBottom = deviceBottom - mouseY;
        this.isCardNearBottom = distanceFromBottom > 0 && distanceFromBottom < bottomThreshold;
        
        // Update gradient position to follow card
        const gradient = document.getElementById('tapCardGradient');
        if (!gradient) return;
        
        // Calculate card position relative to device (0-1 range)
        const relativeY = (mouseY - deviceRect.top) / deviceRect.height;
        const relativeX = (mouseX - deviceRect.left) / deviceRect.width;
        
        // Clamp values
        const cy = Math.max(0, Math.min(1, relativeY)) * 100;
        const cx = Math.max(0, Math.min(1, relativeX)) * 100;
        
        gradient.setAttribute('cx', `${cx}%`);
        gradient.setAttribute('cy', `${cy}%`);
        
        // Update LED brightness based on proximity to bottom - focused on LED bar
        const ledPath = document.querySelector('.led-path');
        if (ledPath && this.isCardNearBottom) {
            const intensity = 1 - (distanceFromBottom / bottomThreshold);
            const glowAmount = 3 + (intensity * 8); // Tighter, less blurry
            
            // Tight glow focused on LED bar, brighter but less spread
            ledPath.style.filter = `
                drop-shadow(0 0 ${glowAmount * 0.7}px rgba(255, 255, 255, ${0.7 + intensity * 0.3}))
                drop-shadow(0 0 ${glowAmount * 1.2}px rgba(255, 255, 255, ${0.5 + intensity * 0.25}))
            `;
            // Increase LED brightness directly
            ledPath.style.opacity = `${0.8 + (intensity * 0.2)}`;
        } else if (ledPath) {
            ledPath.style.filter = '';
            ledPath.style.opacity = '';
        }
    }
    
    handleCardTap() {
        // Trigger success animation - keep the white gradient, just add green glow on top
        this.ledGlow.classList.remove('tap-card');
        this.ledGlow.classList.add('tap-card-success');
        
        // Return to normal tap-card mode after animation
        setTimeout(() => {
            if (this.currentMode === 'tap-card') {
                this.ledGlow.classList.remove('tap-card-success');
                this.ledGlow.classList.add('tap-card');
            }
        }, 630);
    }
    
    setupModeButtons() {
        const modeButtons = document.querySelectorAll('.mode-btn');
        modeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.getAttribute('data-mode');
                this.setMode(mode);
                this.updateActiveButton(btn);
            });
        });
    }
    
    updateActiveButton(activeBtn) {
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
    }
    
    setupControls() {
        // Intensity control
        const intensitySlider = document.getElementById('intensity');
        const intensityValue = document.getElementById('intensityValue');
        intensitySlider.addEventListener('input', (e) => {
            this.intensity = e.target.value;
            intensityValue.textContent = `${this.intensity}%`;
            this.updateIntensity();
        });
        
        // Speed control
        const speedSlider = document.getElementById('speed');
        const speedValue = document.getElementById('speedValue');
        speedSlider.addEventListener('input', (e) => {
            this.speed = e.target.value;
            speedValue.textContent = this.speed;
            this.updateAnimationSpeed();
        });
        
        // Color control
        const colorPicker = document.getElementById('color');
        colorPicker.addEventListener('input', (e) => {
            this.color = e.target.value;
            this.updateColor();
        });
        
        // Proximity angle control
        const proximityAngleSlider = document.getElementById('proximityAngle');
        const angleValue = document.getElementById('angleValue');
        proximityAngleSlider.addEventListener('input', (e) => {
            this.proximityAngle = e.target.value;
            angleValue.textContent = `${this.proximityAngle}°`;
            if (this.currentMode === 'proximity') {
                this.updateProximityEffect();
            }
        });
        
        // Proximity distance control
        const proximityDistanceSlider = document.getElementById('proximityDistance');
        const distanceValue = document.getElementById('distanceValue');
        proximityDistanceSlider.addEventListener('input', (e) => {
            this.proximityDistance = e.target.value;
            distanceValue.textContent = `${this.proximityDistance}%`;
            if (this.currentMode === 'proximity') {
                this.updateProximityEffect();
            }
        });
    }
    
    setMode(mode) {
        // Remove all mode classes
        this.ledGlow.classList.remove('idle', 'proximity', 'tap', 'tap-active', 'processing', 'success', 'error', 'voice', 'voice-listening', 'party', 'tap-card', 'tap-card-success', 'off');
        
        // Stop voice mode if switching away from it
        if (this.currentMode === 'voice' && mode !== 'voice') {
            this.stopVoiceMode();
        }
        
        // Handle tap-card cursor visibility
        if (mode === 'tap-card') {
            this.cardCursor.style.display = 'block';
            document.body.style.cursor = 'none';
        } else {
            this.cardCursor.style.display = 'none';
            document.body.style.cursor = '';
        }
        
        // Add new mode class
        this.ledGlow.classList.add(mode);
        this.currentMode = mode;
        
        // Reset LED path styles when changing modes
        const ledPath = document.querySelector('.led-path');
        if (ledPath) {
            ledPath.style.transition = '';
            ledPath.style.opacity = '';
            ledPath.style.filter = '';
            ledPath.style.animation = '';
            
            // Set appropriate stroke based on mode
            if (mode === 'proximity') {
                ledPath.setAttribute('stroke', 'url(#proximityGradient)');
            } else if (mode === 'voice') {
                ledPath.setAttribute('stroke', 'url(#voiceGradient)');
            } else if (mode === 'party') {
                ledPath.setAttribute('stroke', 'url(#partyGradient)');
            } else if (mode === 'tap-card') {
                ledPath.setAttribute('stroke', 'url(#tapCardGradient)');
            } else if (mode !== 'success' && mode !== 'error') {
                ledPath.setAttribute('stroke', 'url(#ledGradient)');
            }
        }
        
        // Update status display
        this.updateStatus();
        
        // Special handling for specific modes
        switch(mode) {
            case 'proximity':
                this.updateProximityEffect();
                break;
            case 'tap':
                // Tap mode stays active until manually changed
                break;
            case 'success':
                // Success mode stays active until manually changed
                break;
            case 'error':
                // Error mode stays active until manually changed
                break;
            case 'voice':
                // Voice mode will be initialized via handleInteraction
                break;
            case 'party':
                // Party mode - let it run with all the animations!
                break;
        }
    }
    
    updateProximityEffect() {
        // Calculate which parts of the LED should glow brighter based on angle
        const angle = parseFloat(this.proximityAngle);
        const distance = parseFloat(this.proximityDistance);
        
        // For now, just adjust overall intensity based on distance
        // In future, could use SVG gradients or stroke-dasharray for directional effect
        const ledPath = document.querySelector('.led-path');
        const baseOpacity = this.intensity / 100;
        const intensityMultiplier = 1 + (distance / 100);
        
        if (ledPath) {
            ledPath.style.opacity = baseOpacity * intensityMultiplier;
        }
    }
    
    updateIntensity() {
        const opacity = this.intensity / 100;
        const ledPath = document.querySelector('.led-path');
        
        if (ledPath) {
            ledPath.style.opacity = opacity;
        }
    }
    
    updateAnimationSpeed() {
        const speedMultiplier = this.speed / 5; // Normalize to 1x at speed 5
        const root = document.documentElement;
        root.style.setProperty('--animation-speed', `${1 / speedMultiplier}`);
        
        // Update animation durations
        const style = document.createElement('style');
        style.id = 'dynamic-animation-speed';
        
        // Remove old style if exists
        const oldStyle = document.getElementById('dynamic-animation-speed');
        if (oldStyle) {
            oldStyle.remove();
        }
        
        style.textContent = `
            .led-glow.idle .led-path {
                animation-duration: ${4 / speedMultiplier}s;
            }
            .led-glow.proximity .led-path {
                animation-duration: ${2 / speedMultiplier}s;
            }
            .led-glow.processing .led-path {
                animation-duration: ${1 / speedMultiplier}s;
            }
        `;
        
        document.head.appendChild(style);
    }
    
    updateColor() {
        const ledPath = document.querySelector('.led-path');
        
        if (ledPath) {
            ledPath.style.stroke = this.color;
        }
    }
    
    async startVoiceMode() {
        try {
            // Request microphone access
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Create Web Audio API context
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256;
            this.analyser.smoothingTimeConstant = 0.85; // Smoother transitions
            
            // Connect microphone to analyser
            this.microphone = this.audioContext.createMediaStreamSource(stream);
            this.microphone.connect(this.analyser);
            
            // Create data array for audio analysis
            const bufferLength = this.analyser.frequencyBinCount;
            this.audioDataArray = new Uint8Array(bufferLength);
            
            // Switch to listening mode and start audio visualization
            this.ledGlow.classList.remove('voice');
            this.ledGlow.classList.add('voice-listening');
            
            // Ensure stroke is set to voice gradient
            const ledPath = document.querySelector('.led-path');
            if (ledPath) {
                ledPath.setAttribute('stroke', 'url(#voiceGradient)');
            }
            
            // Start the voice visualization loop
            this.updateVoiceVisualization();
            
            console.log('✅ Voice mode activated - microphone listening');
            console.log('📊 Check console for "Audio average" to see mic levels');
            console.log('🎤 Speak into your microphone to see LED effects!');
        } catch (error) {
            console.error('Error accessing microphone:', error);
            alert('Microphone access is required for Voice mode. Please allow microphone access and try again.');
            // Fall back to idle mode
            this.setMode('idle');
        }
    }
    
    stopVoiceMode() {
        // Cancel animation frame
        if (this.voiceAnimationFrame) {
            cancelAnimationFrame(this.voiceAnimationFrame);
            this.voiceAnimationFrame = null;
        }
        
        // Stop microphone
        if (this.microphone && this.microphone.mediaStream) {
            this.microphone.mediaStream.getTracks().forEach(track => track.stop());
        }
        
        // Close audio context
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        // Reset properties
        this.analyser = null;
        this.microphone = null;
        this.audioDataArray = null;
        
        console.log('Voice mode stopped');
    }
    
    updateVoiceVisualization() {
        if (this.currentMode !== 'voice' || !this.analyser) {
            console.log('Voice visualization stopped - mode:', this.currentMode);
            return;
        }
        
        // Get audio data
        this.analyser.getByteFrequencyData(this.audioDataArray);
        
        // Calculate average volume level (0-255 range)
        let sum = 0;
        for (let i = 0; i < this.audioDataArray.length; i++) {
            sum += this.audioDataArray[i];
        }
        const average = sum / this.audioDataArray.length;
        
        // Log raw audio levels periodically for debugging
        if (Math.random() < 0.02) {
            console.log('Audio average:', average.toFixed(1), 'Range: 0-255');
        }
        
        // Balanced threshold for natural speech detection
        const threshold = 18;
        const normalizedLevel = Math.max(0, (average - threshold) / 70);
        const intensity = Math.min(normalizedLevel * 2, 1); // Moderate amplification
        
        // Update LED effect based on voice intensity
        const ledPath = document.querySelector('.led-path');
        if (ledPath) {
            // Subtle base glow, smooth increase when speaking
            if (intensity > 0.05) {
                // Gentle glow that increases with voice
                const glow1 = 6 + (18 * intensity); // Range: 6-24px
                const glow2 = glow1 * 1.8;
                const glow3 = glow1 * 2.5;
                const glow4 = glow1 * 3.2;
                
                // Subtle opacity that scales naturally
                const opacity1 = 0.3 + (intensity * 0.5); // Range: 0.3-0.8
                const opacity2 = 0.25 + (intensity * 0.4);
                const opacity3 = 0.2 + (intensity * 0.3);
                const opacity4 = 0.15 + (intensity * 0.2);
                
                ledPath.style.filter = `
                    drop-shadow(0 0 ${glow1}px rgba(255, 255, 255, ${opacity1}))
                    drop-shadow(0 0 ${glow2}px rgba(255, 255, 255, ${opacity2}))
                    drop-shadow(0 0 ${glow3}px rgba(255, 255, 255, ${opacity3}))
                    drop-shadow(0 0 ${glow4}px rgba(255, 255, 255, ${opacity4}))
                `;
                
                // Debug log when speaking detected (throttled)
                if (Math.random() < 0.05) {
                    console.log('🎤 VOICE DETECTED - intensity:', intensity.toFixed(2), 'glow:', glow1.toFixed(1) + 'px');
                }
            } else {
                // Very subtle base glow when silent
                ledPath.style.filter = `
                    drop-shadow(0 0 4px rgba(255, 255, 255, 0.15))
                    drop-shadow(0 0 8px rgba(255, 255, 255, 0.1))
                `;
            }
        }
        
        // Continue the animation loop
        this.voiceAnimationFrame = requestAnimationFrame(() => this.updateVoiceVisualization());
    }
    
    updateStatus() {
        const currentModeDisplay = document.getElementById('currentMode');
        const ledStateDisplay = document.getElementById('ledState');
        
        // Capitalize first letter of mode
        const modeName = this.currentMode.charAt(0).toUpperCase() + this.currentMode.slice(1);
        currentModeDisplay.textContent = modeName;
        
        ledStateDisplay.textContent = this.currentMode === 'off' ? 'Inactive' : 'Active';
    }
}

// Initialize the LED controller when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const ledController = new LEDController();
    
    // Make it globally accessible for debugging
    window.ledController = ledController;
    
    console.log('Kiosk LED Simulator initialized');
    console.log('Available modes: idle, proximity, tap, processing, success, error, off');
});

// Keyboard shortcuts for quick testing
document.addEventListener('keydown', (e) => {
    if (!window.ledController) return;
    
    const keyMap = {
        '1': 'idle',
        '2': 'proximity',
        '3': 'tap',
        '4': 'tap-card',
        '5': 'processing',
        '6': 'success',
        '7': 'error',
        '8': 'voice',
        '9': 'party',
        '0': 'off'
    };
    
    if (keyMap[e.key]) {
        window.ledController.setMode(keyMap[e.key]);
        
        // Update active button
        const btn = document.querySelector(`[data-mode="${keyMap[e.key]}"]`);
        if (btn) {
            window.ledController.updateActiveButton(btn);
        }
        
        console.log(`Switched to mode: ${keyMap[e.key]}`);
    }
});

