/**
 * @title Textmodifier.secs2
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const SPEEDS = [1, 2, 0.5];
const PLANETS = [
	{ omega: 1.8, scale: 0.42, glyph: 'o', color: [255, 135, 115] },
	{ omega: 0.9, scale: 0.7, glyph: '@', color: [110, 235, 255] },
	{ omega: 0.45, scale: 1.0, glyph: 'O', color: [140, 255, 195] },
];
let speedIndex = 0;
t.mouseClicked(() => (speedIndex = (speedIndex + 1) % SPEEDS.length));
t.keyPressed((event) => event.key === ' ' && (speedIndex = (speedIndex + 1) % SPEEDS.length));
t.draw(() => {
	t.background(8, 12, 24);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const bottom = Math.floor((t.grid.rows - 1) / 2) - 1;
	const centerY = Math.floor((safeTop + bottom) / 2);
	const maxRy = Math.max(4, Math.floor((bottom - safeTop) / 2) - 1);
	const maxRx = Math.max(8, Math.min(Math.floor((t.grid.cols - 6) / 2), Math.round(maxRy * 1.9)));
	const speed = SPEEDS[speedIndex];
	const angles = PLANETS.map((planet) => t.secs * planet.omega * speed);
	const aligned = Math.abs(Math.sin(angles[0] - angles[1])) < 0.25;
	const orbitX = (angle, scale) => Math.round(Math.cos(angle) * maxRx * scale);
	const orbitY = (angle, scale) => centerY + Math.round(Math.sin(angle) * maxRy * scale);

	t.printAlign('center', 'middle');
	for (let s = 0; s < 16; s++) {
		const sx = Math.round((((s * 29) % 100) / 100 - 0.5) * Math.max(10, t.grid.cols - 4));
		const sy = safeTop + 1 + ((s * 7) % Math.max(4, bottom - safeTop - 1));
		t.cellColor(8, 12, 24);
		t.charColor(65, 95, 145);
		t.print((s + Math.floor(t.secs * 2)) % 3 === 0 ? '+' : '.', sx, sy);
	}
	for (let p = 0; p < PLANETS.length; p++) {
		const planet = PLANETS[p];
		const a = angles[p];
		t.cellColor(8, 12, 24);
		t.charColor(52, 78, 122);
		for (let i = 0; i < 40; i++) {
			const ring = (i / 40) * Math.PI * 2;
			t.print(i % 5 === 0 ? 'o' : '-', orbitX(ring, planet.scale), orbitY(ring, planet.scale));
		}
		// Eclipse shadow band trails behind each planet away from the Sun.
		t.cellColor(4, 6, 14);
		t.charColor(aligned ? 120 : 65, aligned ? 215 : 95, aligned ? 255 : 145);
		for (let step = 1; step <= 4 && planet.scale + step * 0.12 <= 1.15; step++) {
			const dist = planet.scale + step * 0.12;
			t.print(aligned ? '#' : ':', orbitX(a, dist), orbitY(a, dist));
		}
		t.cellColor(20, 32, 54);
		t.charColor(...planet.color);
		t.print(`[${planet.glyph}]`, orbitX(a, planet.scale), orbitY(a, planet.scale), { markup: false });
	}

	const flare = Math.sin(t.secs * 4) > 0 ? '*' : '+';
	t.charColor(255, 210, 85);
	t.cellColor(58, 38, 10);
	t.print(`\\ ${flare} /`, 0, centerY - 1, { markup: false });
	t.print(`/ ${flare} \\`, 0, centerY + 1, { markup: false });
	t.cellColor(78, 52, 12);
	t.print(`${flare}(@)${flare}`, 0, centerY, { markup: false });
});

labelLayer.draw(() => {
	const rows = [
		['TEXTMODIFIER.SECS2', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CONTINUOUS ORBITAL PHASE', [140, 210, 255]],
		['t.secs * omega drives planet alignment', [140, 160, 190]],
		[`SPEED: ${SPEEDS[speedIndex]}x  SECS: ${(t.secs % 1000).toFixed(1)}s`, [140, 255, 200]],
		['CLICK / SPACE: CYCLE 1x / 2x / 0.5x', [255, 200, 80]],
	];
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const boxW = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 1.5 + boxW / 2, top + 2.5 + rows.length / 2);
	t.rect(boxW, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
