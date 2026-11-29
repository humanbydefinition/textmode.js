/**
 * @title TextmodeGrid.responsive
 */
const initialSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialSize });
const labelLayer = t.layers.add({ fontSize: initialSize });
let isLocked = false;

function applyMode() {
	if (isLocked) {
		t.grid.cols = Math.min(24, Math.floor(window.innerWidth / t.grid.cellWidth));
		t.grid.rows = Math.min(14, Math.floor(window.innerHeight / t.grid.cellHeight));
	} else {
		t.grid.responsive();
		t.grid.reset();
	}
}
function toggleMode() {
	isLocked = !isLocked;
	applyMode();
}
t.mousePressed(toggleMode);
t.touchStarted(toggleMode);
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'Enter') toggleMode();
});

t.draw(() => {
	t.background(20, 14, 10);
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const safeTop =
		top + Math.max(0, Math.ceil((11 * labelLayer.grid.cellHeight - t.grid.offsetY) / t.grid.cellHeight));
	const bottom = top + rows - 1;
	const pulse = Math.floor(t.frameCount * 0.45);
	t.printAlign('left', 'top');
	for (let y = safeTop; y <= bottom; y++) {
		for (let x = left; x < left + cols; x++) {
			const onEdge = x === left || x === left + cols - 1 || y === safeTop || y === bottom;
			const diag = (x - left + y - safeTop + pulse) % 10 === 0;
			let glyph = diag ? '/' : '.';
			if (onEdge) glyph = '+';
			t.charColor(onEdge || diag ? 255 : 175, onEdge || diag ? 195 : 145, onEdge || diag ? 85 : 115);
			t.cellColor(onEdge ? 44 : 28, onEdge ? 30 : 20, onEdge ? 16 : 14);
			t.print(glyph, x, y);
		}
	}
	t.charColor(245, 234, 210);
	t.cellColor(48, 32, 16);
	t.print(isLocked ? ' LOCKED 24x14 ' : ` AUTO ${cols}x${rows} `, -7, Math.floor((safeTop + bottom) / 2));
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const base = t.layers.base.grid;
	const mode = isLocked ? 'LOCKED' : 'AUTO (RESPONSIVE)';
	const rows = [
		['TEXTMODEGRID.RESPONSIVE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RESTORE AUTO GRID SIZING', [140, 210, 255]],
		['responsive() unlocks viewport fit.', [140, 160, 190]],
		[`MODE: ${mode} ${base.cols}x${base.rows}`, [140, 255, 200]],
		['CLICK OR SPACE TO TOGGLE MODE', [255, 200, 80]],
	];
	const width = Math.max(...rows.map((entry) => [...entry[0]].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	for (let idx = 0; idx < rows.length; idx++) {
		t.charColor(rows[idx][1][0], rows[idx][1][1], rows[idx][1][2]);
		t.print(rows[idx][0], left + 3, top + 3 + idx);
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
	applyMode();
});
