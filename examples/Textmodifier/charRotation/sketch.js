/**
 * @title Textmodifier.charRotation
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });
const MODES = ['CW', 'CCW', 'SORT'];
let modeIndex = 0;

function cycleMode() {
	modeIndex = (modeIndex + 1) % MODES.length;
}
t.mousePressed(cycleMode);
t.keyPressed((data) => {
	if (data.key === ' ') cycleMode();
});
function drawRotated(glyph, deg, x, y) {
	t.charRotation(deg);
	t.print(glyph, x, y);
	t.charRotation(0);
}
t.draw(() => {
	const { cols, rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 12;
	const halfW = Math.min(15, Math.floor((cols - 10) / 2));
	const halfH = Math.min(5, Math.floor((rows - 18) / 2));
	const topY = Math.max(safeTop + 1, Math.round((safeTop + rows / 2 - 2) / 2) - halfH);
	const botY = topY + halfH * 2;
	const ccw = MODES[modeIndex] === 'CCW';

	t.background(10, 14, 22);
	t.printAlign('left', 'top');
	t.cellColor(20, 26, 38);
	t.charColor(95, 195, 240);
	for (let x = -halfW + 1; x < halfW; x++) {
		drawRotated('>', ccw ? 180 : 0, x, topY);
		drawRotated('>', ccw ? 0 : 180, x, botY);
	}
	for (let y = topY + 1; y < botY; y++) {
		drawRotated('>', ccw ? 270 : 90, halfW, y);
		drawRotated('>', ccw ? 90 : 270, -halfW, y);
	}
	drawRotated('L', 90, -halfW, topY);
	drawRotated('L', 180, halfW, topY);
	drawRotated('L', 270, halfW, botY);
	drawRotated('L', 0, -halfW, botY);
	if (MODES[modeIndex] === 'SORT') {
		t.charColor(120, 240, 180);
		drawRotated('T', 0, 0, topY);
		drawRotated('T', 180, 0, botY);
		for (let y = topY + 1; y < botY; y++) drawRotated('^', 180, 0, y);
	}

	const spanX = halfW * 2;
	const spanY = halfH * 2;
	const perim = (spanX + spanY) * 2;
	const step = Math.floor(t.frameCount * 0.22);
	t.cellColor(58, 42, 16);
	t.charColor(255, 195, 75);
	for (let p = 0; p < 4; p++) {
		const pos = ((((ccw ? perim - step : step) + p * Math.floor(perim / 4)) % perim) + perim) % perim;
		if (pos < spanX) t.print('[#]', -halfW + pos - 1, topY, { markup: false });
		else if (pos < spanX + spanY) t.print('[#]', halfW - 1, topY + pos - spanX, { markup: false });
		else if (pos < spanX * 2 + spanY) t.print('[#]', halfW - (pos - spanX - spanY) - 1, botY, { markup: false });
		else t.print('[#]', -halfW - 1, botY - (pos - spanX * 2 - spanY), { markup: false });
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const lines = [
		['TEXTMODIFIER.CHARROTATION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: QUARTER-TURN CONVEYOR', [140, 210, 255]],
		['charRotation() uses 0/90/180/270 deg.', [140, 160, 190]],
		[`BELT MODE: ${MODES[modeIndex]}`, [140, 255, 200]],
		['CLICK/SPACE: SWITCH BELT MODE', [255, 200, 80]],
	];
	t.clear();
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, lines.length + 2);
	t.resetMatrix();
	t.printAlign('left', 'top');
	for (let row = 0; row < lines.length; row++) {
		t.charColor(...lines[row][1]);
		t.print(lines[row][0], left + 3, top + 3 + row);
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
