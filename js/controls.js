/**
 * Input Controls and Player Movement
 * Handles all keyboard input, player movement, and control logic
 */

import { GAME_CONFIG } from './constants.js';
import { setCrouch, updatePlayerParts } from './player.js';

/**
 * Sets up all player movement and input controls
 * @param {Object} player - Main player object
 * @param {Object} playerParts - Player body parts object
 * @param {Object} gameState - Current game state
 * @returns {Object} Control state object
 */
export function setupControls(player, playerParts, gameState) {
    let isCrouching = false;
    
    // Enhanced player movement controls with power-ups
    onKeyDown("left", () => {
        if (player.paused) return;
        const moveSpeed = gameState.speedBoost ? GAME_CONFIG.boostedSpeed : GAME_CONFIG.playerSpeed;
        player.move(-moveSpeed, 0);
    });

    onKeyDown("right", () => {
        if (player.paused) return;
        const moveSpeed = gameState.speedBoost ? GAME_CONFIG.boostedSpeed : GAME_CONFIG.playerSpeed;
        player.move(moveSpeed, 0);
    });

    onKeyPress("space", () => {
        if (player.paused) return;
        // Jump only if player is on ground and not crouching
        if (player.isGrounded() && !isCrouching) {
            const jumpForce = gameState.jumpBoost ? GAME_CONFIG.boostedJumpForce : GAME_CONFIG.jumpForce;
            player.jump(jumpForce);
        }
    });

    // Crouch controls
    onKeyDown("down", () => {
        if (player.paused) return;
        isCrouching = setCrouch(player, playerParts, true, isCrouching);
    });

    onKeyRelease("down", () => {
        if (player.paused) return;
        isCrouching = setCrouch(player, playerParts, false, isCrouching);
    });

    // Alternative crouch control with 's' key
    onKeyDown("s", () => {
        if (player.paused) return;
        isCrouching = setCrouch(player, playerParts, true, isCrouching);
    });

    onKeyRelease("s", () => {
        if (player.paused) return;
        isCrouching = setCrouch(player, playerParts, false, isCrouching);
    });
    
    return {
        getCrouchState: () => isCrouching,
        setCrouchState: (state) => {
            isCrouching = setCrouch(player, playerParts, state, isCrouching);
            return isCrouching;
        }
    };
}

/**
 * Sets up player movement boundaries and fall detection
 * @param {Object} player - Main player object
 * @param {Object} playerParts - Player body parts object
 * @param {Object} gameState - Current game state
 * @param {Function} resetPlayerCallback - Function to call when player needs reset
 */
export function setupPlayerBoundaries(player, playerParts, gameState, resetPlayerCallback) {
    player.onUpdate(() => {
        // Prevent player from going off the left side
        if (player.pos.x < 0) {
            player.pos.x = 0;
        }
        // Prevent player from going off the right side
        if (player.pos.x > width() - player.width) {
            player.pos.x = width() - player.width;
        }
        
        // Reset player if they fall off the bottom
        if (player.pos.y > height()) {
            gameState.lives--;
            if (gameState.lives <= 0) {
                gameState.gameLost = true;
            } else {
                resetPlayerCallback();
                add([text("FELL OFF!", { size: 18 }), pos(400, 300), color(255, 0, 0), lifespan(2)]);
            }
        }
    });
}

/**
 * Sets up game restart controls
 * @param {Function} restartGameCallback - Function to call when restarting game
 */
export function setupGameControls(restartGameCallback) {
    onKeyPress("r", () => {
        restartGameCallback();
    });
}

/**
 * Adds walking animation to player parts
 * @param {Object} player - Main player object
 * @param {Object} playerParts - Player body parts object
 * @param {boolean} isCrouching - Current crouch state
 */
export function updatePlayerAnimation(player, playerParts, isCrouching) {
    updatePlayerParts(player, playerParts, isCrouching);
    
    // Walking animation - move arms and legs when moving
    const isMoving = Math.abs(player.vel.x) > 10;
    if (isMoving) {
        // Arm movement while walking
        const armSwing = Math.sin(time() * 10) * 4;
        playerParts.leftGlove.pos.y = player.pos.y + 10 + armSwing;
        playerParts.rightGlove.pos.y = player.pos.y + 10 - armSwing;
        
        // Foot movement while walking
        const footStep = Math.sin(time() * 12) * 2;
        playerParts.leftShoe.pos.x = player.pos.x + 2 + footStep;
        playerParts.rightShoe.pos.x = player.pos.x + 18 - footStep;
        
        // Slight body bounce while walking
        const bounce = Math.sin(time() * 8) * 1;
        player.pos.y = player.pos.y - bounce;
        
        // Eye direction based on movement
        if (player.vel.x > 0) { // Moving right
            playerParts.leftEye.pos.x = player.pos.x + 11;
            playerParts.rightEye.pos.x = player.pos.x + 19;
        } else if (player.vel.x < 0) { // Moving left
            playerParts.leftEye.pos.x = player.pos.x + 9;
            playerParts.rightEye.pos.x = player.pos.x + 17;
        }
    } else {
        // Reset eye position when standing still
        playerParts.leftEye.pos.x = player.pos.x + 10;
        playerParts.rightEye.pos.x = player.pos.x + 18;
    }
    
    // Jumping animation - hat slightly moves up
    if (!player.isGrounded()) {
        playerParts.hat.pos.y = player.pos.y - 24;
        playerParts.hatBrim.pos.y = player.pos.y - 20;
    } else {
        playerParts.hat.pos.y = player.pos.y - 22;
        playerParts.hatBrim.pos.y = player.pos.y - 18;
    }
}
