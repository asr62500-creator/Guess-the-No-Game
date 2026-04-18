# 🎮 Multiplayer Guessing Game - Setup Guide

## Overview

This is a real-time multiplayer guessing game that works between two devices using Node.js backend with Socket.io.

## Files Created

- **server.js** - Node.js backend with Express and Socket.io
- **package.json** - Dependencies configuration
- **MultiplayerGuessingGame.html** - Frontend UI
- **teestttt_twoUser.js** - Game functions (local version)
- **TwoPlayerGuessGame.html** - Single-device local version

## Prerequisites

Make sure you have **Node.js** installed on your computer.
Download from: https://nodejs.org/

## Installation & Setup

### Step 1: Install Dependencies

Open PowerShell or Command Prompt and navigate to your project folder:

```powershell
cd "c:\Users\NSSD1\OneDrive\Desktop\iamithakur._\Second Sem\JavaScript-JS"
npm install
```

This will install:

- Express.js (web framework)
- Socket.io (real-time communication)
- CORS (cross-origin requests)

### Step 2: Start the Server

Run the server with:

```powershell
npm start
```

Or if you have nodemon installed:

```powershell
npm run dev
```

You should see:

```
🎮 Multiplayer Guessing Game Server running on http://localhost:3000
Server is ready for players to connect!
```

### Step 3: Access the Game

#### Player 1 (Room Creator):

- Open browser: `http://localhost:3000`
- Click "Create New Game Room"
- Enter your name
- Share the 6-character code with Player 2

#### Player 2 (Room Joiner):

- On a different device/browser, open: `http://YOUR_COMPUTER_IP:3000`
  - (Replace YOUR_COMPUTER_IP with your computer's local IP)
- Click "Join Existing Room"
- Enter Player 1's room code
- Enter your name

### Step 4: Play

1. Both players enter their secret numbers (1-100)
2. Players take turns guessing each other's numbers
3. First one to guess correctly wins!
4. Play again or exit to menu

## Finding Your Computer's IP Address

### Windows:

```powershell
ipconfig
```

Look for "IPv4 Address" (usually starts with 192.168.x.x or 10.x.x.x)

### Mac/Linux:

```bash
ifconfig
```

Look for "inet" address

## Troubleshooting

**Issue: "Connection refused" or "Cannot reach localhost:3000"**

- Make sure Node.js server is running
- Check if you're on the same network

**Issue: Player 2 can't join with room code**

- Verify the room code is typed correctly (uppercase)
- Check that Player 1 hasn't closed the page

**Issue: npm command not found**

- Node.js is not installed. Download from nodejs.org

**Issue: "Port 3000 already in use"**

- Another app is using port 3000. Either:
  - Close the other application
  - Or change the PORT in server.js (line 70)

## Game Rules

- Each player enters a secret number between 1-100
- Players alternate guessing each other's number
- Feedback: "Too high", "Too low", or correct
- First player to guess correctly wins
- Can play multiple rounds

## Features

✅ Real-time multiplayer on different devices
✅ Room codes for easy joining
✅ Live connection status
✅ Multiple rounds support
✅ Clean, modern UI
✅ Instant feedback

Enjoy the game! 🎮
