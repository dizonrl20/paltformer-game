// Initialize Kaboom with configuration
try {
    kaboom({
        width: 800,
        height: 600,
        background: [135, 206, 235], // Sky blue background
    });
    
    console.log("Kaboom.js initialized successfully!");
} catch (error) {
    console.error("Error initializing Kaboom.js:", error);
}

// Define gravity strength (reduced for better control)
setGravity(800);

// Game state variables
let gameWon = false;
let gameLost = false;
let score = 0;
let lives = 3;
let level = 1;
let coinsCollected = 0;
let totalCoins = 0;
let isInvincible = false;
let speedBoost = false;
let jumpBoost = false;
let isCrouching = false;

// World themes for different levels
const worldThemes = [
    {
        name: "Grassland World",
        bgColor: [135, 206, 235], // Sky blue
        groundColor: [34, 139, 34], // Forest green
        platformColor: [0, 200, 0] // Darker green
    },
    {
        name: "Desert World", 
        bgColor: [255, 218, 185], // Sandy beige
        groundColor: [194, 178, 128], // Sand brown
        platformColor: [160, 142, 95] // Dark sand
    },
    {
        name: "Ice World",
        bgColor: [176, 224, 230], // Light blue
        groundColor: [176, 196, 222], // Light steel blue  
        platformColor: [135, 206, 250] // Sky blue
    },
    {
        name: "Volcano World",
        bgColor: [139, 69, 19], // Saddle brown
        groundColor: [128, 0, 0], // Dark red
        platformColor: [105, 105, 105] // Dark gray
    },
    {
        name: "Sky World",
        bgColor: [230, 230, 250], // Lavender
        groundColor: [255, 255, 255], // White clouds
        platformColor: [220, 220, 220] // Light gray
    }
];

// Function to apply world theme
function applyWorldTheme(levelNum) {
    const themeIndex = (levelNum - 1) % worldThemes.length;
    const theme = worldThemes[themeIndex];
    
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
    get("movingPlatform").forEach(platform => {
        platform.color = rgb(...theme.platformColor);
    });
    
    // Show world transition message
    add([
        text(`${theme.name}`, {
            size: 36,
            font: "sans-serif"
        }),
        pos(width() / 2, height() / 2 - 100),
        anchor("center"),
        color(255, 255, 255),
        lifespan(3),
        z(100) // Put it in front
    ]);
    
    return theme;
}

// Create Mario-style player character with detailed sprite
const player = add([
    rect(28, 36),           // Main body (overalls)
    color(0, 100, 255),     // Blue overalls
    pos(675, 130),          // Starting position (on top right platform)
    area(),                 // Enable collision detection
    body(),                 // Enable physics (gravity, collision response)
    "player"                // Tag for identification
]);

// Player body parts for detailed Mario look
const playerParts = {
    // Head (skin colored circle for rounder look)
    head: add([circle(12), color(255, 200, 150), pos(675 + 14, 130 - 12), "playerPart"]),
    
    // Mario's iconic red hat
    hat: add([rect(24, 10), color(255, 0, 0), pos(675 + 2, 130 - 22), "playerPart"]),
    hatBrim: add([rect(28, 4), color(200, 0, 0), pos(675, 130 - 18), "playerPart"]),
    
    // Eyes
    leftEye: add([circle(2), color(0, 0, 0), pos(675 + 10, 130 - 12), "playerPart"]),
    rightEye: add([circle(2), color(0, 0, 0), pos(675 + 18, 130 - 12), "playerPart"]),
    
    // Iconic mustache
    mustache: add([rect(12, 4), color(139, 69, 19), pos(675 + 8, 130 - 6), "playerPart"]),
    
    // Overalls details
    leftSuspender: add([rect(3, 20), color(0, 80, 200), pos(675 + 6, 130 - 2), "playerPart"]),
    rightSuspender: add([rect(3, 20), pos(675 + 19, 130 - 2), color(0, 80, 200), "playerPart"]),
    
    // Buttons on overalls
    leftButton: add([circle(2), color(255, 255, 0), pos(675 + 8, 130 + 5), "playerPart"]),
    rightButton: add([circle(2), color(255, 255, 0), pos(675 + 20, 130 + 5), "playerPart"]),
    
    // Gloves (hands)
    leftGlove: add([circle(4), color(255, 255, 255), pos(675 - 2, 130 + 10), "playerPart"]),
    rightGlove: add([circle(4), color(255, 255, 255), pos(675 + 30, 130 + 10), "playerPart"]),
    
    // Shoes
    leftShoe: add([rect(8, 6), color(139, 69, 19), pos(675 + 2, 130 + 30), "playerPart"]),
    rightShoe: add([rect(8, 6), color(139, 69, 19), pos(675 + 18, 130 + 30), "playerPart"]),
};

console.log("Mario-style player created with detailed sprite!");

// Function to handle crouching - makes Mario 40% smaller (60% of original size)
function setCrouch(crouching) {
    if (crouching === isCrouching) return; // No change needed
    
    isCrouching = crouching;
    
    if (isCrouching) {
        // Make Mario smaller (60% of original size)
        const originalY = player.pos.y;
        player.width = 17; // 28 * 0.6 ≈ 17
        player.height = 22; // 36 * 0.6 ≈ 22
        
        // Adjust position so Mario crouches down (not up)
        player.pos.y = originalY + 14; // Move down by the height difference (36-22=14)
        
        console.log("Mario is now crouching - 40% smaller!");
    } else {
        // Return to normal size
        const originalY = player.pos.y;
        player.width = 28; // Original width
        player.height = 36; // Original height
        
        // Adjust position back up
        player.pos.y = originalY - 14; // Move back up
        
        console.log("Mario is now standing - normal size!");
    }
    
    // Update all body parts to new position
    updatePlayerParts();
}

