#!/usr/bin/env node
const { PNG } = require('pngjs');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const THICKNESS = 4;

function gaussianRandom(mean = 0, stdev = 1) {
    const u1 = 1 - Math.random();
    const u2 = Math.random();
    const randStdNormal = Math.sqrt(-2.0 * Math.log(u1)) *
        Math.sin(2.0 * Math.PI * u2);
    return mean + stdev * randStdNormal;
}

function drawThickLine(png, x1, y1, x2, y2, addNoise = false) {
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const sx = (x1 < x2) ? 1 : -1;
    const sy = (y1 < y2) ? 1 : -1;
    let err = dx - dy;

    // Add some randomness to simulate handwritten variation
    const noiseAmount = addNoise ? THICKNESS * 0.2 : 0;

    while(true) {
        // Draw a slightly thicker line with variation
        for (let offsetX = -Math.floor(THICKNESS/2); offsetX <= Math.floor(THICKNESS/2); offsetX++) {
            for (let offsetY = -Math.floor(THICKNESS/2); offsetY <= Math.floor(THICKNESS/2); offsetY++) {
                const noiseX = addNoise ? gaussianRandom(0, noiseAmount) : 0;
                const noiseY = addNoise ? gaussianRandom(0, noiseAmount) : 0;
                const drawX = x1 + offsetX + Math.round(noiseX);
                const drawY = y1 + offsetY + Math.round(noiseY);

                if (drawX >= 0 && drawX < png.width && drawY >= 0 && drawY < png.height) {
                    const idx = (png.width * drawY + drawX) << 2;
                    png.data[idx] = 0;     // R
                    png.data[idx+1] = 0;   // G
                    png.data[idx+2] = 0;   // B
                    png.data[idx+3] = 255 * (1 - Math.abs(offsetX/THICKNESS) * Math.abs(offsetY/THICKNESS)); // A with alpha falloff
                }
            }
        }

        if (x1 === x2 && y1 === y2) break;
        const e2 = 2 * err;
        if (e2 > -dy) { err -= dy; x1 += sx; }
        if (e2 < dx) { err += dx; y1 += sy; }
    }
}

