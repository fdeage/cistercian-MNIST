#!/usr/bin/env node
const { PNG } = require('pngjs');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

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

    // Line coordinates (same as before)
    const numbers = [
        // ... (previous coordinates remain the same, omitted for brevity)
    ];

    // Drawing function
    function drawLine(x1, y1, x2, y2) {
        const dx = Math.abs(x2 - x1);
        const dy = Math.abs(y2 - y1);
        const sx = (x1 < x2) ? 1 : -1;
        const sy = (y1 < y2) ? 1 : -1;
        let err = dx - dy;

        while(true) {
            const idx = (png.width * y1 + x1) << 2;
            png.data[idx] = 0;     // R
            png.data[idx+1] = 0;   // G
            png.data[idx+2] = 0;   // B
            png.data[idx+3] = 255; // A

            if (x1 === x2 && y1 === y2) break;
            const e2 = 2 * err;
            if (e2 > -dy) { err -= dy; x1 += sx; }
            if (e2 < dx) { err += dx; y1 += sy; }
        }
    }

    // ALWAYS draw the middle vertical line
    drawLine(50, 10, 50, 90);

    let stringNum = Math.abs(num).toString();
    stringNum = stringNum.padStart(4, "0");

    // Negative number handling
    if(num < 0) {
        drawLine(30, 50, 70, 50);
    }

    // Draw the number
    for(let i = 3; i >= 0; i--) {
        const digit = parseInt(stringNum.charAt(3-i));

        if(digit === 0) continue;

        const coords = numbers[i][digit-1];
        for(let j = 1; j < coords.length; j++) {
            drawLine(coords[j-1][0], coords[j-1][1],
                     coords[j][0], coords[j][1]);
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