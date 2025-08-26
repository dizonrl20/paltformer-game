/**
 * Level Generation and Management
 * Handles level creation, platform generation, and world themes
 */

import { WORLD_THEMES, PLATFORM_CONFIG, PLAYER_CONFIG } from './constants.js';

/**
 * Applies the visual theme for a specific level
 * @param {number} levelNum - Current level number (1-5)
 */
export function applyWorldTheme(levelNum) {
    const themeIndex = (levelNum - 1) % WORLD_THEMES.length;
    const theme = WORLD_THEMES[themeIndex];
    
    console.log(`Applying theme for Level ${levelNum}: ${theme.name}`);
    
    // Update Kaboom's background color directly
    setBackground(...theme.bgColor);
    
    // Update ground color
    get("ground").forEach(ground => {
        ground.color = rgb(...theme.groundColor);
    });
    
    // Update platform colors
    get("platform").forEach(platform => {
        platform.color = rgb(...theme.platformColor);
    });
    
    // Show world transition message
    add([
        text(`Entering ${theme.name}!`, {
            size: 32,
            font: "sans-serif"
        }),
        pos(width() / 2, height() / 2 - 100),
        anchor("center"),
        color(255, 255, 255),
        lifespan(3),
        z(100)
    ]);
    
    return theme;
}

/**
 * Generates level-specific platforms and challenges
 * @param {number} levelNum - Current level number
 * @returns {Object} Object containing generated platforms, enemies, and coins
 */
export function generateLevelContent(levelNum) {
    console.log(`Generating content for Level ${levelNum}...`);
    
    // Clear existing level content
    get("levelPlatform").forEach(platform => destroy(platform));
    get("levelEnemy").forEach(enemy => destroy(enemy));
    get("levelCoin").forEach(coin => destroy(coin));
    
    const theme = WORLD_THEMES[(levelNum - 1) % WORLD_THEMES.length];
    
    // Simple progressive scaling - more platforms but stay within screen
    const platformsPerLevel = 2 + (levelNum * 2); // Level 1: 4, Level 2: 6, etc.
    
    console.log(`Level ${levelNum}: ${platformsPerLevel} platforms`);
    
    const levelPlatforms = createPlatforms(platformsPerLevel, theme);
    const levelEnemies = createEnemies(levelNum, levelPlatforms);
    const levelCoins = createCoins(levelNum, levelPlatforms);
    
    console.log(`Level ${levelNum} generated: ${levelPlatforms.length} platforms, ${levelEnemies.length} enemies, ${levelCoins.length} coins`);
    return { platforms: levelPlatforms, enemies: levelEnemies, coins: levelCoins };
}

/**
 * Creates platforms with proper spacing based on Mario's dimensions
 * @param {number} platformCount - Number of platforms to create
 * @param {Object} theme - World theme object
 * @returns {Array} Array of created platform objects
 */
function createPlatforms(platformCount, theme) {
    const levelPlatforms = [];
    
    // Create platforms with exact spacing
    for (let i = 0; i < platformCount; i++) {
        // Distribute platforms in a 3-per-row pattern
        const row = Math.floor(i / 3);
        const col = i % 3;
        
        // Position calculation with exact spacing
        const baseX = 120;
        const platformX = baseX + (col * (PLATFORM_CONFIG.horizontalSpacing + PLATFORM_CONFIG.platformWidth));
        
        // Exact vertical spacing - 2 Mario heights apart
        const platformY = 420 - (row * PLATFORM_CONFIG.verticalSpacing);
        
        // Keep platforms within screen bounds
        const finalX = Math.max(40, Math.min(platformX, 800 - PLATFORM_CONFIG.platformWidth - 40));
        const finalY = Math.max(60, Math.min(platformY, 450));
        
        const platform = add([
            rect(PLATFORM_CONFIG.platformWidth, PLATFORM_CONFIG.platformHeight),
            color(...theme.platformColor),
            pos(finalX, finalY),
            area(),
            body({ isStatic: true }),
            "levelPlatform"
        ]);
        
        levelPlatforms.push(platform);
        console.log(`Created platform ${i+1} at (${finalX}, ${finalY}) - Row ${row}, Col ${col}`);
    }
    
    console.log(`Platform spacing: ${PLATFORM_CONFIG.horizontalSpacing}px horizontal (3 Mario widths), ${PLATFORM_CONFIG.verticalSpacing}px vertical (2 Mario heights)`);
    
    return levelPlatforms;
}

