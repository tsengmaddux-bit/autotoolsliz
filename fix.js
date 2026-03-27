const fs = require('fs');
let text = fs.readFileSync('c:/Users/USER/.gemini/antigravity/scratch/note-alarm-app/script.js', 'utf8');

const anchor1 = '}, 30 * 60 * 1000);';
const anchor2 = '/* ---------------- Sports Schedule Logic ---------------- */';

const idx1 = text.indexOf(anchor1);
const idx2 = text.indexOf(anchor2);

if (idx1 !== -1 && idx2 !== -1 && idx1 < idx2) {
    const newText = text.substring(0, idx1 + anchor1.length) + '\n\n' + text.substring(idx2);
    fs.writeFileSync('c:/Users/USER/.gemini/antigravity/scratch/note-alarm-app/script.js', newText);
    console.log('Fixed script.js successfully');
} else {
    console.log('Could not find anchors properly', idx1, idx2);
}
