/**
 * @title Textmodifier.keyReleased
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const slotEnergy = [0.25, 0.25, 0.65, 0.25, 0.85, 0.25, 0.55, 0.25, 0.25];
const slotTags = ['---', '---', 'KEY', '---', 'REL', '---', 'UP', '---', '---'];
let releaseCount = 0;
let lastReleased = 'NONE';
let holdCharge = 0;

function spawnRelease(rawKey, charge) {
	releaseCount += 1;
	lastReleased = (rawKey.trim() || 'SPACE').toUpperCase().slice(0, 10);
	const slot = (releaseCount - 1) % 9;
	slotEnergy[slot] = 0.5 + charge * 0.5;
	slotTags[slot] = lastReleased.slice(0, 3);
	holdCharge = 0;
}
t.keyPressed(() => {
	holdCharge = Math.max(holdCharge, 0.25);
});
// keyReleased fires when a held key is let go, releasing the stored charge.
t.keyReleased((data) => spawnRelease(data.key, holdCharge || 0.4));
t.mouseClicked(() => spawnRelease('CLICK', 0.9));

t.draw(() => {
	t.background(18, 10, 24);
	if (holdCharge > 0) holdCharge = Math.min(1, holdCharge + 0.04);
	const baseLineY = Math.floor((t.grid.rows - 1) / 2) - 3;
	const maxBarRows = Math.max(5, baseLineY + Math.floor(t.grid.rows / 2) - 13);
	const scanSlot = Math.floor(t.frameCount / 4) % 9;
	t.printAlign('center', 'middle');
	for (let slot = 0; slot < 9; slot++) {
		slotEnergy[slot] = Math.max(0.2, slotEnergy[slot] * 0.992);
		const shimmer = 0.08 * Math.sin(t.frameCount * 0.1 + slot);
		const x = (slot - 4) * 4;
		const isScan = slot === scanSlot;
		t.cellColor(28, 16, 38);
		t.charColor(isScan ? 255 : 120, isScan ? 170 : 85, isScan ? 230 : 165);
		t.print(isScan ? '=+=' : '---', x, baseLineY, { markup: false });
		t.cellColor(18, 10, 24);
		t.charColor(240, 175, 225);
		t.print(slotTags[slot], x, baseLineY + 1, { markup: false });
		const barRows = Math.max(1, Math.round((slotEnergy[slot] + shimmer) * maxBarRows));
		for (let step = 0; step < barRows; step++) {
			const isPeak = step === barRows - 1;
			t.cellColor(isPeak ? 82 : 44, isPeak ? 26 : 18, isPeak ? 72 : 62);
			t.charColor(isPeak ? 255 : 205, isPeak ? 150 : 115, 245);
			t.print(isPeak ? '^^^' : '|||', x, baseLineY - 1 - step, { markup: false });
		}
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		{ text: 'TEXTMODIFIER.KEYRELEASED', color: [120, 240, 180] },
		{ text: '------------------------------------', color: [70, 100, 140] },
		{ text: 'CONCEPT: KEY UP-STROKE DECAY SCOPE', color: [140, 210, 255] },
		{ text: 'Spawns a decay bar on key release.', color: [140, 160, 190] },
		{ text: `RELEASES: ${Math.min(releaseCount, 9999)}  LAST: ${lastReleased}`, color: [140, 255, 200] },
		{ text: 'RELEASE ANY KEY OR CLICK TO PULSE', color: [255, 200, 80] },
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