function drawCistercianNumber(num) {
    // Create a PNG
    const png = new PNG({ width: 100, height: 100 });

    // Fill with white background
    for (let y = 0; y < png.height; y++) {
        for (let x = 0; x < png.width; x++) {
            const idx = (png.width * y + x) << 2;
            png.data[idx] = 255;     // R
            png.data[idx+1] = 255;   // G
            png.data[idx+2] = 255;   // B
            png.data[idx+3] = 255;   // A
        }
    }

    // Validation
    if(num > 9999 || num < -9999 || num == '' || num == undefined || num == null ) {
        console.error('Number out of range. Must be between -9999 and 9999.');
        return null;
    }

    // ALWAYS draw the middle vertical line with noise
    drawThickLine(png, 50, 10, 50, 90, true);

    let stringNum = Math.abs(num).toString();
    stringNum = stringNum.padStart(4, "0");

    // Negative number handling
    if(num < 0) {
        drawThickLine(png, 30, 50, 70, 50);
    }

    // Draw the number - use direct coordinate translation
    for(let i = 3; i >= 0; i--) {
        const digit = parseInt(stringNum.charAt(3-i));

        switch(digit) {
            case 1: // Top
                if (i === 0) drawThickLine(png, 50, 10, 70, 10);
                if (i === 1) drawThickLine(png, 50, 10, 30, 10);
                if (i === 2) drawThickLine(png, 50, 90, 70, 90);
                if (i === 3) drawThickLine(png, 50, 90, 30, 90);
                break;
            case 2: // Middle
                if (i === 0) drawThickLine(png, 50, 30, 70, 30);
                if (i === 1) drawThickLine(png, 50, 30, 30, 30);
                if (i === 2) drawThickLine(png, 50, 70, 70, 70);
                if (i === 3) drawThickLine(png, 50, 70, 30, 70);
                break;
            case 3: // Diagonal to top
                if (i === 0) drawThickLine(png, 50, 10, 70, 30);
                if (i === 1) drawThickLine(png, 50, 10, 30, 30);
                if (i === 2) drawThickLine(png, 50, 90, 70, 70);
                if (i === 3) drawThickLine(png, 50, 90, 30, 70);
                break;
            case 4: // Diagonal to bottom
                if (i === 0) drawThickLine(png, 50, 30, 70, 10);
                if (i === 1) drawThickLine(png, 50, 30, 30, 10);
                if (i === 2) drawThickLine(png, 50, 70, 70, 90);
                if (i === 3) drawThickLine(png, 50, 70, 30, 90);
                break;
            case 5: // Vertical line with one segment
                if (i === 0) {
                    drawThickLine(png, 50, 10, 70, 10);
                    drawThickLine(png, 50, 10, 50, 30);
                }
                if (i === 1) {
                    drawThickLine(png, 50, 10, 30, 10);
                    drawThickLine(png, 50, 10, 50, 30);
                }
                if (i === 2) {
                    drawThickLine(png, 50, 90, 70, 90);
                    drawThickLine(png, 50, 90, 50, 70);
                }
                if (i === 3) {
                    drawThickLine(png, 50, 90, 30, 90);
                    drawThickLine(png, 50, 90, 50, 70);
                }
                break;
            case 6: // Right side vertical line
                if (i === 0) drawThickLine(png, 70, 10, 70, 30);
                if (i === 1) drawThickLine(png, 30, 10, 30, 30);
                if (i === 2) drawThickLine(png, 70, 90, 70, 70);
                if (i === 3) drawThickLine(png, 30, 90, 30, 70);
                break;
            case 7: // Top segment with right vertical
                if (i === 0) {
                    drawThickLine(png, 50, 10, 70, 10);
                    drawThickLine(png, 50, 10, 70, 30);
                }
                if (i === 1) {
                    drawThickLine(png, 50, 10, 30, 10);
                    drawThickLine(png, 50, 10, 30, 30);
                }
                if (i === 2) {
                    drawThickLine(png, 50, 90, 70, 90);
                    drawThickLine(png, 50, 90, 70, 70);
                }
                if (i === 3) {
                    drawThickLine(png, 50, 90, 30, 90);
                    drawThickLine(png, 50, 90, 30, 70);
                }
                break;
            case 8: // Bottom segment
                if (i === 0) drawThickLine(png, 50, 30, 70, 30);
                if (i === 1) drawThickLine(png, 50, 30, 30, 30);
                if (i === 2) drawThickLine(png, 50, 70, 70, 70);
                if (i === 3) drawThickLine(png, 50, 70, 30, 70);
                break;
            case 9: // Full square
                if (i === 0) {
                    drawThickLine(png, 50, 10, 70, 10);
                    drawThickLine(png, 50, 30, 70, 30);
                    drawThickLine(png, 50, 10, 50, 30);
                    drawThickLine(png, 70, 10, 70, 30);
                }
                if (i === 1) {
                    drawThickLine(png, 50, 10, 30, 10);
                    drawThickLine(png, 50, 30, 30, 30);
                    drawThickLine(png, 50, 10, 50, 30);
                    drawThickLine(png, 30, 10, 30, 30);
                }
                if (i === 2) {
                    drawThickLine(png, 50, 90, 70, 90);
                    drawThickLine(png, 50, 70, 70, 70);
                    drawThickLine(png, 50, 90, 50, 70);
                    drawThickLine(png, 70, 90, 70, 70);
                }
                if (i === 3) {
                    drawThickLine(png, 50, 90, 30, 90);
                    drawThickLine(png, 50, 70, 30, 70);
                    drawThickLine(png, 50, 90, 50, 70);
                    drawThickLine(png, 30, 90, 30, 70);
                }
                break;
        }
    }

    return png;
}

// CLI logic
const args = process.argv.slice(2);

if (args.length === 0) {
    console.error('Please provide a number to draw');
    process.exit(1);
}

const num = parseInt(args[0]);
const png = drawCistercianNumber(num);

if (png) {
    // Ensure data directory exists
    const dataDir = path.join(__dirname, 'data');
    fs.mkdirSync(dataDir, { recursive: true });

    const filename = path.join(dataDir, `cistercian_${num}.png`);
    const writeStream = fs.createWriteStream(filename);
    png.pack().pipe(writeStream);
    writeStream.on('finish', () => {
        // Remove extended attributes (macOS specific)
        try {
            execSync(`xattr -d com.apple.quarantine "${filename}" 2>/dev/null || true`);
        } catch (error) {
            // Ignore errors if the attribute doesn't exist
        }
        console.log(`Saved Cistercian numeral for ${num} to ${filename}`);
    });
}