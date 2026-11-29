/**
 * @title TextmodeGlyphRamp.at
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const ramp = t.createGlyphRamp(' .:-=+*#%@');
let probeTemp = 10;
let autoSweep = true;

function setProbe(y) {
	if (!Number.isFinite(y)) return;
	const topY = -Math.floor(t.grid.rows / 2) + (t.grid.cols >= 72 ? 3 : 12);
	probeTemp = t.constrain(t.map(y, Math.floor(t.grid.rows / 2) - 4, topY, -20, 40), -20, 40);
	autoSweep = false;
}
t.mousePressed((d) => setProbe(d.position.y));
t.mouseDragged((d) => setProbe(d.position.y));
t.touchStarted((d) => setProbe(d.touch.y));
t.touchMoved((d) => setProbe(d.touch.y));
t.keyPressed((d) => {
	if (d.key === ' ') autoSweep = true;
	if (d.key === 'ArrowUp' || d.key === 'ArrowDown') {
		probeTemp = t.constrain(probeTemp + (d.key === 'ArrowUp' ? 3 : -3), -20, 40);
		autoSweep = false;
	}
});

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i);
	}
}

t.draw(() => {
	t.background(10, 14, 26);
	t.printAlign('left', 'top');
	if (autoSweep) probeTemp = Math.sin(t.frameCount * 0.03) * 30 + 10;
	const { cols, rows } = t.grid;
	const centerX = cols >= 72 ? Math.floor(cols * 0.25) : 0;
	const topY = -Math.floor(rows / 2) + (cols >= 72 ? 3 : 12);
	const bottomY = Math.floor(rows / 2) - 4;
	const toY = (v) => Math.round(t.map(v, -20, 40, bottomY, topY));
	t.cellColor(10, 14, 26);
	t.charColor(120, 205, 245);
	for (const k of [-20, 0, 20, 40]) t.print(`${k > 0 ? `+${k}` : k}-`.padStart(4, ' '), centerX - 13, toY(k));
	t.print('LO      PR      HI', centerX - 9, bottomY + 2);
	t.charColor(255, 195, 90);
	t.print('(@@)    (@@)    (@@)', centerX - 10, bottomY + 1);
	for (let y = topY; y <= bottomY; y++) {
		const temp = t.map(y, bottomY, topY, -20, 40);
		const heat = t.norm(temp, -20, 40);
		t.cellColor(14, 20, 34);
		t.charColor(65, 95, 135);
		t.print('|..|    |..|    |..|', centerX - 10, y);
		t.cellColor(38, 20, 12);
		t.charColor(180 + heat * 75, 85 + heat * 145, 35 + heat * 75);
		for (const x of [-8, 0, 8])
			if (temp <= probeTemp + x) t.print(ramp.at(temp, -20, 40).repeat(2), centerX + x - 1, y);
	}
	t.charColor(140, 235, 255);
	t.cellColor(18, 42, 72);
	t.print('>', centerX - 10, toY(probeTemp));
	t.print(`< ${probeTemp >= 0 ? '+' : ''}${probeTemp.toFixed(0)}C`, centerX + 10, toY(probeTemp));
});

labelLayer.draw(() => {
	const signed = `${probeTemp >= 0 ? '+' : ''}${probeTemp.toFixed(1)}`;
	drawLabel([
		['TEXTMODEGLYPHRAMP.AT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: MAP RANGE TO RAMP GLYPH', [140, 210, 255]],
		['at(temp, -20, 40) maps temp to glyph.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TEMP: ${signed}C -> "${ramp.at(probeTemp, -20, 40)}"`, [140, 255, 200]],
		['DRAG/CLICK OR UP/DN | SPACE AUTO', [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