// Function to update all player parts to follow main body
function updatePlayerParts() {
    const baseX = player.pos.x;
    const baseY = player.pos.y;
    
    // Update all body parts relative to main player position
    // Adjust positioning based on crouching state
    if (isCrouching) {
        // Crouched pose - body parts closer together and lower
        playerParts.head.pos = vec2(baseX + 14, baseY - 7);  // Head lower
        playerParts.hat.pos = vec2(baseX + 2, baseY - 17);   // Hat lower
        playerParts.hatBrim.pos = vec2(baseX, baseY - 13);   // Brim lower
        playerParts.leftEye.pos = vec2(baseX + 10, baseY - 7);
        playerParts.rightEye.pos = vec2(baseX + 18, baseY - 7);
        playerParts.mustache.pos = vec2(baseX + 8, baseY - 1);
        playerParts.leftSuspender.pos = vec2(baseX + 6, baseY + 3);  // Suspenders compressed
        playerParts.rightSuspender.pos = vec2(baseX + 19, baseY + 3);
        playerParts.leftButton.pos = vec2(baseX + 8, baseY + 8);
        playerParts.rightButton.pos = vec2(baseX + 20, baseY + 8);
        playerParts.leftGlove.pos = vec2(baseX - 2, baseY + 12);     // Hands slightly lower
        playerParts.rightGlove.pos = vec2(baseX + 30, baseY + 12);
        playerParts.leftShoe.pos = vec2(baseX + 2, baseY + 18);      // Feet closer to body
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

// Make all parts follow the player with walking animation
player.onUpdate(() => {
    updatePlayerParts();
    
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
});

// Create the ground - a green platform at the bottom
const ground = add([
    rect(800, 100),         // Ground spans full width, 100px tall
    color(0, 255, 0),       // Green color
    pos(0, 500),            // Position at bottom of screen
    area(),                 // Enable collision detection
    body({ isStatic: true }), // Make it solid (static body that doesn't move)
    "ground"                // Tag for identification
]);

console.log("Ground created:", ground);

// Add some additional platforms to make it more interesting
const platform1 = add([
    rect(200, 20),          // Platform dimensions
    color(0, 200, 0),       // Darker green
    pos(300, 400),          // Position in mid-air
    area(),
    body({ isStatic: true }), // Static platform
    "platform"
]);

const platform2 = add([
    rect(150, 20),
    color(0, 200, 0),
    pos(600, 300),
    area(),
    body({ isStatic: true }), // Static platform
    "platform"
]);

// Add highest platform at top right where Mario will start
const topRightPlatform = add([
    rect(120, 20),
    color(0, 180, 0),       // Slightly different green
    pos(650, 150),          // Top right position
    area(),
    body({ isStatic: true }),
    "platform",
    "startPlatform"         // Special tag for starting platform
]);

console.log("Platform 1 created:", platform1);
console.log("Platform 2 created:", platform2);
console.log("Top right starting platform created:", topRightPlatform);

// Add moving platforms for dynamic challenges
const movingPlatform1 = add([
    rect(120, 15), color(0, 150, 150), pos(450, 350), area(), body({ isStatic: true }), "movingPlatform"
]);
movingPlatform1.moveRange = { min: 450, max: 600 };
movingPlatform1.moveSpeed = 50;
movingPlatform1.direction = 1;

const movingPlatform2 = add([
    rect(100, 15), color(150, 0, 150), pos(100, 200), area(), body({ isStatic: true }), "movingPlatform"
]);
movingPlatform2.moveRange = { min: 100, max: 300 };
movingPlatform2.moveSpeed = 80;
movingPlatform2.direction = 1;

// Moving platform logic
[movingPlatform1, movingPlatform2].forEach(platform => {
    platform.onUpdate(() => {
        // Move the platform
        platform.move(platform.moveSpeed * platform.direction, 0);
        
        // Reverse direction at boundaries
        if (platform.pos.x >= platform.moveRange.max) platform.direction = -1;
        else if (platform.pos.x <= platform.moveRange.min) platform.direction = 1;
    });
});

console.log("Moving platforms created");

// Create multiple coins scattered across the level
const coins = [
    // Coin on first platform
    add([circle(12), color(255, 215, 0), pos(350, 340), area(), "coin"]),
    // Coin on second platform  
    add([circle(12), color(255, 215, 0), pos(650, 240), area(), "coin"]),
    // Coin on ground level
    add([circle(12), color(255, 215, 0), pos(200, 450), area(), "coin"]),
    // Hidden coin in tricky spot
    add([circle(12), color(255, 215, 0), pos(500, 450), area(), "coin"]),
    // High coin requiring good timing
    add([circle(12), color(255, 215, 0), pos(720, 200), area(), "coin"]),
];

totalCoins = coins.length;
console.log(`Created ${totalCoins} coins`);

// Add Power-ups
const powerups = [
    // Speed Boost - Blue star
    add([
        polygon([vec2(0, -15), vec2(4, -4), vec2(15, -4), vec2(6, 2), vec2(10, 13), vec2(0, 7), vec2(-10, 13), vec2(-6, 2), vec2(-15, -4), vec2(-4, -4)]),
        color(0, 150, 255), pos(250, 350), area(), "powerup", "speed"
    ]),
    // Jump Boost - Green diamond
    add([
        polygon([vec2(0, -12), vec2(8, 0), vec2(0, 12), vec2(-8, 0)]),
        color(0, 255, 100), pos(550, 180), area(), "powerup", "jump"
    ]),
    // Invincibility - Yellow pentagon
    add([
        polygon([vec2(0, -10), vec2(9.5, -3), vec2(6, 8), vec2(-6, 8), vec2(-9.5, -3)]),
        color(255, 255, 0), pos(750, 450), area(), "powerup", "invincible"
    ]),
];

// Animate power-ups
powerups.forEach((powerup, index) => {
    const originalY = powerup.pos.y;
    powerup.onUpdate(() => {
        // Float up and down
        powerup.pos.y = originalY + Math.sin(time() * 3 + index * 2) * 5;
        // Rotate
        powerup.angle = time() * 100 + index * 60;
        // Pulse scale
        const pulse = 1 + Math.sin(time() * 6 + index) * 0.2;
        powerup.scale = vec2(pulse, pulse);
    });
});

// Add Environmental Hazards
const hazards = [
    // Spike pit
    add([
        polygon([vec2(-10, 10), vec2(-5, -10), vec2(0, 10), vec2(5, -10), vec2(10, 10)]),
        color(100, 100, 100), pos(400, 490), area(), "hazard", "spikes"
    ]),
    // Lava pit
    add([
        rect(80, 20), color(255, 100, 0), pos(580, 490), area(), "hazard", "lava"
    ]),
];

// Animate hazards
hazards.forEach(hazard => {
    if (hazard.is("lava")) {
        hazard.onUpdate(() => {
            // Bubbling lava effect
            const intensity = Math.sin(time() * 8) * 0.1 + 1;
            hazard.color = rgb(255 * intensity, 100 * intensity, 0);
        });
    }
});

console.log(`Created ${powerups.length} power-ups and ${hazards.length} hazards`);

// Make all coins spin and bob up and down for visual appeal
coins.forEach((coin, index) => {
    const originalY = coin.pos.y;
    coin.onUpdate(() => {
        // Bob up and down using sine wave (offset each coin slightly)
        coin.pos.y = originalY + Math.sin(time() * 4 + index) * 8;
        
        // Add a subtle scale animation to simulate spinning
        const scale = 1 + Math.sin(time() * 8 + index) * 0.15;
        coin.scale = vec2(scale, 1);
    });
});

// Enhanced coin collection with score system
player.onCollide("coin", (collectedCoin) => {
    if (!gameLost && !gameWon) {
        // Remove the coin when player touches it
        destroy(collectedCoin);
        
        // Update score and coin counter
        score += 100;
        coinsCollected++;
        
        // Add visual feedback with current score
        add([
            text("+100", {
                size: 24,
                font: "sans-serif"
            }),
            pos(collectedCoin.pos),
            color(255, 215, 0),
            lifespan(1),
        ]);
        
        // Check if all coins collected (level progression)
        if (coinsCollected >= totalCoins) {
            score += 1000; // Bonus for completing level
            
            // Show level complete message
            add([
                text(`LEVEL ${level} COMPLETE!`, {
                    size: 48,
                    font: "sans-serif"
                }),
                pos(width() / 2, height() / 2 - 60),
                anchor("center"),
                color(0, 255, 0),
                lifespan(2),
                z(100)
            ]);
            
            add([
                text(`+1000 Level Bonus! Score: ${score}`, {
                    size: 20,
                    font: "sans-serif"
                }),
                pos(width() / 2, height() / 2),
                anchor("center"),
                color(255, 255, 255),
                lifespan(2),
                z(100)
            ]);
            
            // Check if this is the final level
            if (level >= 5) {
                // Game completed - all worlds finished!
                gameWon = true;
                
                add([
                    text(`ALL WORLDS COMPLETED!`, {
                        size: 48,
                        font: "sans-serif"
                    }),
                    pos(width() / 2, height() / 2 + 50),
                    anchor("center"),
                    color(255, 215, 0),
                    "winText"
                ]);
                
                add([
                    text(`Final Score: ${score} | Press R to restart`, {
                        size: 20,
                        font: "sans-serif"
                    }),
                    pos(width() / 2, height() / 2 + 100),
                    anchor("center"),
                    color(255, 255, 255),
                    "playAgainText"
                ]);
                
                // Stop game elements
                player.paused = true;
                get("enemy").forEach(e => e.paused = true);
                
                debug.log(`Game Complete! Final Score: ${score}`);
            } else {
                // Advance to next level after a delay
                wait(3, () => {
                    nextLevel();
                });
            }
        } else {
            debug.log(`Coin collected! Score: ${score} (${coinsCollected}/${totalCoins} coins)`);
        }
    }
});

// Create detailed Mario-style enemies
const enemies = [];
const enemyParts = [];

// GOOMBA - Classic brown mushroom enemy
const goomba = add([
    rect(24, 20), color(139, 69, 19), pos(300, 380), area(), body(), "enemy", "goomba"
]);
goomba.speed = 80;
goomba.direction = 1;
goomba.leftBound = 300;
goomba.rightBound = 480;
enemies.push(goomba);

// Goomba body parts
const goombaParts = {
    head: add([circle(12), color(139, 69, 19), pos(312, 368), "enemyPart"]),
    leftEye: add([circle(2), color(0, 0, 0), pos(308, 368), "enemyPart"]),
    rightEye: add([circle(2), color(0, 0, 0), pos(316, 368), "enemyPart"]),
    mouth: add([rect(8, 2), color(0, 0, 0), pos(308, 375), "enemyPart"]),
    leftFoot: add([circle(4), color(101, 67, 33), pos(304, 395), "enemyPart"]),
    rightFoot: add([circle(4), color(101, 67, 33), pos(320, 395), "enemyPart"])
};
enemyParts.push({enemy: goomba, parts: goombaParts, type: "goomba"});

// KOOPA TROOPA - Green turtle enemy  
const koopa = add([
    rect(22, 18), color(34, 139, 34), pos(600, 250), area(), body(), "enemy", "koopa"
]);
koopa.speed = 120;
koopa.direction = -1;
koopa.leftBound = 600;
koopa.rightBound = 750;
enemies.push(koopa);

// Koopa body parts
const koopaParts = {
    shell: add([circle(15), color(34, 139, 34), pos(611, 250), "enemyPart"]),
    shellPattern1: add([rect(4, 8), color(0, 100, 0), pos(605, 246), "enemyPart"]),
    shellPattern2: add([rect(4, 8), color(0, 100, 0), pos(613, 246), "enemyPart"]),
    head: add([circle(8), color(255, 255, 0), pos(611, 235), "enemyPart"]),
    leftEye: add([circle(1.5), color(0, 0, 0), pos(608, 235), "enemyPart"]),
    rightEye: add([circle(1.5), color(0, 0, 0), pos(614, 235), "enemyPart"]),
    beak: add([polygon([vec2(0, -3), vec2(-2, 0), vec2(2, 0)]), color(255, 165, 0), pos(611, 240), "enemyPart"])
};
enemyParts.push({enemy: koopa, parts: koopaParts, type: "koopa"});

// PIRANHA PLANT - Jumping plant enemy
const piranha = add([
    rect(16, 24), color(0, 128, 0), pos(150, 444), area(), body(), "enemy", "piranha"
]);
piranha.speed = 60;
piranha.direction = 1;
piranha.leftBound = 50;
piranha.rightBound = 250;
piranha.jumpTimer = 0;
enemies.push(piranha);

// Piranha Plant parts
const piranhaParts = {
    stem: add([rect(6, 30), color(0, 100, 0), pos(153, 458), "enemyPart"]),
    head: add([circle(12), color(255, 0, 0), pos(158, 444), "enemyPart"]),
    mouth: add([rect(16, 4), color(139, 0, 0), pos(150, 448), "enemyPart"]),
    teeth1: add([polygon([vec2(0, 0), vec2(2, -4), vec2(4, 0)]), color(255, 255, 255), pos(152, 448), "enemyPart"]),
    teeth2: add([polygon([vec2(0, 0), vec2(2, -4), vec2(4, 0)]), color(255, 255, 255), pos(158, 448), "enemyPart"]),
    teeth3: add([polygon([vec2(0, 0), vec2(2, -4), vec2(4, 0)]), color(255, 255, 255), pos(164, 448), "enemyPart"]),
    leftEye: add([circle(2), color(0, 0, 0), pos(154, 440), "enemyPart"]),
    rightEye: add([circle(2), color(0, 0, 0), pos(162, 440), "enemyPart"]),
    spots1: add([circle(2), color(255, 255, 255), pos(152, 442), "enemyPart"]),
    spots2: add([circle(2), color(255, 255, 255), pos(164, 446), "enemyPart"])
};
enemyParts.push({enemy: piranha, parts: piranhaParts, type: "piranha"});

console.log(`Created ${enemies.length} detailed Mario-style enemies!`);

// Function to generate level-specific platforms and challenges
function generateLevelContent(levelNum) {
    console.log(`Generating content for Level ${levelNum}...`);
    
    // Clear existing level content (except ground and basic platforms)
    get("levelPlatform").forEach(platform => destroy(platform));
    get("levelEnemy").forEach(enemy => destroy(enemy));
    get("levelCoin").forEach(coin => destroy(coin));
    
    const theme = worldThemes[(levelNum - 1) % worldThemes.length];
    
    // Simple progressive scaling - more platforms but stay within screen
    const platformsPerLevel = 2 + (levelNum * 2); // Level 1: 4, Level 2: 6, Level 3: 8, etc.
    
    console.log(`Level ${levelNum}: ${platformsPerLevel} platforms`);
    
    const levelPlatforms = [];
    
    // Mario's dimensions for spacing calculations
    const marioHeight = 36;
    const marioWidth = 28;
    
    // Spacing based on Mario's dimensions as requested
    const verticalSpacing = marioHeight * 2; // 72px - exactly 2 Mario heights apart
    const horizontalSpacing = marioWidth * 3; // 84px - exactly 3 Mario widths apart
    
    // Create platforms with proper spacing for Mario to navigate
    for (let i = 0; i < platformsPerLevel; i++) {
        // Distribute platforms in a more strategic pattern
        const row = Math.floor(i / 3); // 3 platforms per row for better distribution
        const col = i % 3; // Left, center, or right
        
        // Position calculation with exact spacing
        const baseX = 120; // Start position
        const platformX = baseX + (col * (horizontalSpacing + 80)); // 80px platform width + 84px spacing
        
        // Exact vertical spacing - 2 Mario heights apart
        const platformY = 420 - (row * verticalSpacing); // Start lower, go up
        
        // Use consistent platform width for predictable spacing
        const platformWidth = 80; // Fixed width for consistent spacing
        const finalX = Math.max(40, Math.min(platformX, 800 - platformWidth - 40));
        const finalY = Math.max(60, Math.min(platformY, 450)); // Stay within screen
        
        const platform = add([
            rect(platformWidth, 20),
            color(...theme.platformColor),
            pos(finalX, finalY),
            area(),
            body({ isStatic: true }),
            "levelPlatform"
        ]);
        
        levelPlatforms.push(platform);
        console.log(`Created platform ${i+1} at (${finalX}, ${finalY}) - Row ${row}, Col ${col}`);
    }
    
    console.log(`Platform spacing: ${horizontalSpacing}px horizontal (3 Mario widths), ${verticalSpacing}px vertical (2 Mario heights)`);
    
    // Generate enemies - more enemies for higher levels
    const enemiesPerLevel = levelNum + 1; // Level 1: 2 enemies, Level 5: 6 enemies
    const levelEnemies = [];
    
    for (let i = 0; i < enemiesPerLevel; i++) {
        // Place enemies on platforms and ground
        let enemyX, enemyY;
        
        if (i < levelPlatforms.length && Math.random() > 0.3) {
            // Place on a platform
            const platform = levelPlatforms[i % levelPlatforms.length];
            enemyX = platform.pos.x + (Math.random() * (platform.width - 30));
            enemyY = platform.pos.y - 25; // Above the platform
        } else {
            // Place on ground
            enemyX = 150 + Math.random() * 500;
            enemyY = 450; // Ground level
        }
        
        // Create enemy based on type cycle
        const enemyType = i % 3;
        let enemy;
        
        if (enemyType === 0) {
            // Goomba
            enemy = add([
                rect(24, 20), 
                color(139, 69, 19), 
                pos(enemyX, enemyY), 
                area(), 
                body(), 
                "enemy", 
                "goomba", 
                "levelEnemy"
            ]);
            enemy.speed = 60 + (levelNum * 10);
        } else if (enemyType === 1) {
            // Koopa
            enemy = add([
                rect(22, 18), 
                color(34, 139, 34), 
                pos(enemyX, enemyY), 
                area(), 
                body(), 
                "enemy", 
                "koopa", 
                "levelEnemy"
            ]);
            enemy.speed = 80 + (levelNum * 15);
        } else {
            // Piranha
            enemy = add([
                rect(16, 24), 
                color(0, 128, 0), 
                pos(enemyX, enemyY), 
                area(), 
                body(), 
                "enemy", 
                "piranha", 
                "levelEnemy"
            ]);
            enemy.speed = 50 + (levelNum * 8);
        }
        
        // Basic enemy movement
        enemy.direction = Math.random() < 0.5 ? -1 : 1;
        enemy.leftBound = Math.max(50, enemyX - 100);
        enemy.rightBound = Math.min(750, enemyX + 100);
        
        enemy.onUpdate(() => {
            if (enemy.paused) return;
            enemy.move(enemy.speed * enemy.direction, 0);
            if (enemy.pos.x >= enemy.rightBound) enemy.direction = -1;
            else if (enemy.pos.x <= enemy.leftBound) enemy.direction = 1;
        });
        
        levelEnemies.push(enemy);
        console.log(`Created ${enemyType === 0 ? 'Goomba' : enemyType === 1 ? 'Koopa' : 'Piranha'} at (${enemyX}, ${enemyY})`);
    }
    
    // Generate coins - place them on platforms and strategic positions
    const coinsPerLevel = 5 + levelNum; // Level 1: 6 coins, Level 5: 10 coins
    const levelCoins = [];
    
    for (let i = 0; i < coinsPerLevel; i++) {
        let coinX, coinY;
        
        if (i < levelPlatforms.length) {
            // Place coins on platforms
            const platform = levelPlatforms[i % levelPlatforms.length];
            coinX = platform.pos.x + (platform.width / 2); // Center on platform
            coinY = platform.pos.y - 30; // Above the platform
        } else {
            // Place additional coins on ground level or low platforms
            coinX = 100 + Math.random() * 600;
            coinY = 300 + Math.random() * 150; // Keep within visible area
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
    
    console.log(`Level ${levelNum} generated: ${levelPlatforms.length} platforms, ${levelEnemies.length} enemies, ${levelCoins.length} coins`);
    return { platforms: levelPlatforms, enemies: levelEnemies, coins: levelCoins };
}

// Function to advance to the next level
function nextLevel() {
    // Advance to next level
    level++;
    coinsCollected = 0; // Reset coin collection for new level
    
    console.log(`Advancing to Level ${level}`);
    
    // Apply new world theme
    applyWorldTheme(level);
    
    // Reset player position to starting platform
    player.pos = vec2(675, 130);
    setCrouch(false); // Reset crouch state
    updatePlayerParts();
    
    // Clear old coins from the coins array
    coins.forEach((coin, index) => {
        if (coin.exists()) {
            destroy(coin);
        }
    });
    coins.length = 0;
    
    // Generate new level content
    const levelContent = generateLevelContent(level);
    
    // Update coins array with new level coins
    levelContent.coins.forEach(coin => {
        coins.push(coin);
    });
    
    totalCoins = coins.length;
    
    console.log(`Level ${level} started with ${totalCoins} coins`);
}

// Function to update enemy parts positions
function updateEnemyParts() {
    enemyParts.forEach(({enemy, parts, type}) => {
        if (!enemy.exists()) return;
        
        const baseX = enemy.pos.x;
        const baseY = enemy.pos.y;
        
        if (type === "goomba") {
            parts.head.pos = vec2(baseX + 12, baseY - 12);
            parts.leftEye.pos = vec2(baseX + 8, baseY - 12);
            parts.rightEye.pos = vec2(baseX + 16, baseY - 12);
            parts.mouth.pos = vec2(baseX + 8, baseY - 5);
            parts.leftFoot.pos = vec2(baseX + 4, baseY + 15);
            parts.rightFoot.pos = vec2(baseX + 20, baseY + 15);
        } else if (type === "koopa") {
            parts.shell.pos = vec2(baseX + 11, baseY);
            parts.shellPattern1.pos = vec2(baseX + 5, baseY - 4);
            parts.shellPattern2.pos = vec2(baseX + 13, baseY - 4);
            parts.head.pos = vec2(baseX + 11, baseY - 15);
            parts.leftEye.pos = vec2(baseX + 8, baseY - 15);
            parts.rightEye.pos = vec2(baseX + 14, baseY - 15);
            parts.beak.pos = vec2(baseX + 11, baseY - 10);
        } else if (type === "piranha") {
            parts.stem.pos = vec2(baseX + 3, baseY + 14);
            parts.head.pos = vec2(baseX + 8, baseY);
            parts.mouth.pos = vec2(baseX, baseY + 4);
            parts.teeth1.pos = vec2(baseX + 2, baseY + 4);
            parts.teeth2.pos = vec2(baseX + 8, baseY + 4);
            parts.teeth3.pos = vec2(baseX + 14, baseY + 4);
            parts.leftEye.pos = vec2(baseX + 4, baseY - 4);
            parts.rightEye.pos = vec2(baseX + 12, baseY - 4);
            parts.spots1.pos = vec2(baseX + 2, baseY - 2);
            parts.spots2.pos = vec2(baseX + 14, baseY + 2);
        }
    });
}

// Enhanced enemy AI behaviors with animations
enemies.forEach((enemy, index) => {
    enemy.onUpdate(() => {
        if (enemy.paused) return;
        
        // Update enemy parts to follow main body
        updateEnemyParts();
        
        // GOOMBA behavior - simple walking with angry expression
        if (enemy.is("goomba")) {
            enemy.move(enemy.speed * enemy.direction, 0);
            
            if (enemy.pos.x >= enemy.rightBound) enemy.direction = -1;
            else if (enemy.pos.x <= enemy.leftBound) enemy.direction = 1;
            
            // Walking animation - slight bounce
            const bounce = Math.sin(time() * 8) * 2;
            enemy.pos.y = enemy.pos.y - bounce;
        }
        
        // KOOPA TROOPA behavior - fast movement with shell wobble
        else if (enemy.is("koopa")) {
            enemy.move(enemy.speed * enemy.direction, 0);
            
            if (enemy.pos.x >= enemy.rightBound) enemy.direction = -1;
            else if (enemy.pos.x <= enemy.leftBound) enemy.direction = 1;
            
            // Shell rotation effect
            const correspondingParts = enemyParts.find(ep => ep.enemy === enemy);
            if (correspondingParts) {
                correspondingParts.parts.shell.angle = time() * 100 * enemy.direction;
            }
        }
        
        // PIRANHA PLANT behavior - jumping with mouth animation
        else if (enemy.is("piranha")) {
            enemy.move(enemy.speed * enemy.direction, 0);
            
            if (enemy.pos.x >= enemy.rightBound) enemy.direction = -1;
            else if (enemy.pos.x <= enemy.leftBound) enemy.direction = 1;
            
            // Jump every 3 seconds
            enemy.jumpTimer += dt();
            if (enemy.jumpTimer > 3 && enemy.isGrounded()) {
                enemy.jump(400);
                enemy.jumpTimer = 0;
            }
            
            // Mouth opening/closing animation
            const correspondingParts = enemyParts.find(ep => ep.enemy === enemy);
            if (correspondingParts) {
                const mouthScale = 1 + Math.sin(time() * 6) * 0.3;
                correspondingParts.parts.mouth.scale = vec2(mouthScale, 1);
            }
        }
    });
});

// Handle collision with enemies (lives system)
player.onCollide("enemy", (enemy) => {
    if (!gameLost && !gameWon && !isInvincible) {
        lives--;
        
        if (lives <= 0) {
            gameLost = true;
            
            // Show game over message
            add([
                text("GAME OVER!", {
                    size: 48,
                    font: "sans-serif"
                }),
                pos(width() / 2, height() / 2 - 60),
                anchor("center"),
                color(255, 0, 0),
                "gameOverText"
            ]);
            
            add([
                text(`Final Score: ${score} | Press R to restart`, {
                    size: 20,
                    font: "sans-serif"
                }),
                pos(width() / 2, height() / 2),
                anchor("center"),
                color(255, 255, 255),
                "restartText"
            ]);
            
            // Stop all game elements
            player.paused = true;
            get("enemy").forEach(e => e.paused = true);
            
            debug.log("Game Over! No lives remaining.");
        } else {
            // Player gets damaged but continues
            add([
                text("-1 LIFE", {
                    size: 24,
                    font: "sans-serif"
                }),
                pos(player.pos.x, player.pos.y - 40),
                color(255, 0, 0),
                lifespan(1.5),
            ]);
            
            // Brief invincibility after taking damage
            isInvincible = true;
            wait(2, () => { isInvincible = false; });
            
            debug.log(`Lives remaining: ${lives}`);
        }
    }
});

// Handle power-up collection
player.onCollide("powerup", (powerup) => {
    if (!gameLost && !gameWon) {
        destroy(powerup);
        score += 50;
        
        // Apply power-up effect
        if (powerup.is("speed")) {
            speedBoost = true;
            add([text("SPEED BOOST!", { size: 20 }), pos(powerup.pos), color(0, 150, 255), lifespan(1)]);
            wait(8, () => { speedBoost = false; });
        } else if (powerup.is("jump")) {
            jumpBoost = true;
            add([text("JUMP BOOST!", { size: 20 }), pos(powerup.pos), color(0, 255, 100), lifespan(1)]);
            wait(8, () => { jumpBoost = false; });
        } else if (powerup.is("invincible")) {
            isInvincible = true;
            add([text("INVINCIBLE!", { size: 20 }), pos(powerup.pos), color(255, 255, 0), lifespan(1)]);
            wait(8, () => { isInvincible = false; });
        }
        
        debug.log(`Power-up collected! Score: ${score}`);
    }
});

// Handle hazard collision
player.onCollide("hazard", (hazard) => {
    if (!gameLost && !gameWon && !isInvincible) {
        lives--;
        
        // Different damage effects for different hazards
        if (hazard.is("spikes")) {
            add([text("OUCH! SPIKES!", { size: 18 }), pos(player.pos), color(255, 0, 0), lifespan(1.5)]);
        } else if (hazard.is("lava")) {
            add([text("BURNED!", { size: 18 }), pos(player.pos), color(255, 100, 0), lifespan(1.5)]);
        }
        
        if (lives <= 0) {
            gameLost = true;
        } else {
            // Brief invincibility after hazard damage
            isInvincible = true;
            wait(1.5, () => { isInvincible = false; });
        }
        
        debug.log(`Hazard damage! Lives: ${lives}`);
    }
});

// Enhanced player movement controls with power-ups
onKeyDown("left", () => {
    if (player.paused) return;
    // Apply speed boost if active
    const moveSpeed = speedBoost ? 300 : 200;
    player.move(-moveSpeed, 0);
});

onKeyDown("right", () => {
    if (player.paused) return;
    // Apply speed boost if active
    const moveSpeed = speedBoost ? 300 : 200;
    player.move(moveSpeed, 0);
});

onKeyPress("space", () => {
    if (player.paused) return;
    // Jump only if player is on ground and not crouching
    if (player.isGrounded() && !isCrouching) {
        // Apply jump boost if active (reduced to 70% of original)
        const jumpForce = jumpBoost ? 560 : 420;
        player.jump(jumpForce);
    }
});

// Crouch controls
onKeyDown("down", () => {
    if (player.paused) return;
    setCrouch(true);
});

onKeyRelease("down", () => {
    if (player.paused) return;
    setCrouch(false);
});

// Alternative crouch control with 's' key
onKeyDown("s", () => {
    if (player.paused) return;
    setCrouch(true);
});

onKeyRelease("s", () => {
    if (player.paused) return;
    setCrouch(false);
});

// Keep player within screen bounds
player.onUpdate(() => {
    // Prevent player from going off the left side
    if (player.pos.x < 0) {
        player.pos.x = 0;
    }
    // Prevent player from going off the right side
    if (player.pos.x > width() - player.width) {
        player.pos.x = width() - player.width;
    }
    
    // Reset player if they fall off the bottom (simple respawn)
    if (player.pos.y > height()) {
        lives--;
        if (lives <= 0) {
            gameLost = true;
        } else {
            player.pos = vec2(675, 130);
            setCrouch(false); // Reset crouch state
            updatePlayerParts(); // Update all parts to new position
            
            add([text("FELL OFF!", { size: 18 }), pos(400, 300), color(255, 0, 0), lifespan(2)]);
        }
    }
    
    // Visual feedback for invincibility - flash all player parts
    if (isInvincible) {
        const flash = Math.sin(time() * 20) > 0;
        if (flash) {
            // Flash white
            player.color = rgb(255, 255, 255);
            Object.values(playerParts).forEach(part => {
                if (part.exists()) part.color = rgb(255, 255, 255);
            });
        } else {
            // Normal colors
            player.color = rgb(0, 100, 255);
            playerParts.head.color = rgb(255, 200, 150);
            playerParts.hat.color = rgb(255, 0, 0);
            playerParts.hatBrim.color = rgb(200, 0, 0);
            playerParts.leftEye.color = rgb(0, 0, 0);
            playerParts.rightEye.color = rgb(0, 0, 0);
            playerParts.mustache.color = rgb(139, 69, 19);
            playerParts.leftSuspender.color = rgb(0, 80, 200);
            playerParts.rightSuspender.color = rgb(0, 80, 200);
            playerParts.leftButton.color = rgb(255, 255, 0);
            playerParts.rightButton.color = rgb(255, 255, 0);
            playerParts.leftGlove.color = rgb(255, 255, 255);
            playerParts.rightGlove.color = rgb(255, 255, 255);
            playerParts.leftShoe.color = rgb(139, 69, 19);
            playerParts.rightShoe.color = rgb(139, 69, 19);
        }
    } else {
        // Always maintain normal colors when not invincible
        player.color = rgb(0, 100, 255);
        playerParts.head.color = rgb(255, 200, 150);
        playerParts.hat.color = rgb(255, 0, 0);
        playerParts.hatBrim.color = rgb(200, 0, 0);
        playerParts.leftEye.color = rgb(0, 0, 0);
        playerParts.rightEye.color = rgb(0, 0, 0);
        playerParts.mustache.color = rgb(139, 69, 19);
        playerParts.leftSuspender.color = rgb(0, 80, 200);
        playerParts.rightSuspender.color = rgb(0, 80, 200);
        playerParts.leftButton.color = rgb(255, 255, 0);
        playerParts.rightButton.color = rgb(255, 255, 0);
        playerParts.leftGlove.color = rgb(255, 255, 255);
        playerParts.rightGlove.color = rgb(255, 255, 255);
        playerParts.leftShoe.color = rgb(139, 69, 19);
        playerParts.rightShoe.color = rgb(139, 69, 19);
    }
});

// Enhanced HUD with game information
const hudElements = {
    score: add([text("Score: 0", { size: 18 }), pos(10, 10), color(255, 255, 255), "hud"]),
    lives: add([text("Lives: ♥♥♥", { size: 18 }), pos(10, 35), color(255, 100, 100), "hud"]),
    coins: add([text("Coins: 0/5", { size: 18 }), pos(10, 60), color(255, 215, 0), "hud"]),
    level: add([text("Level: 1", { size: 18 }), pos(10, 85), color(150, 255, 150), "hud"]),
    world: add([text("World: Grassland World", { size: 16 }), pos(10, 110), color(150, 255, 150), "hud"]),
    powerups: add([text("", { size: 14 }), pos(10, 135), color(255, 255, 255), "hud"]),
    controls: add([text("← → MOVE | SPACE JUMP | ↓/S CROUCH", { size: 12 }), pos(10, 560), color(200, 200, 200), "hud"]),
    objectives: add([text("Collect all coins to advance! More platforms each level!", { size: 12 }), pos(10, 580), color(200, 200, 200), "hud"]),
};

// Update HUD every frame
onUpdate(() => {
    if (hudElements.score.exists()) {
        hudElements.score.text = `Score: ${score}`;
        
        // Lives display with hearts - prevent negative values
        const filledHearts = Math.max(0, lives);
        const emptyHearts = Math.max(0, 3 - lives);
        const hearts = "♥".repeat(filledHearts) + "♡".repeat(emptyHearts);
        hudElements.lives.text = `Lives: ${hearts}`;
        
        hudElements.coins.text = `Coins: ${coinsCollected}/${totalCoins}`;
        hudElements.level.text = `Level: ${level}`;
        
        // Update world name
        const currentWorldTheme = worldThemes[(level - 1) % worldThemes.length];
        hudElements.world.text = `World: ${currentWorldTheme.name}`;
        
        // Active power-ups display
        let powerupText = "";
        if (speedBoost) powerupText += "⚡SPEED ";
        if (jumpBoost) powerupText += "🦘JUMP ";
        if (isInvincible) powerupText += "⭐INVINCIBLE ";
        hudElements.powerups.text = powerupText;
        hudElements.powerups.color = powerupText ? rgb(255, 255, 0) : rgb(255, 255, 255);
    }
});

// Restart game functionality
onKeyPress("r", () => {
    if (gameWon || gameLost) {
        // Reset game state
        gameWon = false;
        gameLost = false;
        score = 0;
        lives = 3;
        level = 1;
        coinsCollected = 0;
        isInvincible = false;
        speedBoost = false;
        jumpBoost = false;
        
        // Clear any temporary UI elements
        get("winText").forEach(obj => destroy(obj));
        get("playAgainText").forEach(obj => destroy(obj));
        get("gameOverText").forEach(obj => destroy(obj));
        get("restartText").forEach(obj => destroy(obj));
        
        // Reset player to starting platform
        player.pos = vec2(675, 130);
        setCrouch(false); // Reset crouch state
        updatePlayerParts();
        player.paused = false;
        
        // Unpause enemies
        get("enemy").forEach(e => e.paused = false);
        
        // Clear level content and recreate Level 1
        get("levelPlatform").forEach(platform => destroy(platform));
        get("levelEnemy").forEach(enemy => destroy(enemy));
        get("levelCoin").forEach(coin => destroy(coin));
        
        coins.forEach(coin => {
            if (coin.exists()) destroy(coin);
        });
        coins.length = 0;
        
        // Generate fresh Level 1 content
        const restartLevelContent = generateLevelContent(1);
        restartLevelContent.coins.forEach(coin => {
            coins.push(coin);
        });
        
        totalCoins = coins.length;
        
        // Reset to first world theme
        applyWorldTheme(1);
        
        console.log("Game restarted!");
    }
});

// Debug info - show player position (helpful for development)
// Uncomment the line below if you need to debug player position
// player.onUpdate(() => {
//     debug.log(`Player position: (${Math.round(player.pos.x)}, ${Math.round(player.pos.y)})`);
// });

// Apply initial world theme and generate level 1 content
applyWorldTheme(1);
const initialLevelContent = generateLevelContent(1);

// Update coins array with initial level coins
initialLevelContent.coins.forEach(coin => {
    coins.push(coin);
});
totalCoins = coins.length;

console.log(`Initial level setup complete with ${totalCoins} coins`);

// Game completion message
console.log("🎮 Super Mario Bros Style Platformer - 5 WORLDS EDITION!");
console.log("📋 Features: 5 Different Worlds, More Platforms Each Level!");
console.log("🎯 Objective: Complete all 5 worlds by collecting coins!");
console.log("🌍 Worlds: Grassland → Desert → Ice → Volcano → Sky!");
console.log("📈 Progressive Scaling: Each level has more platforms and enemies!");
console.log("✨ Level 1: 4 platforms | Level 2: 6 platforms | Level 3: 8 platforms!");
console.log("👾 Enemies: Goomba, Koopa, Piranha Plant - all get faster each level!");
