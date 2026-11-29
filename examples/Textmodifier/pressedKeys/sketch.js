/**
 * @title Textmodifier.pressedKeys
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const stringCount = 9;
const energy = new Array(stringCount).fill(0);
let lastKey = 'NONE';
let plucks = 0;

// Every character of the key name selects a string, so 'ArrowUp' is not read as 'p'.
function keyIndex(key) {
	return [...key].reduce((total, character) => total + character.codePointAt(0), 0) % stringCount;
}

function drawLabel(lines) {
	const { cols, rows } = labelLayer.grid;
	const [left, top] = [-Math.floor((cols - 1) / 2), -Math.floor(rows / 2)];
	const width = Math.max(...lines.map(([text]) => [...text].length)) + 2;
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + (width + 3) / 2, top + (lines.length + 5) / 2);
	t.rect(width, lines.length + 2);
	t.pop();
	t.printAlign('left', 'top');
	lines.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

t.keyPressed((data) => {
	lastKey = (data.key === ' ' ? 'SPACE' : data.key).toUpperCase();
	energy[keyIndex(data.key)] = 1;
	plucks = (plucks + 1) % 1000;
});

t.draw(() => {
	t.background(12, 6, 16);
	const { cols, rows } = t.grid;
	const halfCols = Math.floor(cols / 2);
	const halfHeight = Math.floor(rows / 2);
	const spacing = Math.min(6, (cols - 4) / (stringCount - 1));
	const heldStrings = new Set(t.pressedKeys.map(keyIndex));
	for (let index = 0; index < stringCount; index++) {
		energy[index] = heldStrings.has(index) ? 1 : energy[index] * 0.988;
		const vibration = energy[index];
		const amplitude = 0.15 + vibration * 2.8;
		const stringX = Math.round((index - (stringCount - 1) / 2) * spacing);
		const phase = t.secs * (4 + vibration * 10) + index * 1.3;
		if (vibration > 0.18) {
			// A pluck marker hangs above a vibrating string.
			t.charColor(255, 180 + vibration * 60, 120);
			const markerX = stringX + Math.round(Math.sin(t.secs * 3 + index) * amplitude);
			t.print('*', markerX, -halfHeight + 2);
		}
		if (vibration > 0.5) t.charColor(255, 200, 120);
		else if (vibration > 0.12) t.charColor(224, 96, 156);
		else t.charColor(106, 54, 100);

		for (let y = -halfHeight + 3; y < halfHeight - 4; y++) {
			const bow = Math.round(Math.sin(y * 0.55 + phase) * amplitude);
			const nextBow = Math.round(Math.sin((y + 1) * 0.55 + phase) * amplitude);
			let slope = nextBow > bow ? '/' : '|';
			if (nextBow < bow) slope = '\\';
			t.print(slope, stringX + bow, y);
		}
	}
	// Stage floor below the strings.
	t.charColor(96, 52, 92);
	t.print('='.repeat(Math.max(0, cols - 3)), -halfCols + 2, halfHeight - 4);
});

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.PRESSEDKEYS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LIVE HELD-KEY SET', [140, 210, 255]],
		['pressedKeys lists the keys held now.', [140, 160, 190]],
		['Each held key bows one string.', [140, 160, 190]],
		[`HELD: ${t.pressedKeys.length}  PLUCKS: ${plucks}  LAST: ${lastKey.slice(0, 10)}`, [140, 255, 200]],
		['HOLD KEYS TO BOW THE STRINGS', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
