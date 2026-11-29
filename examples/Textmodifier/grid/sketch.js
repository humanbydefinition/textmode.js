/**
 * @title Textmodifier.grid
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });
const modes = ['AXES', 'QUADRANT', 'CELL PX'];
let modeIndex = 0;

function nextMode() {
	modeIndex = (modeIndex + 1) % modes.length;
}
t.mouseClicked(nextMode);
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') nextMode();
});

t.draw(() => {
	t.background(10, 18, 22);
	const left = -Math.floor((t.grid.cols - 1) / 2);
	const right = Math.floor(t.grid.cols / 2);
	const safeTop = -Math.floor(t.grid.rows / 2) + 10;
	const safeBot = Math.floor((t.grid.rows - 1) / 2) - 1;
	const originY = Math.max(safeTop + 3, 0);
	const rx = Math.max(-1, Math.min(1, Math.cos(t.secs * 0.85) * 1.45));
	const ry = Math.max(-1, Math.min(1, Math.sin(t.secs * 0.85) * 1.45));
	const probeX = Math.round(rx * Math.max(4, right - 4));
	const probeY = Math.round((safeTop + safeBot) / 2 + ry * Math.max(2, (safeBot - safeTop) / 2 - 2));
	t.printAlign('left', 'top');
	for (let y = Math.ceil((safeTop + 1) / 5) * 5; y < safeBot; y += 5) {
		for (let x = Math.ceil((left + 1) / 5) * 5; x < right; x += 5) {
			const sameX = probeX < 0 ? x < 0 : x >= 0;
			const sameY = probeY < originY ? y < originY : y >= originY;
			const glow = modeIndex === 1 && sameX && sameY;
			t.cellColor(glow ? 22 : 12, glow ? 48 : 22, glow ? 52 : 28);
			t.charColor(glow ? 255 : 55, glow ? 205 : 105, glow ? 90 : 115);
			t.print('+', x, y);
		}
	}
	t.cellColor(14, 28, 34);
	t.charColor(modeIndex === 0 ? 130 : 80, modeIndex === 0 ? 240 : 175, modeIndex === 0 ? 185 : 150);
	for (let x = left; x <= right; x++) {
		t.print(x % 5 === 0 ? '+' : '-', x, originY);
		if (x % 5 === 0 && x !== 0 && x > left + 1 && x < right - 2) t.print(String(x), x, originY + 1);
	}
	for (let y = safeTop; y <= safeBot; y++) {
		t.print(y % 5 === 0 ? '+' : '|', 0, y);
		if (y % 5 === 0 && y !== originY && y > safeTop && y < safeBot) t.print(String(y), 1, y);
	}
	t.charColor(140, 210, 255);
	t.print(`(${left},${safeTop})`, left + 1, safeTop);
	t.print(`(${left},${safeBot})`, left + 1, safeBot);
	t.printAlign('right', 'top');
	t.print(`(${right},${safeTop})`, right, safeTop);
	t.print(`(${right},${safeBot})`, right, safeBot);
	t.printAlign('center', 'top');
	t.cellColor(24, 58, 66);
	t.charColor(120, 255, 200);
	t.print(modeIndex === 2 ? `${t.grid.cellWidth}x${t.grid.cellHeight}PX` : '(0,0)', 0, originY);
	t.cellColor(72, 38, 14);
	t.charColor(255, 195, 75);
	t.print('@', probeX, probeY);
	t.print(`(${probeX},${probeY})`, probeX > 0 ? probeX - 5 : probeX + 5, probeY);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.GRID', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CENTERED CELL COORDINATES', [140, 210, 255]],
		['t.grid gives cols, rows & cell px.', [140, 160, 190]],
		[`GRID: ${t.grid.cols}x${t.grid.rows} (${t.grid.cellWidth}x${t.grid.cellHeight}PX)`, [140, 255, 200]],
		[`MODE: ${modes[modeIndex]}  CLICK/SPACE`, [255, 200, 80]],
	];
	const boxW = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (boxW - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxW, rows.length + 2);
	t.pop();
	rows.forEach(([text, c], i) => {
		t.charColor(c[0], c[1], c[2]);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
