# Fox Runner - Game Design Document

## Overview

**Name:** Fox Runner
**Genre:** 2D Platformer (Mario-style)
**Target URL:** https://hra.alanata.sk

## Main Character - Felix the Fox

- Cute orange fox with big ears and fluffy tail
- Smooth animations: running, jumping, idle
- Glows briefly when collecting power-ups

## Power-up System

| Power-up | Icon | Effect | Duration |
|----------|------|--------|----------|
| Speed | Yellow star | 2x run speed | 5 sec |
| Invincibility | Blue shield | Enemies can't hurt | 5 sec |
| Super Jump | Green spring | 2x jump height | 5 sec |

## Controls

- Arrow keys / WASD - movement
- Space - jump
- Touch support for mobile (virtual joystick + jump button)

## Collectibles

- Gold coins - scoring
- Red hearts - lives (max 3)
- Diamonds - bonus (1 hidden per level)

## Level Design

### Level 1 - Sunny Meadow
- Background: Green hills, blue sky, butterflies
- Platforms: Grass islands, wooden bridges
- Enemies: Snails (slow), bumblebees (fly in line)
- Tutorial level - introduces all mechanics
- Hidden diamond: Behind waterfall

### Level 2 - Mysterious Forest
- Background: Dense trees, light rays, fireflies
- Platforms: Tree branches, mushrooms (some bounce), falling leaves
- Enemies: Hedgehogs (spikes up), owls (dive from above)
- Hidden diamond: Top of tallest tree

### Level 3 - Crystal Cave
- Background: Glowing crystals, underground lakes, stalactites
- Platforms: Stone blocks, moving platforms, crumbling floors
- Enemies: Bats, spiders (descend on webs)
- New element: Darkness - crystals illuminate area
- Hidden diamond: Secret room behind fake wall

### Level 4 - Dark Castle
- Background: Gothic towers, torches, stormy sky
- Platforms: Drawbridges, rotating gears, elevators
- Enemies: Armored guards, flying ghosts
- More challenging timing sections
- Hidden diamond: Behind throne

### Level 5 - Sky Kingdom
- Background: Clouds, rainbows, golden sun, floating islands
- Platforms: Cloud platforms (some disappear), rainbow bridges
- Enemies: Birds, wind vortexes (push player)
- Final boss: Giant eagle - 3 hits to defeat
- Hidden diamond: Secret cloud above boss

## Technical Architecture

### Technologies
- Pure JavaScript + HTML5 Canvas
- CSS3 for UI elements
- Responsive design (desktop + mobile)

### File Structure
```
/hra/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── game.js
│   ├── player.js
│   ├── enemies.js
│   ├── levels.js
│   ├── powerups.js
│   └── ui.js
└── assets/
    ├── sprites/
    └── backgrounds/
```

### Game Loop (60 FPS)
1. Input handling
2. Update physics
3. Update entities
4. Render

### Save System
- LocalStorage for high scores and unlocked levels

## Color Palette

| Element | Colors |
|---------|--------|
| Felix | #FF6B35, #FFF, #222 |
| Meadow | #7CB518, #00A8E8, #FFD23F |
| Forest | #2D5A27, #8B4513, #FFB700 |
| Cave | #6B4C9A, #00CED1, #1A1A2E |
| Castle | #4A4A4A, #C41E3A, #FF8C00 |
| Sky | #87CEEB, #FFF, #FFD700 |

## UI Design

### Main Menu
- Animated parallax background
- "Fox Runner" logo with fox
- Buttons: PLAY, SELECT LEVEL, CONTROLS

### In-game HUD
- Lives (top-left)
- Coins (center)
- Level number (top-right)
- Power-up timer bar (when active)

### Effects
- Parallax scrolling (3 layers)
- Particles on coin collection
- Screen shake on hit
- Fade transitions between levels

## Deployment

- Server: pdbbi.alanata.sk
- Apache vhost: hra.alanata.sk.conf
- DocumentRoot: /var/www/html/hra/
- SSL: Wildcard certificate *.alanata.sk
