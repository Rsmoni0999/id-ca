"use strict";

/**
 * Facebook Account Creation Bot (V81: PHONE NUMBER INTEGRATION BUILD)
 * --------------------------------------------------------------------
 * - V81: CORE CHANGE: Switched from Gmail to Random Bangladeshi Phone Number registration.
 * - V81: LOG/SAVE FIX: Updated file save format and console logs to reflect PHONE NUMBER instead of EMAIL/GMAIL.
 * - V80: CRITICAL STABILITY FIX: Added explicit page.close() before browser.close() to ensure a cleaner process shutdown 
 * and eliminate "could not be terminated" PID errors caused by high-speed concurrency.
 * - V79: FILE SAVE: Text file format is UID|PHONE_NUMBER|PASSWORD|COOKIES.
 * - V79: SPEED: Set to permanent MAX HYPER SPEED (50ms interval).
 * - V79: LIVE LOG: Format is maintained as: Serial No. | PHONE | PASS | COOKIES.
 * - V79: BRANDING: Maintained TECH UNDERWORLD branding and secured description.
 * --------------------------------------------------------------------
 */

const puppeteer = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");
puppeteer.use(StealthPlugin()); 

const fs = require('fs');
const path = require('path');
const os = require('os');
const readline = require('readline'); 

// ============ CONFIG & CONSTANTS ============
const OUTPUT_FILE = 'accounts.txt'; 
const TASK_LAUNCH_INTERVAL_MS = 50; // V80: PERMANENT MAX HYPER SPEED (50ms)
const MAX_PARALLEL_TASKS = 5; 
const FAIL_LOG_HISTORY = []; 
const MAX_FAIL_LOGS = 5; 

// ============ COLOR CODES (ANSI - BRIGHT) ============
const C_RESET = "\x1b[0m";
const C_BRIGHT = "\x1b[1m"; 
const C_FG_YELLOW = "\x1b[33m"; 
const C_FG_GREEN = "\x1b[32m"; 
const C_FG_CYAN = "\x1b[36m"; 
const C_FG_RED = "\x1b[31m";
const C_FG_MAGENTA = "\x1b[35m"; 


// ============ BRANDING (V74: PREMIUM BOT - AESTHETIC ART) ============

// V74: Thickest Possible Separator Line (Block Character '█')
const SEPARATOR_BLOCK = '█████████████████████████████████████████████████████████████████████████████████████████████████';
const SEPARATOR_TOP = `${C_BRIGHT}${C_FG_CYAN}${SEPARATOR_BLOCK}${C_RESET}`;
const SEPARATOR_BOTTOM = `${C_BRIGHT}${C_FG_MAGENTA}${SEPARATOR_BLOCK}${C_RESET}`;

// V74: LARGE, AESTHETIC LINE-ART HEADER - NEW TEXT: "PREMIUM BOT"
const ASCII_HEADER = `
${C_BRIGHT}${C_FG_RED}
 ____________________________________________________________________________________________________
|                                                                                                    |
|  _________  _______  _______  _______  __   __  _________  _   _  _________                        |
| |  _______||  ___  ||  ___  ||  ___  ||  | |  ||  _______|| | | ||  _______|                       |
| | |   ____| | |   | || |   | || |   | ||  |_|  || |   ____|| | | || |   ____|                      |
| | |  |____ | |___| || |___| || |___| ||       || |  |____ | | | || |  |____                        |
| | |_______||  ___  ||  ___  ||  ___  ||  _  | || |_______|| |_| || |_______|                       |
| |_________||_|   |_||_|   |_||_|   |_||_| |_| ||_________||_____||_________|                       |
|                                                                                                    |
|                                     _______  _______  _______                                      |
|                                    |  ___  ||  ___  ||  ___  |                                     |
|                                    | |   | || |   | || |   | |                                     |
|                                    | |___| || |___| || |___| |                                     |
|                                    |_______||_______||_______|                                     |
|____________________________________________________________________________________________________|
                                                                                                   
${C_RESET}
`;

// V78: Developer Description Box (English) - Cleaned up
const DEVELOPER_BOX = `
${SEPARATOR_TOP}
${C_BRIGHT}${C_FG_CYAN} DEVELOPER: REZAUL (TECH UNDERWORLD - Telegram) ${C_RESET}
${C_BRIGHT}${C_FG_YELLOW} DESCRIPTION: This bot is engineered for maximum speed and efficiency in creating Facebook accounts.
 Ensure your Execution Policy is set to 'RemoteSigned' for proper function. ${C_RESET}
${SEPARATOR_BOTTOM}
`;


