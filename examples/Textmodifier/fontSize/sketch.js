/**
 * @title Textmodifier.fontSize
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

let presetIndex = 0;
function stepPreset(delta) {
	const sizes = window.innerWidth < 700 ? [8, 12, 16, 10] : [16, 24, 32, 12];
	presetIndex = (presetIndex + delta + sizes.length) % sizes.length;
	t.fontSize(sizes[presetIndex]);
}

t.mouseClicked(() => stepPreset(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight' || event.key === 'ArrowUp') stepPreset(1);
	if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') stepPreset(-1);
});

t.draw(() => {
	t.background(10, 12, 30);
	const left = -Math.floor((t.grid.cols - 1) / 2) + 2;
	const right = Math.floor((t.grid.cols - 1) / 2) - 2;
	const top = -Math.floor(t.grid.rows / 2);
	const basePx = window.innerWidth < 700 ? 8 : 16;
	// Reserve rows below the fixed-scale label box regardless of active base fontSize.
	const startY = top + Math.max(6, Math.ceil((12 * basePx) / t.fontSize()));
	const endY = Math.floor((t.grid.rows - 1) / 2) - 1;

	for (let y = startY; y <= endY; y++) {
		for (let x = left; x <= right; x++) {
			const onBorder = x === left || x === right || y === startY || y === endY;
			const isCrest = Math.sin((x + y) * 0.35 - t.frameCount * 0.08) > 0.45;
			t.push();
			t.translate(x, y);
			if (onBorder) {
				t.cellColor(26, 36, 72);
				t.charColor(255, 215, 110);
				t.char('+');
			} else {
				t.cellColor(14, 20, 46);
				t.charColor(isCrest ? 255 : 95, isCrest ? 195 : 150, isCrest ? 85 : 235);
				t.char(isCrest ? '#' : '.');
			}
			t.point();
			t.pop();
		}
	}
});

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	let width = 38;
	for (const row of rows) width = Math.max(width, row[0].length + 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	for (let i = 0; i < rows.length; i++) {
		const color = rows[i][1];
		t.charColor(color[0], color[1], color[2]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
}

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.FONTSIZE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CELL SCALE & GRID DENSITY', [140, 210, 255]],
		['t.fontSize(px) resizes grid cells.', [140, 160, 190]],
		[`FONT: ${t.fontSize()}PX | GRID: ${t.grid.cols}x${t.grid.rows}`, [140, 255, 200]],
		['Click / Space / Arrows: cycle size', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	presetIndex = 0;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
