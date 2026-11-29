/**
 * @title Textmodifier.layers
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const airshipLayer = t.layers.add({ fontSize });
const archLayer = t.layers.add({ fontSize });
const labelLayer = t.layers.add({ fontSize });

let inFront = false;
const swapOrder = () => {
	t.layers.swap(archLayer, airshipLayer);
	inFront = !inFront;
};
t.mouseClicked(swapOrder);
t.keyPressed((e) => (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'ArrowLeft') && swapOrder());
t.draw(() => {
	t.background(14, 16, 28);
	const minY = -Math.floor(t.grid.rows / 2) + 12;
	const maxY = Math.floor((t.grid.rows - 1) / 2) - 1;
	const halfW = Math.min(20, Math.floor((t.grid.cols - 4) / 2));
	t.printAlign('center', 'middle');
	t.cellColor(14, 16, 28);
	t.charColor(65, 78, 125);
	for (let i = 0; i < 16; i++) t.print(i % 2 === 0 ? '.' : '+', ((i * 13) % 36) - 18, minY + ((i * 5) % 14));
	t.charColor(95, 78, 86);
	for (let x = -halfW; x <= halfW; x++) t.print('=', x, maxY);
});
archLayer.draw(() => {
	t.clear();
	const minY = -Math.floor(archLayer.grid.rows / 2) + 12;
	const maxY = Math.floor((archLayer.grid.rows - 1) / 2) - 2;
	const midY = Math.round((minY + maxY) / 2);
	const h = Math.max(6, maxY - minY + 1);
	t.char(' ');
	t.cellColor(128, 58, 46);
	t.charColor(216, 118, 92);
	const drawBox = (x, y, w, bh) => {
		t.push();
		t.translate(x, y);
		t.rect(w, bh);
		t.pop();
	};
	drawBox(-8, midY, 5, h);
	drawBox(8, midY, 5, h);
	drawBox(0, minY + 2, 21, 3);
});
airshipLayer.draw(() => {
	t.clear();
	const minY = -Math.floor(airshipLayer.grid.rows / 2) + 12;
	const maxY = Math.floor((airshipLayer.grid.rows - 1) / 2) - 2;
	const halfW = Math.min(18, Math.floor((airshipLayer.grid.cols - 10) / 2));
	const shipX = Math.round(Math.sin(t.secs * 0.9) * halfW);
	const shipY = Math.round((minY + maxY) / 2) + 1;
	t.printAlign('center', 'middle');
	t.cellColor(18, 54, 64);
	t.charColor(120, 235, 220);
	t.print('<====O====>', shipX, shipY);
	t.charColor(255, 215, 110);
	t.print('[***]', shipX, shipY + 1);
});
labelLayer.draw(() => {
	const rows = [
		['TEXTMODIFIER.LAYERS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LAYER STACK REORDERING', [140, 210, 255]],
		['t.layers.swap(a, b) flips z-order.', [140, 160, 190]],
		[`AIRSHIP: ${inFront ? 'IN FRONT OF ARCH' : 'BEHIND ARCH'}`, [140, 255, 200]],
		['Click / Space / Arrows: swap layers', [255, 200, 80]],
	];
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + 37 / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(38, rows.length + 2);
	t.pop();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