// ============ GLOBAL STATUS ============
let isRunning = false; 
let successCount = 0;
let failCount = 0;
const runningTasks = new Set();


// ============ DATA ARRAYS ============
const USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Safari/605.1.15",
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0",
];

const FIRST_NAMES = [
    "Alex", "Aiden", "Bryan", "Caleb", "Chris", "Daniel", "David", "Ethan", "Felix", "Gabriel",
    "Henry", "Isaac", "Jack", "Jacob", "James", "Jason", "John", "Liam", "Leo", "Lucas",
    "Mark", "Matthew", "Michael", "Nathan", "Noah", "Oliver", "Owen", "Paul", "Peter", "Ryan",
    "Sam", "Scott", "Steve", "Thomas", "Tyler", "William", "Zackary", "Adam", "Jordan", "Cody",
    "Emma", "Olivia", "Ava", "Isabella", "Sophia", "Charlotte", "Amelia", "Mia", "Harper", "Evelyn",
    "Abigail", "Emily", "Elizabeth", "Sofia", "Avery", "Ella", "Scarlett", "Grace", "Chloe", "Victoria",
    "Riley", "Aria", "Lily", "Aubrey", "Zoey", "Hannah", "Layla", "Hazel", "Aurora", "Brooklyn",
    "Skylar", "Maya", "Nova", "Stella", "Violet", "Willow", "Ruby", "Alice", "Clara", "Elena",
    "Sofia", "Camila", "Luna", "Zara", "Nora", "Iris", "Freya", "Phoebe", "Elsie", "Jasmine"
];

const LAST_NAMES = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
    "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
    "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson",
    "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores",
    "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell", "Carter", "Roberts",
    "Gomez", "Phillips", "Evans", "Turner", "Diaz", "Parker", "Cruz", "Edwards", "Collins", "Reyes",
    "Stewart", "Morris", "Morgan", "Murphy", "Cook", "Rogers", "Gutierrez", "Peterson", "Cox", "Watson",
    "Brooks", "Kelly", "Howard", "Ward", "Kim", "Gray", "James", "Bennett", "Hughes", "Price",
    "Foster", "Sanders", "Ross", "Russell", "Coleman", "Perry", "Wallace", "Fisher", "Long", "Hayes"
];

// ============ UTILITIES ============

function createTempUserDataDir() {
    const tempDir = path.join(os.tmpdir(), `puppeteer_user_data_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`);
    fs.mkdirSync(tempDir, { recursive: true });
    return tempDir;
}

