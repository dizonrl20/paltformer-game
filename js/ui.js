/**
 * User Interface and HUD Management
 * Handles all UI elements, HUD updates, and game state display
 */

import { WORLD_THEMES } from './constants.js';

/**
 * Creates all HUD elements for the game
 * @returns {Object} Object containing all HUD element references
 */
export function createHUD() {
    const hudElements = {
        score: add([text("Score: 0", { size: 18 }), pos(10, 10), color(255, 255, 255), "hud"]),
        lives: add([text("Lives: ♥♥♥", { size: 18 }), pos(10, 35), color(255, 100, 100), "hud"]),
        coins: add([text("Coins: 0/5", { size: 18 }), pos(10, 60), color(255, 215, 0), "hud"]),
        level: add([text("Level: 1", { size: 18 }), pos(10, 85), color(150, 255, 150), "hud"]),
        world: add([text("World: Grassland World", { size: 16 }), pos(10, 110), color(150, 255, 150), "hud"]),
        powerups: add([text("", { size: 14 }), pos(10, 135), color(255, 255, 255), "hud"]),
        controls: add([text("← → MOVE | SPACE JUMP | ↓/S CROUCH", { size: 12 }), pos(10, 560), color(200, 200, 200), "hud"]),
        objectives: add([text("Collect all coins to advance! More platforms each level!", { size: 12 }), pos(10, 580), color(200, 200, 200), "hud"])
    };
    
    return hudElements;
}

/**
 * Updates all HUD elements with current game state
 * @param {Object} hudElements - HUD elements object
 * @param {Object} gameState - Current game state
 */
export function updateHUD(hudElements, gameState) {
    if (!hudElements.score.exists()) return;
    
    // Update score
    hudElements.score.text = `Score: ${gameState.score}`;
    
    // Lives display with hearts - prevent negative values
    const filledHearts = Math.max(0, gameState.lives);
    const emptyHearts = Math.max(0, 3 - gameState.lives);
    const hearts = "♥".repeat(filledHearts) + "♡".repeat(emptyHearts);
    hudElements.lives.text = `Lives: ${hearts}`;
    
    // Update coins and level
    hudElements.coins.text = `Coins: ${gameState.coinsCollected}/${gameState.totalCoins}`;
    hudElements.level.text = `Level: ${gameState.level}`;
    
    // Update world name
    const themeIndex = (gameState.level - 1) % WORLD_THEMES.length;
    const currentTheme = WORLD_THEMES[themeIndex];
    hudElements.world.text = `World: ${currentTheme.name}`;
    
    // Update power-up display
    const powerupTexts = [];
    if (gameState.isInvincible) powerupTexts.push("⭐ INVINCIBLE");
    if (gameState.speedBoost) powerupTexts.push("💨 SPEED BOOST");
    if (gameState.jumpBoost) powerupTexts.push("🦘 JUMP BOOST");
    hudElements.powerups.text = powerupTexts.join(" | ");
}

/**
 * Shows a temporary message on screen
 * @param {string} message - Message to display
 * @param {number} x - X position (default: center)
 * @param {number} y - Y position (default: center)
 * @param {Array} color - RGB color array (default: white)
 * @param {number} duration - Duration in seconds (default: 2)
 * @param {number} size - Font size (default: 24)
 */
export function showMessage(message, x = 400, y = 300, color = [255, 255, 255], duration = 2, size = 24) {
    add([
        text(message, { size: size }),
        pos(x, y),
        anchor("center"),
        color(...color),
        lifespan(duration),
        z(100)
    ]);
}

/**
 * Creates and shows the game over screen
 * @param {boolean} won - Whether the player won or lost
 * @param {number} score - Final score
 * @param {number} level - Final level reached
 */
export function showGameOverScreen(won, score, level) {
    if (won) {
        // Victory screen
        add([
            text("🎉 CONGRATULATIONS! 🎉", { size: 48 }),
            pos(width() / 2, height() / 2 - 100),
            anchor("center"),
            color(255, 215, 0),
            "winText"
        ]);
        
        add([
            text(`All 5 worlds completed!`, { size: 32 }),
            pos(width() / 2, height() / 2 - 50),
            anchor("center"),
            color(255, 255, 255),
            "winText"
        ]);
        
        add([
            text(`Final Score: ${score}`, { size: 24 }),
            pos(width() / 2, height() / 2),
            anchor("center"),
            color(150, 255, 150),
            "winText"
        ]);
        
        add([
            text("Press R to play again!", { size: 20 }),
            pos(width() / 2, height() / 2 + 50),
            anchor("center"),
            color(200, 200, 200),
            "playAgainText"
        ]);
    } else {
        // Game over screen
        add([
            text("💀 GAME OVER 💀", { size: 48 }),
            pos(width() / 2, height() / 2 - 50),
            anchor("center"),
            color(255, 0, 0),
            "gameOverText"
        ]);
        
        add([
            text(`Level Reached: ${level}`, { size: 24 }),
            pos(width() / 2, height() / 2),
            anchor("center"),
            color(255, 255, 255),
            "gameOverText"
        ]);
        
        add([
            text(`Final Score: ${score}`, { size: 24 }),
            pos(width() / 2, height() / 2 + 30),
            anchor("center"),
            color(150, 255, 150),
            "gameOverText"
        ]);
        
        add([
            text("Press R to restart!", { size: 20 }),
            pos(width() / 2, height() / 2 + 70),
            anchor("center"),
            color(200, 200, 200),
            "restartText"
        ]);
    }
}

/**
 * Clears all game over screen elements
 */
export function clearGameOverScreen() {
    get("winText").forEach(obj => destroy(obj));
    get("playAgainText").forEach(obj => destroy(obj));
    get("gameOverText").forEach(obj => destroy(obj));
    get("restartText").forEach(obj => destroy(obj));
}

/**
 * Creates animated floating score text
 * @param {number} points - Points to display
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {Array} color - RGB color array
 */
export function showFloatingScore(points, x, y, color = [255, 215, 0]) {
    const scoreText = add([
        text(`+${points}`, { size: 18 }),
        pos(x, y),
        color(...color),
        lifespan(1.5),
        z(50)
    ]);
    
    // Animate the score floating upward
    scoreText.onUpdate(() => {
        scoreText.pos.y -= 50 * dt();
        scoreText.opacity = scoreText.lifespan / 1.5;
    });
}
