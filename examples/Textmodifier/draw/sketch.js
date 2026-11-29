/**
 * @title Textmodifier.draw
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const waveNames = ['SINE', 'STEP', 'SAWTOOTH', 'HARMONIC'];
const samples = new Array(32).fill(0);
let waveIndex = 0;

function sampleWave(phase, mode) {
	if (mode === 0) return Math.sin(phase);
	if (mode === 1) return Math.sin(phase) >= 0 ? 0.75 : -0.75;
	if (mode === 2) return ((phase / (Math.PI * 2)) % 1) * 2 - 1;
	return 0.65 * Math.sin(phase) + 0.35 * Math.sin(phase * 3);
}
function nextWave() {
	waveIndex = (waveIndex + 1) % waveNames.length;
}
t.mouseClicked(nextWave);
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') nextWave();
});

t.draw(() => {
	t.background(10, 20, 14);
	// Advance the 32-column sample buffer once per rendered frame.
	samples.shift();
	samples.push(sampleWave(t.frameCount * 0.22, waveIndex));

	const top = -Math.floor(t.grid.rows / 2);
	const bottom = Math.floor((t.grid.rows - 1) / 2);
	const scopeMid = Math.max(top + 18, Math.floor((top + 13 + bottom) / 2));
	const amp = Math.max(3, Math.min(6, scopeMid - top - 13, bottom - scopeMid - 1));
	t.printAlign('center', 'middle');
	for (let col = 0; col < samples.length; col++) {
		const x = -16 + col;
		const sampleY = scopeMid - Math.round(samples[col] * amp);
		t.cellColor(14, 32, 20);
		t.charColor(48, 105, 65);
		t.print(col % 4 === 0 ? '+' : '-', x, scopeMid, { markup: false });
		const stepDir = sampleY >= scopeMid ? 1 : -1;
		for (let y = scopeMid; y !== sampleY; y += stepDir) {
			t.cellColor(14, 48, 28);
			t.charColor(75, 195, 115);
			t.print('|', x, y, { markup: false });
		}
		const isHead = col === samples.length - 1;
		t.cellColor(isHead ? 45 : 22, isHead ? 115 : 75, isHead ? 48 : 34);
		t.charColor(isHead ? 220 : 130, 255, isHead ? 140 : 145);
		t.print(isHead ? '@' : '*', x, sampleY, { markup: false });
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		{ text: 'TEXTMODIFIER.DRAW', color: [120, 240, 180] },
		{ text: '------------------------------------', color: [70, 100, 140] },
		{ text: 'CONCEPT: CONTINUOUS FRAME LOOP', color: [140, 210, 255] },
		{ text: 'draw() updates buffer once each frame.', color: [140, 160, 190] },
		{ text: `FRAME: ${t.frameCount % 10000}  WAVE: ${waveNames[waveIndex]}`, color: [140, 255, 200] },
		{ text: 'CLICK OR SPACE: CYCLE WAVEFORM', color: [255, 200, 80] },
	];
	const boxWidth = Math.max(...rows.map((row) => row.text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (boxWidth - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxWidth, rows.length + 2);
	t.pop();
	let rowY = top + 3;
	for (const row of rows) {
		t.charColor(row.color[0], row.color[1], row.color[2]);
		t.print(row.text, left + 3, rowY++, { markup: false });
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
