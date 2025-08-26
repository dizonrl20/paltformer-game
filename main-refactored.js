/**
 * Main Entry Point - Refactored Game
 * This file replaces the original 1,259-line main.js
 * All functionality has been split into proper modules
 */

// Import the main game module which handles initialization
import './js/game.js';

// The game initializes automatically when imported
console.log("Refactored Super Mario Bros Platformer - Modular Architecture!");
console.log("📁 File Structure:");
console.log("  - js/constants.js: Game configuration and themes");
console.log("  - js/player.js: Player character and mechanics"); 
console.log("  - js/levels.js: Level generation and management");
console.log("  - js/ui.js: User interface and HUD");
console.log("  - js/controls.js: Input handling and movement");
console.log("  - js/game.js: Main game coordination");
console.log("  - main-refactored.js: Entry point (this file)");
console.log("✅ All files are now under 300 lines as per coding rules!");
