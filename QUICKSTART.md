# Quick Restart Checklist

## One-Line Restart (After First Setup)

```
cd "c:\Users\NSSD1\OneDrive\Desktop\iamithakur._\Guess-the-No-Game"; npm start
```

Then in another terminal:

```
.\ngrok http 3000
```

---

## Step-by-Step Quick Reference

1. **Terminal 1 - Start Game Server:**

   ```
   cd "c:\Users\NSSD1\OneDrive\Desktop\iamithakur._\Guess-the-No-Game"
   npm start
   ```

   ✅ Server runs on `http://localhost:3000`

2. **Terminal 2 - Start ngrok Tunnel:**

   ```
   .\ngrok http 3000
   ```

   ✅ Tunnel active at `https://jogger-retreat-unsolved.ngrok-free.dev`

3. **Share the URL with friends:**
   ```
   https://jogger-retreat-unsolved.ngrok-free.dev
   ```

---

## If Port 3000 is Busy:

```
netstat -ano | findstr :3000
taskkill /PID <PID> /F
npm start
```

## One-Time Setup (First Time Only):

1. Download ngrok: `Invoke-WebRequest -Uri "https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-windows-amd64.zip" -OutFile "ngrok.zip"`
2. Extract: `Expand-Archive -Path "ngrok.zip" -DestinationPath "."`
3. Add authtoken: `.\ngrok config add-authtoken 3CXqRhjAY9XXUrcmvLbGTjzjzmv_359Uq9WDR87Uv4YDJ7czL`

---

**Now you're ready to play! Open the URL and share the room code with friends.** 🎮
