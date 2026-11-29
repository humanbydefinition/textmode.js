/**
 * @title TextmodeLayer.draw
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const overlayLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const state = { phase: 0, fast: false, planeX: 0 };

function toggleTempo() {
	state.fast = !state.fast;
}
t.mouseClicked(toggleTempo);
t.keyPressed((event) => {
	if (event.key === ' ') toggleTempo();
});

t.draw(() => {
	t.background(8, 14, 28);
	const topRow = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 30) / 2));
	const scroll = Math.floor(t.frameCount * 0.2);
	t.printAlign('left', 'top');
	for (let row = 0; row < 12; row++) {
		const gate = ((row + scroll) % 4) + 2;
		t.charColor(32, 130, 92);
		t.cellColor(10, 22, 38);
		t.print('~'.repeat(5) + ' '.repeat(18) + '~'.repeat(5), -14, topRow + row);
		t.charColor(55, 215, 145);
		t.print('|', -gate, topRow + row);
		t.print('|', gate, topRow + row);
	}
	t.charColor(120, 235, 180);
	t.cellColor(8, 14, 28);
	t.print('RUNWAY HORIZON CONTOURS', -11, topRow + 13);
});

overlayLayer.draw(() => {
	t.clear();
	state.phase += state.fast ? 0.085 : 0.035;
	const topRow =
		-Math.floor(overlayLayer.grid.rows / 2) + 12 + Math.max(0, Math.floor((overlayLayer.grid.rows - 30) / 2));
	const x = Math.round(Math.sin(state.phase) * 9);
	const y = topRow + 5 + Math.round(Math.cos(state.phase * 2) * 3);
	state.planeX = x;
	t.printAlign('left', 'top');
	t.charColor(255, 195, 75);
	t.cellColor(38, 28, 10, 180);
	t.print('[-^-]', x - 2, y, { markup: false });
	t.charColor(95, 245, 175);
	t.cellColor(12, 34, 28, 190);
	t.print(`HUD ${state.fast ? 'FAST' : 'CRUISE'} X:${x}`, -9, topRow + 11);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODELAYER.DRAW', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LAYER RENDER CALLBACK', [140, 210, 255]],
		['Each layer draws its own grid pass.', [140, 160, 190]],
		[`HUD: ${state.fast ? 'FAST' : 'CRUISE'} | PLANE X=${state.planeX}`, [140, 255, 200]],
		['CLICK OR SPACE: TOGGLE HUD TEMPO', [255, 200, 80]],
	];
	const width = Math.max(...rows.map((item) => [...item[0]].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach((item, index) => {
		t.charColor(item[1][0], item[1][1], item[1][2]);
		t.print(item[0], left + 3, top + 3 + index, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
