const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('fs');

let popupWindow = null;

if (!fs.existsSync("./logs")) {
    fs.mkdirSync("./logs");
}

function getcurrentdate() {
    const date = new Date();
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function triggerPopup() {
    if (popupWindow) return;

    popupWindow = new BrowserWindow({
        width: 450,
        height: 220,
        frame: false,          
        alwaysOnTop: true,     
        resizable: false,
        center: true,          
        webPreferences: {
            nodeIntegration: true,     
            contextIsolation: false
        }
    });

    popupWindow.loadFile('index.html');

    popupWindow.on('closed', () => {
        popupWindow = null;
    });
}

// 2. Listen for the visual page sending the logged text
ipcMain.on('save-activity', (event, answer) => {
    const cleanAnswer = answer && answer.trim() !== "" ? answer.trim() : "No response recorded";
    
    const date = new Date();
    const filename = `./logs/${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}.txt`;
    const logLine = `${getcurrentdate()}: ${cleanAnswer}\n`;

    fs.appendFileSync(filename, logLine);
    
    // Close the popup window dynamically once saved
    if (popupWindow) {
        popupWindow.close();
    }
});

// 3. Electron App Lifecycle
app.whenReady().then(() => {
    // Trigger popup immediately on launch
    triggerPopup();

    // Start our 15-minute intervals (change to 5000 for quick testing!)
    setInterval(triggerPopup, 15 * 60 * 1000);
});

// Prevent the background app from closing if window is shut down
app.on('window-all-closed', (e) => {
    e.preventDefault(); 
});