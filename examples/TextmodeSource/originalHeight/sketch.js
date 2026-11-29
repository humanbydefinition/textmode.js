/**
 * @title TextmodeSource.originalHeight
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: fontSize() });
const labelLayer = t.layers.add({ fontSize: fontSize() });
const canvas = Object.assign(document.createElement('canvas'), { width: 160, height: 120 });
const ctx = canvas.getContext('2d');
const TARGET_ROWS = [6, 10, 14, 18];
let heightIndex = 1;
let currentRows = 10;
let drawRows = 10;
let source = null;

function paintLighthouse(angle) {
	ctx.fillStyle = '#071224';
	ctx.fillRect(0, 0, 160, 120);
	const sweep = Math.sin(angle) * 28;
	ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
	ctx.beginPath();
	ctx.moveTo(54, 24);
	ctx.lineTo(160, Math.max(0, 10 + sweep));
	ctx.lineTo(160, Math.min(100, 48 + sweep));
	ctx.fill();
	for (let row = 0; row < 4; row++) {
		ctx.fillStyle = row % 2 === 0 ? '#ef4444' : '#f8fafc';
		ctx.fillRect(36 + row, 32 + row * 17, 26 - row * 2, 17);
	}
	ctx.fillStyle = '#fef08a';
	ctx.fillRect(38, 18, 22, 13);
	ctx.fillStyle = '#38bdf8';
	ctx.fillRect(0, 100, 160, 20);
}
const stepHeight = (delta) => (heightIndex = (heightIndex + delta + TARGET_ROWS.length) % TARGET_ROWS.length);
t.setup(() => {
	source = t.createTexture(canvas).characters(' .:-=+*#%@').cellColor(7, 16, 32);
});
t.mouseClicked(() => stepHeight(1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowUp') stepHeight(1);
	else if (e.key === 'ArrowDown') stepHeight(-1);
});
t.draw(() => {
	t.background(7, 16, 32);
	if (!source) return;
	paintLighthouse(t.secs * 1.4);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const availRows = Math.max(6, t.grid.rows - 13);
	currentRows += (Math.min(TARGET_ROWS[heightIndex], availRows) - currentRows) * 0.16;
	drawRows = Math.max(4, Math.round(currentRows));
	const drawW = Math.max(14, Math.min(26, t.grid.cols - 20));
	const centerY = safeTop + Math.floor(availRows / 2);
	t.translate(-5, centerY);
	t.image(source, drawW, drawRows);
	t.resetMatrix();
	const calX = Math.floor(drawW / 2) - 3;
	const calH = Math.min(14, availRows);
	const calTop = centerY - Math.floor(calH / 2);
	t.printAlign('left', 'top');
	t.cellColor(7, 16, 32);
	t.charColor(56, 189, 248);
	for (let row = 0; row < calH; row++) t.print(row === 0 || row === calH - 1 ? '+--' : '|', calX, calTop + row);
	t.charColor(125, 211, 252);
	t.print(`${source.originalHeight} PX`, calX + 4, centerY - 1);
	t.charColor(255, 200, 80);
	t.print(`DRAW ${drawRows}R`, calX + 4, centerY + 1);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const origH = source ? source.originalHeight : 120;
	const rows = [
		['TEXTMODESOURCE.ORIGINALHEIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LIGHTHOUSE VERTICAL ENLARGER', [140, 210, 255]],
		['originalHeight stays 120 px on scale.', [140, 160, 190]],
		[`ORIG: ${origH} PX | DRAW: ${drawRows} ROWS`, [140, 255, 200]],
		['CLICK/SPACE/UP-DOWN: STEP HEIGHT', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 21, top + 5.5);
	t.rect(39, 8);
	t.resetMatrix();
	rows.forEach(([txt, c], i) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + i);
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(fontSize());
	for (const layer of t.layers.all) layer.fontSize(fontSize());
});
