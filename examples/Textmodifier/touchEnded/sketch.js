/**
 * @title Textmodifier.touchEnded
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const state = { boats: [], launched: 0, lastLift: '(0,0)' };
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
function launchBoat(pos) {
	if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return;
	state.launched += 1;
	state.lastLift = `(${clamp(pos.x, -99, 99)},${clamp(pos.y, -99, 99)})`;
	state.boats.push({ x: pos.x, y: pos.y, phase: t.secs * 2.5 });
	if (state.boats.length > 12) state.boats.shift();
}

t.touchEnded((data) => launchBoat(data.touch));
t.mouseReleased((data) => launchBoat(data.position));

t.draw(() => {
	t.background(8, 16, 24);
	const halfW = Math.floor(t.grid.cols / 2) - 1;
	const [top, bottom] = [-Math.floor(t.grid.rows / 2), Math.floor((t.grid.rows - 1) / 2)];
	const safeTop = top + 11;
	const riverMid = Math.round((safeTop + bottom) / 2);

	// Braided river chevrons framed by curving mossy banks and a mid-stream sandbar.
	t.printAlign('center', 'middle');
	t.cellColor(8, 16, 24);
	for (let y = top; y <= bottom; y += 1) {
		for (let x = -halfW; x <= halfW; x += 2) {
			const wave = Math.sin(x * 0.16 - t.secs * 2.2 + y * 0.45);
			const isLand =
				y <= top + 1 ||
				y >= bottom - 2 ||
				Math.hypot((x - Math.round(halfW * 0.28)) * 0.55, y - riverMid) < 3.2;
			if (isLand) {
				t.charColor(68, 148, 92);
				t.print((x + y) % 4 === 0 ? '#' : '"', x, y);
			} else {
				const fast = wave > 0.35;
				let glyph = wave > -0.2 ? '~' : '=';
				if (fast) glyph = '>';
				t.charColor(fast ? 85 : 34, fast ? 225 : 118, fast ? 195 : 138);
				t.print(glyph, x, y);
			}
		}
	}

	const held = t.touches[0] || (t.mouseIsPressed ? t.mouse : null);
	if (held && Number.isFinite(held.x) && Number.isFinite(held.y)) {
		t.charColor(120, 245, 210);
		t.print('( )', clamp(held.x, -halfW + 1, halfW - 1), clamp(held.y, safeTop, bottom - 3));
	}
	for (const boat of state.boats) {
		if (boat.x > halfW + 2) continue;
		boat.x += 0.14;
		const bx = clamp(boat.x, -halfW + 1, halfW);
		const by = clamp(boat.y + Math.sin(t.secs * 3 + boat.phase) * 0.6, safeTop, bottom - 3);
		t.charColor(85, 225, 195);
		t.print('~.', Math.max(-halfW, bx - 3), by);
		t.charColor(255, 195, 85);
		t.print('\\_/', bx, by);
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.TOUCHENDED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: BRAIDED RIVER PAPER BOATS', [140, 210, 255]],
		['t.touchEnded(fn) fires on lift-off.', [140, 160, 190]],
		[`BOATS: ${state.launched % 1000} | AT ${state.lastLift}`, [140, 255, 200]],
		['HOLD THEN LIFT TOUCH OR MOUSE', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = getFontSize();
	t.fontSize(fontSize);
	labelLayer.fontSize(fontSize);
});
