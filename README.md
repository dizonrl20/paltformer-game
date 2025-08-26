# Super Mario Bros Style Platformer

A simple 2D platformer game built with [Kaboom.js](https://kaboomjs.com/) that recreates the classic Super Mario Bros gameplay mechanics.

![Game Screenshot](https://img.shields.io/badge/Game-Platformer-blue) ![Built with](https://img.shields.io/badge/Built%20with-Kaboom.js-green) ![Language](https://img.shields.io/badge/Language-JavaScript-yellow)

## 🎮 Game Description

This is a minimal Super Mario Bros-inspired platformer featuring:
- A controllable character with Mario-like appearance
- Physics-based movement with gravity and collision detection
- Collectible coins
- Moving enemies with patrol behavior
- Win/lose conditions
- Simple but engaging gameplay mechanics

## 🚀 How to Run

1. **Clone or download** this repository
2. **Open `index.html`** in any modern web browser
3. **Start playing!** No build tools or installation required

The game loads Kaboom.js directly from CDN, so you need an internet connection for the first load.

## 🕹️ How to Play

### Controls
- **← → Arrow Keys**: Move left and right
- **SPACEBAR**: Jump
- **R**: Restart game (after winning or losing)

### Objective
- **Goal**: Collect the golden coin to win!
- **Avoid**: Don't touch the red enemy or you'll lose
- **Navigate**: Use platforms to reach the coin while avoiding the enemy

### Game States
- **Playing**: Navigate and collect the coin
- **Win**: Collect the coin to see victory message
- **Lose**: Touch the enemy to see game over message
- **Restart**: Press 'R' to play again

## ✨ Features

### Character
- **Visual Design**: Mario-inspired character with blue overalls, skin-colored head, and red hat
- **Physics**: Realistic gravity, jumping, and collision detection
- **Movement**: Smooth left/right movement with responsive controls
- **Boundary Detection**: Prevents character from moving off-screen

### Game Elements
- **Animated Coin**: 
  - Golden spinning coin with bobbing animation
  - Visual feedback when collected (+100 points display)
  - Win condition when collected
- **Smart Enemy**:
  - Red circular enemy that patrols back and forth
  - Boundary detection with automatic direction reversal
  - Visual squashing animation indicating movement direction
  - Lose condition when touched
- **Platforms**:
  - Solid ground and elevated platforms
  - Proper collision detection
  - Strategic placement for gameplay challenge

### Technical Features
- **Physics Engine**: Kaboom.js built-in physics with gravity and collision
- **Game States**: Proper win/lose state management
- **Visual Polish**: Smooth animations and visual feedback
- **Responsive Design**: Clean, minimal interface
- **Restart Functionality**: Easy game reset mechanism

## 📁 File Structure

```
cursor-tutorial/
├── index.html          # Main HTML file that loads the game
├── main.js            # Game logic and implementation
├── README.md          # This documentation file
└── prompt.txt         # Original requirements
```

### File Descriptions

- **`index.html`**: Simple HTML page that loads Kaboom.js from CDN and initializes the game
- **`main.js`**: Contains all game logic including:
  - Game initialization and configuration
  - Player character creation and controls
  - Platform and environment setup
  - Enemy AI and movement patterns
  - Collision detection and game states
  - Win/lose conditions and restart functionality

## 🛠️ Technical Implementation

### Built With
- **Kaboom.js 3000**: Modern JavaScript game library
- **Vanilla JavaScript**: No additional frameworks or build tools
- **HTML5 Canvas**: For rendering (handled by Kaboom.js)

### Key Code Concepts
- **Component-Entity System**: Kaboom.js architecture for game objects
- **Event-Driven Programming**: Input handling and collision detection
- **Animation Loops**: Smooth character and coin animations
- **State Management**: Game state tracking for win/lose conditions
- **Physics Simulation**: Gravity, jumping, and collision response

### Performance Features
- **Optimized Rendering**: Kaboom.js handles efficient canvas rendering
- **Minimal Dependencies**: Single CDN import for the entire engine
- **Lightweight**: Small codebase with clear, commented implementation

## 🎯 Gameplay Mechanics

### Player Movement
- **Walking**: Constant speed horizontal movement
- **Jumping**: Single jump with realistic gravity
- **Ground Detection**: Can only jump when touching solid surfaces
- **Collision Response**: Proper physics-based collision with platforms

### Enemy Behavior
- **Patrol Pattern**: Moves back and forth between defined boundaries
- **Direction Indicators**: Visual feedback showing movement direction
- **Consistent Speed**: Predictable movement for fair gameplay
- **Platform Bound**: Stays within platform boundaries

### Win/Lose Conditions
- **Clear Objectives**: Simple, understandable goals
- **Immediate Feedback**: Instant visual and text feedback
- **Restart Mechanism**: Easy way to try again

## 🔮 Future Enhancements

Potential improvements that could be added:

### Gameplay
- [ ] Multiple levels with increasing difficulty
- [ ] More enemy types with different behaviors
- [ ] Power-ups and special abilities
- [ ] Multiple coins per level
- [ ] Time-based scoring system
- [ ] Sound effects and background music

### Technical
- [ ] Sprite-based graphics instead of basic shapes
- [ ] Animation frames for character movement
- [ ] Particle effects for coin collection
- [ ] Local storage for high scores
- [ ] Mobile touch controls
- [ ] Responsive design for different screen sizes

### Features
- [ ] Lives system
- [ ] Multiple worlds/levels
- [ ] Boss enemies
- [ ] Hidden secrets and bonus areas
- [ ] Multiplayer support

## 📜 License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).

## 🤝 Contributing

Feel free to fork this project and submit pull requests for any improvements!

## 📧 Contact

Questions or suggestions? Feel free to open an issue in the repository.

---

**Happy Gaming! 🎮**