/**
 * Creates enemies for the level with increasing difficulty
 * @param {number} levelNum - Current level number
 * @param {Array} platforms - Array of platform objects
 * @returns {Array} Array of created enemy objects
 */
function createEnemies(levelNum, platforms) {
    const enemiesPerLevel = levelNum + 1;
    const levelEnemies = [];
    
    for (let i = 0; i < enemiesPerLevel; i++) {
        let enemyX, enemyY;
        
        if (i < platforms.length && Math.random() > 0.3) {
            // Place on a platform
            const platform = platforms[i % platforms.length];
            enemyX = platform.pos.x + (Math.random() * (platform.width - 30));
            enemyY = platform.pos.y - 25;
        } else {
            // Place on ground
            enemyX = 150 + Math.random() * 500;
            enemyY = 450;
        }
        
        // Create enemy based on type cycle
        const enemyType = i % 3; // Cycle through 3 enemy types
        let enemy;
        
        if (enemyType === 0) {
            // Goomba - basic enemy
            enemy = add([
                rect(20, 18),
                color(139, 69, 19),
                pos(enemyX, enemyY),
                area(),
                body(),
                "enemy",
                "levelEnemy",
                "goomba"
            ]);
        } else if (enemyType === 1) {
            // Koopa - shell enemy
            enemy = add([
                rect(22, 20),
                color(0, 100, 0),
                pos(enemyX, enemyY),
                area(),
                body(),
                "enemy",
                "levelEnemy",
                "koopa"
            ]);
        } else {
            // Piranha Plant - stationary enemy
            enemy = add([
                rect(24, 28),
                color(255, 0, 0),
                pos(enemyX, enemyY),
                area(),
                body({ isStatic: true }),
                "enemy",
                "levelEnemy",
                "piranha"
            ]);
        }
        
        levelEnemies.push(enemy);
        console.log(`Created ${enemyType === 0 ? 'Goomba' : enemyType === 1 ? 'Koopa' : 'Piranha'} at (${enemyX}, ${enemyY})`);
    }
    
    return levelEnemies;
}

/**
 * Creates coins for the level
 * @param {number} levelNum - Current level number
 * @param {Array} platforms - Array of platform objects
 * @returns {Array} Array of created coin objects
 */
function createCoins(levelNum, platforms) {
    const coinsPerLevel = 5 + levelNum;
    const levelCoins = [];
    
    for (let i = 0; i < coinsPerLevel; i++) {
        let coinX, coinY;
        
        if (i < platforms.length) {
            // Place coins on platforms
            const platform = platforms[i % platforms.length];
            coinX = platform.pos.x + (platform.width / 2);
            coinY = platform.pos.y - 30;
        } else {
            // Place additional coins on ground level or low platforms
            coinX = 100 + Math.random() * 600;
            coinY = 300 + Math.random() * 150;
        }
        
        const coin = add([
            circle(12),
            color(255, 215, 0),
            pos(coinX, coinY),
            area(),
            "coin",
            "levelCoin"
        ]);
        
        // Animate coin
        const originalY = coinY;
        coin.onUpdate(() => {
            coin.pos.y = originalY + Math.sin(time() * 4 + i) * 8;
            const scale = 1 + Math.sin(time() * 8 + i) * 0.15;
            coin.scale = vec2(scale, 1);
        });
        
        levelCoins.push(coin);
    }
    
    return levelCoins;
}