function deleteTempDir(dir) {
    if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

function getRandomElement(arr) {
    if (!arr || arr.length === 0) {
        throw new Error("Data array is empty or undefined. Cannot select random element.");
    }
    return arr[Math.floor(Math.random() * arr.length)];
}

function generateRandomPassword() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

// 💡 CHANGE 1: New function to generate random Bangladeshi phone numbers
function generateBanglaPhoneNumber() {
  // Common Bangladeshi mobile operator prefixes
  const prefixes = ['017', '018', '019', '013', '014', '015', '016'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  let number = prefix;
  // Generate 8 more random digits to complete the 11-digit number
  for (let i = 0; i < 8; i++) {
    number += Math.floor(Math.random() * 10);
  }
  return number; 
}


function generateRandomName() {
    return {
        firstName: getRandomElement(FIRST_NAMES),
        lastName: getRandomElement(LAST_NAMES)
    };
}

function generateRandomBrowserProps() {
    return {
        userAgent: getRandomElement(USER_AGENTS), 
        viewport: { width: 1024, height: 768, isMobile: false }, 
    };
}

function getRandomTypingDelay() {
    return Math.floor(Math.random() * (50 - 20 + 1)) + 20;
}

// V79: Updated save function to include UID
// 💡 CHANGE 2: Renamed email to phoneNumber, updated file format comment
function saveAccountToFile(uid, phoneNumber, password, cookies) {
    // File save format: UID|PHONE_NUMBER|PASSWORD|COOKIES
    const dataLine = `${uid}|${phoneNumber}|${password}|${cookies}\n`;
    try {
        fs.appendFileSync(path.join(__dirname, OUTPUT_FILE), dataLine, 'utf8');
    } catch (e) {
        printLog(`❌ CRITICAL ERROR: Could not save account to ${OUTPUT_FILE}: ${e.message}`, true);
        return false;
    }
    return true;
}

function printLog(message, isError = false) {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    
    if (isError || message.startsWith('❌ FAILED ID')) {
        const cleanMessage = message.replace(/[^a-zA-Z0-9\s:.-]/g, ''); 
        const coloredMessage = `${C_BRIGHT}${C_FG_RED}${cleanMessage}${C_RESET}`; 
        
        FAIL_LOG_HISTORY.push(`[${timestamp}] ${coloredMessage}`);
        if (FAIL_LOG_HISTORY.length > MAX_FAIL_LOGS) {
            FAIL_LOG_HISTORY.shift(); 
        }
    }
}


// ============ PUPPETEER: FB SIGNUP ============

// 💡 CHANGE 3: Renamed email parameter to phoneNumber
async function createFacebookAccount(firstName, lastName, phoneNumber, password) {
  
  const userDataDir = createTempUserDataDir();
  const browserProps = generateRandomBrowserProps(); 
  const typingDelay = getRandomTypingDelay(); 
  
  const launchArgs = [
      "--no-sandbox", 
      "--disable-gpu", 
      "--disable-setuid-sandbox",
      "--ignore-certificate-errors", 
      "--disable-dev-shm-usage", 
      "--window-size=1200,800",
      "--incognito"
  ];
  
  let browser, page; // Declare browser and page outside try to ensure access in finally
  
  try {
      browser = await puppeteer.launch({ 
          headless: true, // Running in background
          args: launchArgs, 
          userDataDir: userDataDir
      }); 
      page = await browser.newPage();
      
      await page.setUserAgent(browserProps.userAgent); 
      await page.setViewport(browserProps.viewport);

      await page.setRequestInterception(true);
      page.on('request', (request) => {
          const allowedResourceTypes = [
              'document', 'script', 'xhr', 'fetch', 'stylesheet', 'font'
          ];
          if (allowedResourceTypes.includes(request.resourceType())) {
              request.continue();
          } else {
              request.abort();
          }
      });


      let cookies = [];
      
      await page.goto("https://www.facebook.com/r.php", { waitUntil: "domcontentloaded", timeout: 120000 });
      
      await page.type('input[name="firstname"]', firstName, { delay: typingDelay });
      await page.type('input[name="lastname"]', lastName, { delay: typingDelay });
      // 💡 CHANGE 4: Inputting phone number into the registration field
      await page.type('input[name="reg_email__"]', phoneNumber, { delay: typingDelay }); 
      await page.type('input[name="reg_passwd__"]', password, { delay: typingDelay });

      await page.select("#day", "15");
      await page.select("#month", "6");
      await page.select("#year", "1998");

      await page.click('input[value="2"]');

      await Promise.all([
        page.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 120000 }), 
        page.click('button[name="websubmit"]'),
      ]);

      const errorText = await page.evaluate(() => {
          const el = document.querySelector('div[role="alert"]');
          if (el) {
              return el.textContent;
          }
          return null;
      });

      if (errorText && (errorText.includes("registration") || errorText.includes("again"))) {
          throw new Error(`Facebook Error: ${errorText.substring(0, 50)}...`);
      }

      cookies = await page.cookies();
      return cookies.filter(c => ["c_user", "xs", "fr", "datr"].includes(c.name));
      
  } catch (e) {
      throw e;
  } finally {
      // V80 FIX: Explicitly close the page first, then the browser, for cleaner process termination.
      if (page && !page.isClosed()) {
          try {
              await page.close();
          } catch (e) {
               // Log silent error, do not throw
              console.log(`[CleanUp Warning] Failed to close page: ${e.message}`);
          }
      }
      if (browser) {
          try {
              await browser.close();
          } catch (e) {
              // Log silent error, do not throw
              console.log(`[CleanUp Warning] Failed to close browser: ${e.message}`);
          }
      }
      deleteTempDir(userDataDir);
  }
}

