/**
 * Player Character Management
 * Handles player creation, movement, controls, and visual updates
 */

import { PLAYER_CONFIG, GAME_CONFIG } from './constants.js';

/**
 * Creates the Mario-style player character with detailed sprite parts
 * @param {number} x - Starting X position
 * @param {number} y - Starting Y position
 * @returns {Object} Player object with all body parts
 */
export function createPlayer(x = PLAYER_CONFIG.startX, y = PLAYER_CONFIG.startY) {
    // Main player body
    const player = add([
        rect(PLAYER_CONFIG.width, PLAYER_CONFIG.height),
        color(0, 100, 255), // Blue overalls
        pos(x, y),
        area(),
        body(),
        "player"
    ]);

    // Player body parts for detailed Mario look
    const playerParts = {
        head: add([circle(12), color(255, 200, 150), pos(x + 14, y - 12), "playerPart"]),
        hat: add([rect(24, 10), color(255, 0, 0), pos(x + 2, y - 22), "playerPart"]),
        hatBrim: add([rect(28, 4), color(200, 0, 0), pos(x, y - 18), "playerPart"]),
        leftEye: add([circle(2), color(0, 0, 0), pos(x + 10, y - 12), "playerPart"]),
        rightEye: add([circle(2), color(0, 0, 0), pos(x + 18, y - 12), "playerPart"]),
        mustache: add([rect(12, 4), color(139, 69, 19), pos(x + 8, y - 6), "playerPart"]),
        leftSuspender: add([rect(3, 20), color(0, 80, 200), pos(x + 6, y - 2), "playerPart"]),
        rightSuspender: add([rect(3, 20), pos(x + 19, y - 2), color(0, 80, 200), "playerPart"]),
        leftButton: add([circle(2), color(255, 255, 0), pos(x + 8, y + 5), "playerPart"]),
        rightButton: add([circle(2), color(255, 255, 0), pos(x + 20, y + 5), "playerPart"]),
        leftGlove: add([circle(4), color(255, 255, 255), pos(x - 2, y + 10), "playerPart"]),
        rightGlove: add([circle(4), color(255, 255, 255), pos(x + 30, y + 10), "playerPart"]),
        leftShoe: add([rect(8, 6), color(139, 69, 19), pos(x + 2, y + 30), "playerPart"]),
        rightShoe: add([rect(8, 6), color(139, 69, 19), pos(x + 18, y + 30), "playerPart"])
    };

    console.log("Mario-style player created with detailed sprite!");
    
    return { player, playerParts };
}

/**
 * Updates all player body parts to follow the main player body
 * @param {Object} player - Main player object
 * @param {Object} playerParts - Object containing all player body parts
 * @param {boolean} isCrouching - Whether the player is currently crouching
 */
export function updatePlayerParts(player, playerParts, isCrouching = false) {
    const baseX = player.pos.x;
    const baseY = player.pos.y;
    
    if (isCrouching) {
        // Crouched pose - body parts closer together and lower
        playerParts.head.pos = vec2(baseX + 14, baseY - 7);
        playerParts.hat.pos = vec2(baseX + 2, baseY - 17);
        playerParts.hatBrim.pos = vec2(baseX, baseY - 13);
        playerParts.leftEye.pos = vec2(baseX + 10, baseY - 7);
        playerParts.rightEye.pos = vec2(baseX + 18, baseY - 7);
        playerParts.mustache.pos = vec2(baseX + 8, baseY - 1);
        playerParts.leftSuspender.pos = vec2(baseX + 6, baseY + 3);
        playerParts.rightSuspender.pos = vec2(baseX + 19, baseY + 3);
        playerParts.leftButton.pos = vec2(baseX + 8, baseY + 8);
        playerParts.rightButton.pos = vec2(baseX + 20, baseY + 8);
        playerParts.leftGlove.pos = vec2(baseX - 2, baseY + 12);
        playerParts.rightGlove.pos = vec2(baseX + 30, baseY + 12);
        playerParts.leftShoe.pos = vec2(baseX + 2, baseY + 18);
        playerParts.rightShoe.pos = vec2(baseX + 18, baseY + 18);
    } else {
        // Normal standing pose
        playerParts.head.pos = vec2(baseX + 14, baseY - 12);
        playerParts.hat.pos = vec2(baseX + 2, baseY - 22);
        playerParts.hatBrim.pos = vec2(baseX, baseY - 18);
        playerParts.leftEye.pos = vec2(baseX + 10, baseY - 12);
        playerParts.rightEye.pos = vec2(baseX + 18, baseY - 12);
        playerParts.mustache.pos = vec2(baseX + 8, baseY - 6);
        playerParts.leftSuspender.pos = vec2(baseX + 6, baseY - 2);
        playerParts.rightSuspender.pos = vec2(baseX + 19, baseY - 2);
        playerParts.leftButton.pos = vec2(baseX + 8, baseY + 5);
        playerParts.rightButton.pos = vec2(baseX + 20, baseY + 5);
        playerParts.leftGlove.pos = vec2(baseX - 2, baseY + 10);
        playerParts.rightGlove.pos = vec2(baseX + 30, baseY + 10);
        playerParts.leftShoe.pos = vec2(baseX + 2, baseY + 30);
        playerParts.rightShoe.pos = vec2(baseX + 18, baseY + 30);
    }
}

/**
 * Handles crouching mechanics - makes Mario 40% smaller
 * @param {Object} player - Main player object
 * @param {Object} playerParts - Player body parts
 * @param {boolean} crouching - Whether to crouch or stand
 * @param {boolean} currentCrouchState - Current crouch state
 * @returns {boolean} New crouch state
 */
export function setCrouch(player, playerParts, crouching, currentCrouchState) {
    if (crouching === currentCrouchState) return currentCrouchState;
    
    if (crouching) {
        const originalY = player.pos.y;
        player.width = Math.round(PLAYER_CONFIG.width * PLAYER_CONFIG.crouchScale);
        player.height = Math.round(PLAYER_CONFIG.height * PLAYER_CONFIG.crouchScale);
        player.pos.y = originalY + (PLAYER_CONFIG.height - player.height);
        console.log("Mario is now crouching - 40% smaller!");
    } else {
        const originalY = player.pos.y;
        player.width = PLAYER_CONFIG.width;
        player.height = PLAYER_CONFIG.height;
        player.pos.y = originalY - (PLAYER_CONFIG.height - Math.round(PLAYER_CONFIG.height * PLAYER_CONFIG.crouchScale));
        console.log("Mario is now standing - normal size!");
    }
    
    updatePlayerParts(player, playerParts, crouching);
    return crouching;
}

/**
 * Resets player to starting position
 * @param {Object} player - Main player object
 * @param {Object} playerParts - Player body parts
 * @returns {boolean} Reset crouch state (false)
 */
export function resetPlayer(player, playerParts) {
    player.pos = vec2(PLAYER_CONFIG.startX, PLAYER_CONFIG.startY);
    const crouchState = setCrouch(player, playerParts, false, true); // Force reset crouch
    updatePlayerParts(player, playerParts, false);
    player.paused = false;
    return false; // Return reset crouch state
}
