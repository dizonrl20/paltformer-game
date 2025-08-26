/**
 * Main Game Logic and Initialization
 * Coordinates all game systems and manages game state
 */

import { GAME_CONFIG, PLAYER_CONFIG } from './constants.js';
import { createPlayer, resetPlayer } from './player.js';
import { applyWorldTheme, generateLevelContent } from './levels.js';
import { createHUD, updateHUD, showGameOverScreen, clearGameOverScreen, showMessage, showFloatingScore } from './ui.js';
import { setupControls, setupPlayerBoundaries, setupGameControls, updatePlayerAnimation } from './controls.js';

/**
 * Game state object
 */
let gameState = {
    gameWon: false,
    gameLost: false,
    score: 0,
    lives: GAME_CONFIG.defaultLives,
    level: 1,
    coinsCollected: 0,
    totalCoins: 0,
    isInvincible: false,
    speedBoost: false,
    jumpBoost: false
};

let player, playerParts, hudElements, controls;
let coins = [];
let enemies = [];

/**
 * Initializes the game
 */
export function initGame() {
    try {
        kaboom({
            width: GAME_CONFIG.width,
            height: GAME_CONFIG.height,
            background: [135, 206, 235], // Sky blue background
        });
        
        console.log("Kaboom.js initialized successfully!");
    } catch (error) {
        console.error("Error initializing Kaboom.js:", error);
        return;
    }

    // Set gravity
    setGravity(GAME_CONFIG.gravity);

    // Create basic level elements
    createBasicLevel();
    
    // Create player
    const playerData = createPlayer();
    player = playerData.player;
    playerParts = playerData.playerParts;

    // Create HUD
    hudElements = createHUD();

    // Setup controls
    controls = setupControls(player, playerParts, gameState);
    setupPlayerBoundaries(player, playerParts, gameState, () => {
        gameState.isCrouching = resetPlayer(player, playerParts);
    });
    setupGameControls(restartGame);

    // Setup player animation
    player.onUpdate(() => {
        updatePlayerAnimation(player, playerParts, controls.getCrouchState());
    });

    // Setup collision detection
    setupCollisions();

    // Generate initial level
    applyWorldTheme(gameState.level);
    const initialContent = generateLevelContent(gameState.level);
    updateCoinsArray(initialContent.coins);

    // Start main game loop
    onUpdate(() => {
        updateHUD(hudElements, gameState);
        checkGameState();
    });

    console.log("🎮 Super Mario Bros Style Platformer - 5 WORLDS EDITION!");
    console.log("📋 Features: 5 Different Worlds, More Platforms Each Level!");
    console.log("🎯 Objective: Complete all 5 worlds by collecting coins!");
}

/**
 * Creates the basic level structure (ground, initial platforms)
 */
function createBasicLevel() {
    // Create the ground
    add([
        rect(800, 100),
        color(0, 255, 0),
        pos(0, 500),
        area(),
        body({ isStatic: true }),
        "ground"
    ]);

    // Add basic platforms
    add([
        rect(200, 20),
        color(0, 200, 0),
        pos(300, 400),
        area(),
        body({ isStatic: true }),
        "platform"
    ]);

    add([
        rect(150, 20),
        color(0, 200, 0),
        pos(600, 300),
        area(),
        body({ isStatic: true }),
        "platform"
    ]);

    // Add highest platform at top right where Mario starts
    add([
        rect(120, 20),
        color(0, 180, 0),
        pos(650, 150),
        area(),
        body({ isStatic: true }),
        "platform",
        "startPlatform"
    ]);

    console.log("Basic level structure created");
}

/**
 * Sets up collision detection for all game objects
 */
function setupCollisions() {
    // Coin collection
    player.onCollide("coin", (coin) => {
        if (coin.is("levelCoin")) {
            destroy(coin);
            gameState.coinsCollected++;
            gameState.score += 100;
            showFloatingScore(100, coin.pos.x, coin.pos.y);
            
            // Remove from coins array
            const index = coins.indexOf(coin);
            if (index > -1) coins.splice(index, 1);
            
            // Check if level complete
            if (gameState.coinsCollected >= gameState.totalCoins) {
                if (gameState.level >= GAME_CONFIG.maxLevel) {
                    gameState.gameWon = true;
                } else {
                    nextLevel();
                }
            }
        }
    });

    // Enemy collision
    player.onCollide("enemy", (enemy) => {
        if (!gameState.isInvincible) {
            gameState.lives--;
            if (gameState.lives <= 0) {
                gameState.gameLost = true;
            } else {
                gameState.isCrouching = resetPlayer(player, playerParts);
                showMessage("HIT BY ENEMY!", player.pos.x, player.pos.y - 40, [255, 0, 0], 1.5);
            }
        }
    });
}

/**
 * Advances to the next level
 */
function nextLevel() {
    gameState.level++;
    gameState.coinsCollected = 0;
    gameState.score += 500; // Level completion bonus
    
    console.log(`Advancing to Level ${gameState.level}`);
    
    // Apply new world theme
    applyWorldTheme(gameState.level);
    
    // Reset player position
    gameState.isCrouching = resetPlayer(player, playerParts);
    
    // Generate new level content
    const newContent = generateLevelContent(gameState.level);
    updateCoinsArray(newContent.coins);
    
    showMessage(`Level ${gameState.level} Start!`, 400, 200, [255, 215, 0], 2);
}

/**
 * Updates the coins array with new level coins
 * @param {Array} newCoins - Array of new coin objects
 */
function updateCoinsArray(newCoins) {
    // Clear old coins array
    coins.length = 0;
    
    // Add new coins
    newCoins.forEach(coin => coins.push(coin));
    gameState.totalCoins = coins.length;
    
    console.log(`Updated coins array with ${gameState.totalCoins} coins`);
}

/**
 * Checks game state and handles win/lose conditions
 */
function checkGameState() {
    if (gameState.gameWon && !get("winText").length) {
        showGameOverScreen(true, gameState.score, gameState.level);
        player.paused = true;
        get("enemy").forEach(e => e.paused = true);
    } else if (gameState.gameLost && !get("gameOverText").length) {
        showGameOverScreen(false, gameState.score, gameState.level);
        player.paused = true;
        get("enemy").forEach(e => e.paused = true);
    }
}

/**
 * Restarts the entire game
 */
function restartGame() {
    // Reset game state
    gameState = {
        gameWon: false,
        gameLost: false,
        score: 0,
        lives: GAME_CONFIG.defaultLives,
        level: 1,
        coinsCollected: 0,
        totalCoins: 0,
        isInvincible: false,
        speedBoost: false,
        jumpBoost: false
    };
    
    // Clear UI elements
    clearGameOverScreen();
    
    // Reset player
    gameState.isCrouching = resetPlayer(player, playerParts);
    
    // Unpause everything
    get("enemy").forEach(e => e.paused = false);
    
    // Restart level 1
    applyWorldTheme(1);
    const restartContent = generateLevelContent(1);
    updateCoinsArray(restartContent.coins);
    
    console.log("Game restarted!");
}

// Initialize the game when module loads
initGame();
