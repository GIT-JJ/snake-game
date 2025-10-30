/**
 * Snake Game Configuration
 * GRID_SIZE: Size of each grid cell in pixels
 * GAME_SPEED: Delay between game updates in milliseconds (lower = faster)
 * CANVAS_SIZE: Total size of the game area in pixels
 */
const GRID_SIZE = 20;
const GAME_SPEED = 100;
const CANVAS_SIZE = 800;

// Initialize the canvas and get its 2D rendering context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_SIZE;
canvas.height = CANVAS_SIZE;

/**
 * Game State Variables
 * snake: Array of segments representing the snake's body, each with x,y coordinates
 * food: Current position of the food
 * obstacles: Array of obstacle positions
 * direction: Current movement direction
 * nextDirection: Buffer for the next direction (prevents multiple turns in one frame)
 * gameLoop: Interval ID for the main game loop
 * score: Player's current score
 */
let snake = [
    { x: 10, y: 10 }  // Starting position of the snake
];
let obstacles = [];  // Array to store obstacle positions
let food = null;  // Will be initialized after obstacles
let direction = 'right';
let nextDirection = 'right';
let gameLoop;
let score = 0;

// Number of obstacles to generate
const NUM_OBSTACLES = 5;

// Add keyboard event listener for snake control
document.addEventListener('keydown', handleKeyPress);

/**
 * Generates obstacles in random positions
 * Ensures obstacles don't overlap with snake or food
 */
function generateObstacles() {
    obstacles = [];
    for (let i = 0; i < NUM_OBSTACLES; i++) {
        let position;
        do {
            position = {
                x: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)),
                y: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE))
            };
        } while (
            // Check if position conflicts with snake, food, or other obstacles
            snake.some(segment => segment.x === position.x && segment.y === position.y) ||
            (food && food.x === position.x && food.y === position.y) ||
            obstacles.some(obs => obs.x === position.x && obs.y === position.y)
        );
        obstacles.push(position);
    }
}

/**
 * Initializes and starts the game loop
 * Sets up the interval that updates the game state at regular intervals
 */
function startGame() {
    // Clear any existing game loop
    if (gameLoop) {
        clearInterval(gameLoop);
    }
    // Generate obstacles first
    generateObstacles();
    // Then generate food (so it doesn't overlap with obstacles)
    food = generateFood();
    // Start the game loop
    gameLoop = setInterval(update, GAME_SPEED);
}

/**
 * Main game update function
 * Handles:
 * - Snake movement
 * - Collision detection
 * - Food collection
 * - Score updates
 * - Drawing the game state
 */
function update() {
    // Update current direction from the buffered next direction
    direction = nextDirection;
    // Create new head position based on current head
    const head = { ...snake[0] };

    // Update snake head position based on current direction
    switch (direction) {
        case 'up':    head.y--; break;
        case 'down':  head.y++; break;
        case 'left':  head.x--; break;
        case 'right': head.x++; break;
    }

    // Check if the snake has hit a wall or itself
    if (isCollision(head)) {
        gameOver();
        return;
    }

    // Add new head to the beginning of the snake array
    snake.unshift(head);

    // Check if the snake has eaten the food
    if (head.x === food.x && head.y === food.y) {
        // Increase score and update display
        score += 10;
        document.getElementById('score').textContent = score;
        // Generate new food location
        food = generateFood();
    } else {
        // If no food eaten, remove tail segment (snake doesn't grow)
        snake.pop();
    }

    // Update the game display
    draw();
}

/**
 * Render function for the game
 * Draws:
 * - Game background
 * - Snake body
 * - Food
 */
function draw() {
    // Clear the canvas with black background
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw the snake body in green
    ctx.fillStyle = '#0f0';
    snake.forEach(segment => {
        ctx.fillRect(
            segment.x * GRID_SIZE,
            segment.y * GRID_SIZE,
            GRID_SIZE - 1,  // Slightly smaller than grid size to create grid effect
            GRID_SIZE - 1
        );
    });

    // Draw the food in red
    ctx.fillStyle = '#f00';
    ctx.fillRect(
        food.x * GRID_SIZE,
        food.y * GRID_SIZE,
        GRID_SIZE - 1,
        GRID_SIZE - 1
    );

    // Draw obstacles in bright gray/blue for better visibility
    ctx.fillStyle = '#8888ff';
    obstacles.forEach(obstacle => {
        ctx.fillRect(
            obstacle.x * GRID_SIZE,
            obstacle.y * GRID_SIZE,
            GRID_SIZE - 1,
            GRID_SIZE - 1
        );
    });
}

/**
 * Generates a new random position for the food
 * Ensures the food doesn't appear on the snake's body or obstacles
 * @returns {Object} Position object with x and y coordinates
 */
function generateFood() {
    let position;
    do {
        // Generate random coordinates within the game grid
        position = {
            x: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)),
            y: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE))
        };
    // Keep generating until we find a position not occupied by the snake or obstacles
    } while (
        snake.some(segment => segment.x === position.x && segment.y === position.y) ||
        obstacles.some(obstacle => obstacle.x === position.x && obstacle.y === position.y)
    );
    return position;
}

/**
 * Handles keyboard input for snake direction
 * Prevents the snake from reversing directly into itself
 * @param {KeyboardEvent} event - The keyboard event
 */
function handleKeyPress(event) {
    switch (event.key) {
        case 'ArrowUp':
            if (direction !== 'down') nextDirection = 'up';  // Can't go up if moving down
            break;
        case 'ArrowDown':
            if (direction !== 'up') nextDirection = 'down';  // Can't go down if moving up
            break;
        case 'ArrowLeft':
            if (direction !== 'right') nextDirection = 'left';  // Can't go left if moving right
            break;
        case 'ArrowRight':
            if (direction !== 'left') nextDirection = 'right';  // Can't go right if moving left
            break;
    }
}

/**
 * Checks if a position results in a collision
 * @param {Object} position - The position to check
 * @returns {boolean} True if collision detected, false otherwise
 */
function isCollision(position) {
    // Check for wall collisions
    if (position.x < 0 || position.x >= CANVAS_SIZE / GRID_SIZE ||
        position.y < 0 || position.y >= CANVAS_SIZE / GRID_SIZE) {
        return true;
    }

    // Check for collision with snake's own body
    if (snake.some(segment => segment.x === position.x && segment.y === position.y)) {
        return true;
    }

    // Check for collision with obstacles
    return obstacles.some(obstacle => obstacle.x === position.x && obstacle.y === position.y);
}

/**
 * Handles game over state
 * - Stops the game loop
 * - Shows score
 * - Resets game state
 * - Restarts the game
 */
function gameOver() {
    // Stop the game loop
    clearInterval(gameLoop);
    alert('Game Over! Your score: ' + score);
    
    // Reset all game variables to initial state
    snake = [{ x: 10, y: 10 }];
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    document.getElementById('score').textContent = score;
    // Generate new obstacles and food
    generateObstacles();
    food = generateFood();
    // Restart the game
    startGame();
}

// Initialize the game when the page loads
startGame();