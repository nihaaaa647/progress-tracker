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
        width: 600,
        height: 500,
        frame: false,          
        alwaysOnTop: true,     
        resizable: true,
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

// listening
ipcMain.on('save-activity', (event, answer) => {
    const cleanAnswer = answer && answer.trim() !== "" ? answer.trim() : "N/A";
    
    const date = new Date();
    const filename = `./logs/${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}.txt`;
    const logLine = `${getcurrentdate()}: ${cleanAnswer}\n`;

    fs.appendFileSync(filename, logLine);
    
    if (popupWindow) {
        popupWindow.close();
    }
});
ipcMain.on("window-close", () => {

    popupWindow.close();
    const answer= "N/A"
    const filename = `./logs/${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}.txt`;
    const log=`${getcurrentdate()}: ${answer}\n`;
    fs.appendFileSync(filename, log);
});

ipcMain.on("window-minimize", () => {

    popupWindow.minimize();

});

ipcMain.on("window-maximize", () => {

    if(popupWindow.isMaximized()){

        popupWindow.unmaximize();

    }else{

        popupWindow.maximize();

    }

});

// lifecycle
app.whenReady().then(() => {
    triggerPopup();
    setInterval(triggerPopup, 15 * 60 * 1000);
});

// electron apps quit when all windows are closed- to prevent that we do this
app.on('window-all-closed', (e) => {
    e.preventDefault(); 
});