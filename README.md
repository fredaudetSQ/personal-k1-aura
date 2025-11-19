# Kiosk LED Simulator

A web-based simulator for testing and prototyping LED glow effects for the Kiosk device. This tool allows you to visualize and test different lighting scenarios, animations, and user interaction feedback patterns.

## Overview

The Kiosk device features an LED ring that surrounds the main screen, providing haptic and visual feedback to users. This simulator helps designers and developers test various LED behaviors including:

- **Idle/Standby Mode**: Gentle pulsing effect when device is waiting
- **Proximity Detection**: LED glows brighter toward detected user position
- **Tap to Pay**: Quick blinking feedback when card tap is detected
- **Processing**: Steady pulsing during transaction processing
- **Success**: Bright flash pattern for successful transactions
- **Error**: Red pulsing pattern for errors or failed transactions

## Features

### Visual Simulation
- Accurate representation of the Kiosk device design
- Real-time LED glow effects with realistic lighting
- Screen, logo, and card slot mockup

### Effect Modes
1. **Idle/Standby**: Slow, gentle breathing effect (4s cycle)
2. **Proximity**: Directional glow based on user position
3. **Tap to Pay**: Quick triple blink for tap confirmation
4. **Processing**: Medium-speed pulse during operations
5. **Success**: Green flash pattern (auto-returns to idle)
6. **Error**: Red pulsing pattern (auto-returns to idle)
7. **Off**: Completely disable LED

### Interactive Controls

#### LED Settings
- **Intensity**: Control overall LED brightness (0-100%)
- **Animation Speed**: Adjust animation timing (1-10x)
- **Color**: Change LED color using color picker

#### Proximity Simulation
- **User Position (Angle)**: Set user direction (0-360°)
  - 0° = Right
  - 90° = Top
  - 180° = Left
  - 270° = Bottom
- **Distance**: Simulate user distance from device (0-100%)

### Keyboard Shortcuts
For quick testing, use number keys:
- `1` - Idle mode
- `2` - Proximity mode
- `3` - Tap to pay
- `4` - Processing
- `5` - Success
- `6` - Error
- `0` - LED off

## Getting Started

### Installation
No installation required! This is a standalone web application.

### Running the Simulator
1. Open `index.html` in a modern web browser
2. The simulator will initialize automatically
3. Use the control panel on the right to test different effects

### Recommended Browsers
- Chrome/Edge (v90+)
- Firefox (v88+)
- Safari (v14+)

## Usage Examples

### Testing Proximity Detection
1. Click "Proximity Detected" button
2. Adjust the "User Position (Angle)" slider to simulate user movement
3. Adjust "Distance" slider to see intensity changes
4. Observe how the LED glows brighter on the side facing the user

### Testing Transaction Flow
1. Start with "Idle/Standby" mode
2. Click "Tap to Pay" to simulate card tap
3. The LED will blink quickly (auto-returns to idle)
4. Click "Processing" for transaction processing state
5. Click "Success" or "Error" to complete the flow

### Custom LED Colors
1. Click the color picker control
2. Select any color to see how it looks
3. Test different colors for different use cases
4. Consider using:
   - Green (#00ff88) for success/ready states
   - Red (#ff4444) for errors
   - Blue (#00ccff) for processing
   - Amber (#ffaa00) for warnings

## Technical Details

### Architecture
- **HTML5**: Structure and layout
- **CSS3**: Styling, animations, and visual effects
- **Vanilla JavaScript**: LED control logic and interactivity

### File Structure
```
K1/
├── index.html      # Main HTML structure
├── styles.css      # All styling and animations
├── app.js          # LED controller logic
└── README.md       # This documentation
```

### Key Classes

#### LEDController
Main controller class that manages LED state and animations.

**Methods:**
- `setMode(mode)`: Change LED effect mode
- `updateProximityEffect()`: Calculate directional glow
- `updateIntensity()`: Adjust LED brightness
- `updateAnimationSpeed()`: Modify animation timing
- `updateColor()`: Change LED color

### CSS Animations
- `pulseGlow`: Idle breathing effect
- `proximityGlow`: Proximity detection pulse
- `tapBlink`: Quick blink for tap feedback
- `processingPulse`: Steady processing pulse
- `successFlash`: Success celebration flash
- `errorPulse`: Error indication pulse

## Customization

### Adding New Effect Modes
1. Add CSS animation in `styles.css`
2. Add mode class handler in `app.js` `setMode()` method
3. Add button in HTML control panel
4. Optional: Add keyboard shortcut in `app.js`

### Modifying Animation Timing
Animations use CSS keyframes and can be adjusted in `styles.css`:
- Idle: 4s cycle (slow breathing)
- Proximity: 2s cycle (medium pulse)
- Processing: 1s cycle (steady pulse)
- Tap: 0.3s per blink
- Success/Error: 0.5s per flash

### Adjusting Device Appearance
The device dimensions and styling can be modified in `styles.css`:
- Device size: `.device-body` dimensions
- LED stroke width: `.led-arc path` stroke-width
- Glow intensity: filter drop-shadow values
- Border radius: Controls rounded corners

## Use Cases

### Design Review
- Present LED behavior concepts to stakeholders
- Compare different color schemes
- Test animation timing preferences
- Validate UX feedback patterns

### Development Testing
- Prototype LED state machine logic
- Test transition between states
- Validate timing and sequencing
- Debug edge cases

### Hardware Integration Planning
- Define LED brightness levels
- Establish animation specifications
- Document timing requirements
- Create reference for hardware team

## Future Enhancements

Potential features for future iterations:
- [ ] Multiple device themes
- [ ] Custom animation timeline editor
- [ ] Export animation specifications
- [ ] Record and replay interaction sequences
- [ ] Multi-zone LED control (separate segments)
- [ ] Audio feedback simulation
- [ ] Mobile touch simulation
- [ ] A/B testing mode for comparing effects
- [ ] Integration with actual hardware via WebUSB

## Browser Console API

The LED controller is exposed as `window.ledController` for testing in console:

```javascript
// Change mode programmatically
ledController.setMode('proximity');

// Access current state
console.log(ledController.currentMode);
console.log(ledController.intensity);

// Modify settings directly
ledController.intensity = 80;
ledController.updateIntensity();
```

## Troubleshooting

### LED Effects Not Showing
- Ensure browser supports CSS filters and animations
- Check browser console for JavaScript errors
- Try refreshing the page

### Animations Appear Choppy
- Close other browser tabs to free up resources
- Reduce animation speed slider
- Try a different browser

### Colors Not Updating
- Some browsers may cache color values
- Hard refresh the page (Cmd+Shift+R or Ctrl+Shift+R)

## Contributing

To extend or modify this simulator:
1. Fork or copy the project
2. Make changes to HTML/CSS/JS files
3. Test in multiple browsers
4. Document new features in README

## License

This is a prototype/development tool. Check with your organization for appropriate licensing.

## Contact

For questions or suggestions about the Kiosk LED simulator, contact your development team.

---

**Version**: 1.0.0  
**Last Updated**: November 4, 2025  
**Status**: Active Development

