/**
 * Game Constants and Configuration
 * Contains all game constants, world themes, and configuration values
 */

// Game state constants
export const GAME_CONFIG = {
    width: 800,
    height: 600,
    gravity: 800,
    maxLevel: 5,
    defaultLives: 3,
    playerSpeed: 200,
    boostedSpeed: 300,
    jumpForce: 420,
    boostedJumpForce: 560
};

// Player dimensions and spacing
export const PLAYER_CONFIG = {
    width: 28,
    height: 36,
    startX: 675,
    startY: 130,
    crouchScale: 0.6
};

// Platform spacing based on Mario's dimensions
export const PLATFORM_CONFIG = {
    verticalSpacing: PLAYER_CONFIG.height * 2, // 72px - 2 Mario heights
    horizontalSpacing: PLAYER_CONFIG.width * 3, // 84px - 3 Mario widths
    platformWidth: 80,
    platformHeight: 20
};

// World themes for different levels
export const WORLD_THEMES = [
    {
        name: "Grassland World",
        bgColor: [135, 206, 235], // Sky blue
        groundColor: [34, 139, 34], // Forest green
        platformColor: [0, 128, 0] // Green
    },
    {
        name: "Desert World", 
        bgColor: [255, 218, 185], // Peach
        groundColor: [238, 203, 173], // Navajo white
        platformColor: [205, 133, 63] // Peru
    },
    {
        name: "Ice World",
        bgColor: [176, 224, 230], // Powder blue
        groundColor: [240, 248, 255], // Alice blue
        platformColor: [135, 206, 250] // Light sky blue
    },
    {
        name: "Volcano World",
        bgColor: [105, 105, 105], // Dim gray
        groundColor: [139, 69, 19], // Saddle brown
        platformColor: [160, 82, 45] // Saddle brown
    },
    {
        name: "Sky World",
        bgColor: [135, 206, 235], // Sky blue
        groundColor: [255, 255, 255], // White clouds
        platformColor: [220, 220, 220] // Light gray
    }
];

// Enemy configuration
export const ENEMY_CONFIG = {
    goomba: {
        width: 20,
        height: 18,
        color: [139, 69, 19], // Brown
        speed: 50,
        jumpForce: 300
    },
    koopa: {
        width: 22,
        height: 20,
        shellColor: [0, 100, 0], // Dark green
        bodyColor: [255, 255, 0], // Yellow
        speed: 80
    },
    piranha: {
        width: 24,
        height: 28,
        stemColor: [0, 128, 0], // Green
        headColor: [255, 0, 0], // Red
        speed: 30
    }
};

// Power-up types
export const POWERUP_TYPES = {
    SPEED: { name: "Speed Boost", color: [255, 255, 0], duration: 10000 },
    JUMP: { name: "Jump Boost", color: [0, 255, 0], duration: 8000 },
    INVINCIBILITY: { name: "Invincibility", color: [255, 0, 255], duration: 5000 }
};
