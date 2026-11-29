/**
 * @title Textmodifier.flipY
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const SCENES = ['ALPINE PEAKS', 'PINE SHORE', 'RUNIC ARCH', 'MIRROR OFF'];
let sceneIdx = 0;

function stepScene(delta) {
	sceneIdx = (sceneIdx + delta + SCENES.length) % SCENES.length;
}
t.mouseClicked(() => stepScene(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') stepScene(1);
	if (event.key === 'ArrowLeft') stepScene(-1);
});

t.draw(() => {
	t.background(8, 16, 24);
	const minY = -Math.floor(t.grid.rows / 2) + 12;
	const maxY = Math.floor((t.grid.rows - 1) / 2) - 1;
	const waterY = Math.round((minY + maxY) / 2);
	const halfW = Math.min(20, Math.floor((t.grid.cols - 6) / 2));
	const spanY = Math.min(12, Math.floor((maxY - minY) / 2) - 1);
	const mirror = sceneIdx !== 3;
	t.printAlign('center', 'middle');
	t.cellColor(8, 16, 24);
	function drawPair(x, dist, text) {
		if (dist < 1 || dist > spanY) return;
		t.flipY(false);
		t.charColor(225, 242, 255);
		t.print(text, x, waterY - dist);
		t.flipY(mirror);
		t.charColor(86, 178, 210);
		t.print(text, x, waterY + dist);
	}
	const birdX = Math.round(Math.sin(t.secs * 0.9) * Math.min(12, halfW - 3));
	drawPair(birdX, Math.min(spanY, 6), '\\v/');
	for (let col = -12; col <= 12; col += 6) {
		if (sceneIdx === 1) {
			for (let h = 1; h <= Math.min(spanY, 5); h++) drawPair(col, h, h === 5 ? '^' : 'T');
		} else if (sceneIdx === 2) {
			drawPair(col, 1, 'P');
			drawPair(col, 2, 'A');
			drawPair(col, 3, '^');
		} else {
			drawPair(col, 2, '/A\\');
			drawPair(col, 3, 'A');
			drawPair(col, 4, '^');
		}
	}
	t.flipY(false);
	for (let x = -halfW; x <= halfW; x++) {
		const wave = Math.sin(t.secs * 3 + x * 0.45);
		t.charColor(75, Math.round(165 + wave * 40), 215);
		t.print(wave > 0 ? '~' : '-', x, waterY);
	}
});

labelLayer.draw(() => {
	const rows = [
		['TEXTMODIFIER.FLIPY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: VERTICAL FJORD REFLECTION', [140, 210, 255]],
		['t.flipY(true) flips glyphs upside-down.', [140, 160, 190]],
		[`SCENE: ${SCENES[sceneIdx]} (${sceneIdx === 3 ? 'FLAT' : 'FLIPY'})`, [140, 255, 200]],
		['Click / Space / Arrows: cycle scene', [255, 200, 80]],
	];
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const boxW = Math.max(...rows.map((row) => [...row[0]].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (boxW - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxW, rows.length + 2);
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
