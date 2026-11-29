/**
 * @title Textmodifier.color2
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });

const GEL_PRESETS = [
	{ name: 'DRAMA', key: [255, 205, 110], fill: [90, 155, 255], rim: [235, 75, 130] },
	{ name: 'SUNSET', key: [255, 130, 70], fill: [255, 210, 100], rim: [170, 80, 220] },
	{ name: 'NEON', key: [70, 245, 215], fill: [255, 80, 195], rim: [130, 140, 255] },
];
const state = { preset: 0 };

function cyclePreset(step = 1) {
	state.preset = (state.preset + step + GEL_PRESETS.length) % GEL_PRESETS.length;
}
t.mouseClicked(() => cyclePreset(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') cyclePreset(1);
	else if (event.key === 'ArrowLeft') cyclePreset(-1);
});

function beamHit(x, y, rigX, rigY, targetX, height) {
	const depth = (y - rigY) / height;
	const width = 1.4 + depth * 5.5;
	const dist = Math.abs(x - (rigX + (targetX - rigX) * depth));
	return dist <= width ? 1 - (dist / width) * 0.45 : 0;
}

t.draw(() => {
	t.background(8, 9, 16);
	const { cols, rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 10;
	const stageH = Math.max(10, Math.floor(rows / 2) - safeTop - 1);
	const halfW = Math.floor(Math.max(26, Math.min(48, cols - 6)) / 2);
	const rigY = safeTop + 1;
	const floorY = safeTop + stageH - 2;
	const preset = GEL_PRESETS[state.preset];
	const keyGel = t.color(preset.key[0], preset.key[1], preset.key[2]);
	const fillGel = t.color(preset.fill[0], preset.fill[1], preset.fill[2]);
	const rimGel = t.color(preset.rim[0], preset.rim[1], preset.rim[2]);
	const spots = [
		{ x: -Math.floor(halfW * 0.55), target: Math.sin(t.secs * 1.1) * halfW * 0.45, gel: keyGel },
		{ x: 0, target: Math.cos(t.secs * 0.8) * halfW * 0.35, gel: fillGel },
		{ x: Math.floor(halfW * 0.55), target: Math.sin(t.secs * 1.4 + 2) * halfW * 0.45, gel: rimGel },
	];
	t.printAlign('center', 'middle');
	for (let y = rigY; y <= floorY; y += 1) {
		for (let x = -halfW; x <= halfW; x += 1) {
			let [r, g, b] = x % 4 === 0 ? [24, 20, 34] : [16, 14, 26];
			for (const spot of spots) {
				const hit = beamHit(x, y, spot.x, rigY, spot.target, floorY - rigY);
				r = Math.min(255, r + Math.round(spot.gel.r * hit * 0.42));
				g = Math.min(255, g + Math.round(spot.gel.g * hit * 0.42));
				b = Math.min(255, b + Math.round(spot.gel.b * hit * 0.42));
			}
			const prop = Math.abs(x) <= 1 && y >= floorY - 3 && y < floorY;
			const boost = prop ? 255 : 40;
			t.cellColor(r, g, b);
			t.charColor(Math.min(255, r + boost), Math.min(255, g + boost), Math.min(255, b + boost));
			t.print(y === floorY ? '=' : prop ? (y === floorY - 3 ? 'O' : '#') : x % 4 === 0 ? '|' : '.', x, y);
		}
	}
	for (const spot of spots) {
		t.cellColor(spot.gel);
		t.charColor(12, 14, 22);
		t.print(' V ', spot.x, rigY);
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const preset = GEL_PRESETS[state.preset];
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5);
	t.rect(38, 7);
	t.resetMatrix();
	t.charColor(120, 240, 180);
	t.print('TEXTMODIFIER.COLOR2', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('t.color(r, g, b, a?) RGB gel lights', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`${preset.name} | KEY(${preset.key.join(',')})`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE/ARROWS: CYCLE GEL SET', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = cellSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
