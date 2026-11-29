/**
 * @title Textmodifier.isKeyPressed
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const padKeys = ['a', 's', 'd', ' ', 'ArrowRight'];
const padLabels = ['A', 'S', 'D', 'SPC', 'RGT'];
const padLevels = [0.25, 0.25, 0.25, 0.25, 0.25];
let demoPadIndex = 0;
let demoHoldFrames = 0;
let activeSummary = 'NONE';

t.mouseClicked(() => {
	demoPadIndex = (demoPadIndex + 1) % padKeys.length;
	demoHoldFrames = 24;
});

t.draw(() => {
	t.background(10, 14, 24);
	if (demoHoldFrames > 0) demoHoldFrames -= 1;

	const top = -Math.floor(t.grid.rows / 2);
	const capY = Math.floor((t.grid.rows - 1) / 2) - 2;
	const maxBarRows = Math.max(5, capY - top - 14);
	const heldNames = [];

	t.printAlign('center', 'middle');
	for (let index = 0; index < padKeys.length; index++) {
		// Poll t.isKeyPressed(key) on every frame to sustain held notes.
		const keyHeld = t.isKeyPressed(padKeys[index]);
		const isHeld = keyHeld || (demoHoldFrames > 0 && index === demoPadIndex);
		if (isHeld) heldNames.push(padLabels[index]);

		const idleWave = 0.22 + 0.14 * Math.sin(t.frameCount * 0.09 + index * 1.1);
		padLevels[index] += ((isHeld ? 0.95 : idleWave) - padLevels[index]) * 0.24;

		const x = (index - 2) * 8;
		const barRows = Math.max(1, Math.round(padLevels[index] * maxBarRows));
		for (let step = 0; step < barRows; step++) {
			t.cellColor(isHeld ? 18 : 16, isHeld ? 72 : 28, isHeld ? 54 : 46);
			t.charColor(isHeld ? 90 : 75, isHeld ? 255 : 155, isHeld ? 175 : 215);
			t.print(isHeld ? '====' : '----', x, capY - 2 - step, { markup: false });
		}
		t.cellColor(isHeld ? 28 : 18, isHeld ? 110 : 32, isHeld ? 80 : 54);
		t.charColor(isHeld ? 190 : 130, 255, isHeld ? 220 : 245);
		t.print(`[${padLabels[index]}]`, x, capY, { markup: false });
	}
	activeSummary = heldNames.length > 0 ? heldNames.join(' ') : 'NONE';
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		{ text: 'TEXTMODIFIER.ISKEYPRESSED', color: [120, 240, 180] },
		{ text: '------------------------------------', color: [70, 100, 140] },
		{ text: 'CONCEPT: LIVE HELD-KEY POLLING', color: [140, 210, 255] },
		{ text: 'Polls t.isKeyPressed(key) each frame.', color: [140, 160, 190] },
		{ text: `HELD PADS: ${activeSummary}`, color: [140, 255, 200] },
		{ text: 'HOLD A S D SPACE RIGHT OR CLICK', color: [255, 200, 80] },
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