async function processAccountCreation() {
    const { firstName, lastName } = generateRandomName();
    // 💡 CHANGE 5: Using phone number generation function
    const phoneNumber = generateBanglaPhoneNumber(); 
    const password = generateRandomPassword(); 
    
    const taskId = Date.now();
    runningTasks.add(taskId);
    
    try {
      // 💡 CHANGE 6: Passing phoneNumber instead of email
      const cookies = await createFacebookAccount(firstName, lastName, phoneNumber, password);
      
      if (cookies.some(c => c.name === "c_user")) {
        const cookieString = cookies.map(c => `${c.name}=${c.value}`).join("; ");
        
        // Extract UID from c_user cookie
        const uidCookie = cookies.find(c => c.name === "c_user");
        const uid = uidCookie ? uidCookie.value : "N/A"; 

        // V79 FIX: Saving UID, PHONE_NUMBER, Pass, Cookies to file
        // 💡 CHANGE 7: Saving phoneNumber instead of email
        if (saveAccountToFile(uid, phoneNumber, password, cookieString)) {
            successCount++;
            
            // Live Log Format: Serial No. | PHONE | PASS | COOKIES
            const countStr = String(successCount); 
            // 💡 CHANGE 8: Logging phone number details
            const phoneStr = phoneNumber.padEnd(25);
            const pwdStr = password.padEnd(15);
            
            const cookieSnippet = cookieString.substring(0, 50) + '...'; 
            
            // Log structure: [No.] PHONE | PASS | COOKIES
            // 💡 CHANGE 9: Updating log message
            const logLine = `${C_BRIGHT}${C_FG_GREEN}✅ ${countStr}. ${C_FG_YELLOW}PHONE: ${phoneStr} ${C_FG_MAGENTA}| PASS: ${pwdStr} ${C_FG_CYAN}| COOKIES: ${cookieSnippet}${C_RESET}`;
            console.log(logLine); 
        }
        
        return { success: true };
      } else {
        throw new Error("Account likely requires confirmation or was blocked by Facebook.");
      }
      
    } catch (e) {
      failCount++;
      // 💡 CHANGE 10: Logging the failed phone number
      printLog(`❌ FAILED ID: ${phoneNumber}. Reason: ${e.message.replace(/[^a-zA-Z0-9\s:.-]/g, '') || "Unknown error."}`, true); 
      return { success: false }; 
    } finally {
        runningTasks.delete(taskId);
    }
}

// ============ AUTO CREATION LOOP ============

async function startAutoCreateLoop() {
    
    if (!isRunning) {
        console.log(ASCII_HEADER); // Header with correct, aesthetic line art
        console.log(SEPARATOR_BOTTOM); // Separator line
        console.log(DEVELOPER_BOX); // Developer Box with Updated Branding

        // Premium English Menu (Simplified for MAX SPEED)
        console.log(`\n${C_BRIGHT}${C_FG_CYAN}WELCOME! FB Account Auto Creator is Ready for Launch.${C_RESET}`);
        console.log(`${C_FG_YELLOW}1. ${C_BRIGHT}START ACCOUNT CREATION (Press 1 and Enter) ${C_RESET}`);
        console.log(`${C_FG_YELLOW}2. ${C_BRIGHT}EXIT (Ctrl+C)${C_RESET}`);
        
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
            terminal: false
        });

        rl.question(`${C_BRIGHT}${C_FG_CYAN}Enter your selection and press Enter: ${C_RESET}`, (answer) => {
            const selection = answer.trim();
            
            if (selection === '1') {
                isRunning = true;
                rl.close();

                console.log(`${SEPARATOR_BOTTOM}`);
                console.log(`${C_BRIGHT}${C_FG_GREEN}✅ STARTING! Running at maximum speed.${C_RESET}`);
                // 💡 CHANGE 11: Updating log message header
                console.log(`${C_BRIGHT}${C_FG_MAGENTA}⭐ LIVE SUCCESS ACCOUNTS LOGS (PHONE | PASS | COOKIES):${C_RESET}`);
                console.log(`${SEPARATOR_BOTTOM}`);
                
                runCreationTasks();
            } else if (selection === '2') {
                rl.close();
                handleExit();
            }
             else {
                console.log(`\n${C_FG_RED}❌ Invalid selection. Please restart the script.${C_RESET}`);
                rl.close();
                handleExit(); 
            }
        });
        return;
    }
}

async function runCreationTasks() {
    
    while (isRunning) {
        
        if (runningTasks.size < MAX_PARALLEL_TASKS) { 
            // Running at permanent MAX HYPER SPEED
            processAccountCreation(); 
            await new Promise(r => setTimeout(r, TASK_LAUNCH_INTERVAL_MS));
        } else {
             // Wait quickly if max tasks are running
             await new Promise(r => setTimeout(r, 500)); 
        }
    }

    await new Promise(r => setTimeout(r, 1000));
    
    console.log(`\n${SEPARATOR_BOTTOM}`);
    console.log(`🛑 ${C_BRIGHT}${C_FG_YELLOW}Stopping Auto Creator. Final Stats: Success: ${successCount} | Fails: ${failCount}${C_RESET}`);
    console.log(`🛑 ${C_BRIGHT}${C_FG_YELLOW}All tasks finished. Program terminated. Press Enter to close.${C_RESET}`);
    console.log(`${SEPARATOR_BOTTOM}`);
}


// ============ INITIALIZATION & CLEANUP ============

function handleExit() {
    isRunning = false;
    setTimeout(() => {
        process.exit();
    }, 5000); 
}

process.on('SIGINT', handleExit);
process.on('SIGTERM', handleExit);

startAutoCreateLoop();