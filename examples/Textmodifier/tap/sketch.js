/**
 * @title Textmodifier.tap
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const state = { waves: [], count: 0, lastTap: '(0,0)' };
const clamp = (value, min, max) => Math.max(min, Math.min(max, Math.round(value)));

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.char(' ');
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
}
function dropPebble(pos) {
	if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return;
	state.count += 1;
	state.lastTap = `(${clamp(pos.x, -99, 99)},${clamp(pos.y, -99, 99)})`;
	state.waves.push({ x: Math.round(pos.x), y: Math.round(pos.y), born: t.secs });
	if (state.waves.length > 4) state.waves.shift();
}

t.tap((data) => dropPebble(data.touch));
t.mouseClicked((data) => dropPebble(data.position));

t.draw(() => {
	t.background(16, 14, 12);
	const halfW = Math.floor(t.grid.cols / 2) - 1;
	const [top, bottom] = [-Math.floor(t.grid.rows / 2), Math.floor((t.grid.rows - 1) / 2)];
	const safeTop = top + 11;
	const midY = Math.round((safeTop + bottom) / 2);
	const s1x = -Math.round(halfW * 0.4);
	const s2x = Math.round(halfW * 0.44);
	const s2y = Math.max(safeTop + 2, midY - 2);

	state.waves = state.waves.filter((wave) => t.secs - wave.born < 2.2);
	t.printAlign('center', 'middle');
	t.cellColor(16, 14, 12);
	for (let y = top; y <= bottom; y += 1) {
		for (let x = -halfW; x <= halfW; x += 2) {
			let waveHit = 0;
			for (const wave of state.waves) {
				const age = t.secs - wave.born;
				const dist = Math.hypot((x - wave.x) * 0.65, y - wave.y);
				if (Math.abs(dist - age * 14) < 1.35) waveHit = Math.max(waveHit, 1 - age / 2.2);
			}
			const stoneDist = Math.min(
				Math.hypot((x - s1x) * 0.6, y - (midY + 1)) - 3.1,
				Math.hypot((x - s2x) * 0.6, y - s2y) - 2.5
			);
			if (waveHit > 0.08) {
				t.charColor(110, 235, 255);
				t.print(waveHit > 0.5 ? 'O' : 'o', x, y);
			} else if (stoneDist < 0) {
				const moss = stoneDist > -0.9 && (x + y) % 3 === 0;
				t.charColor(moss ? 105 : 135, moss ? 175 : 130, moss ? 110 : 122);
				t.print(moss ? '*' : '#', x, y);
			} else {
				const rake = Math.sin(y * 1.1 + Math.sin(x * 0.14 + t.secs * 0.7) * 1.5);
				const halo = stoneDist < 2.2;
				t.charColor(halo ? 235 : 175, halo ? 205 : 148, halo ? 148 : 102);
				t.print(halo || rake > 0.15 ? '~' : '-', x, y);
			}
		}
	}
	for (const wave of state.waves) {
		if (t.secs - wave.born < 0.7) {
			t.charColor(165, 245, 255);
			t.print('*', clamp(wave.x, -halfW, halfW), clamp(wave.y, safeTop, bottom - 1));
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.TAP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ZEN SAND GARDEN POOL', [140, 210, 255]],
		['t.tap(fn) fires on a quick single tap.', [140, 160, 190]],
		[`TAPS: ${state.count % 1000} | AT ${state.lastTap}`, [140, 255, 200]],
		['TAP OR CLICK TO DROP PEBBLE WAVE', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = getFontSize();
	t.fontSize(fontSize);
	labelLayer.fontSize(fontSize);
});
