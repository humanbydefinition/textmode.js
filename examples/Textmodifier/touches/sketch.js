/**
 * @title Textmodifier.touches
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });

const hasMouseContact = () => t.mouseIsPressed && Number.isFinite(t.mouse.x) && Number.isFinite(t.mouse.y);
const clamp = (val, min, max) => Math.max(min, Math.min(max, Math.round(val)));

t.draw(() => {
	t.background(6, 18, 24);
	const left = -Math.floor(t.grid.cols / 2);
	const right = left + t.grid.cols - 1;
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const bottom = Math.floor((t.grid.rows - 1) / 2);
	const contacts = [];
	const pushContact = (pos) => {
		if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return;
		contacts.push({
			index: contacts.length,
			x: clamp(pos.x, left + 2, right - 2),
			y: clamp(pos.y, safeTop + 1, bottom - 1),
		});
	};
	for (const touch of t.touches) pushContact(touch);
	// Fall back to one mouse point on desktop while the mouse button is held.
	if (contacts.length === 0 && hasMouseContact()) pushContact(t.mouse);

	t.printAlign('center', 'middle');
	t.cellColor(6, 18, 24);
	for (let y = safeTop; y <= bottom; y += 2) {
		for (let x = left + 2; x <= right - 2; x += 4) {
			const ripple = Math.sin(x * 0.25 + t.secs * 1.4) + Math.cos(y * 0.3 - t.secs);
			t.charColor(18, Math.round(72 + ripple * 18), Math.round(96 + ripple * 22));
			t.print(ripple > 0.35 ? '~' : '.', x, y);
		}
	}

	// Draw vertical bioluminescent harp strings across the lagoon.
	for (let sx = left + 3; sx <= right - 3; sx += 3) {
		const plucked = contacts.some((node) => Math.abs(node.x - sx) <= 2);
		const shimmer = Math.sin(sx * 0.28 - t.secs * 2.4);
		t.charColor(80, 210, 185);
		t.print('o', sx, safeTop);
		t.print('o', sx, bottom);
		for (let y = safeTop + 1; y < bottom; y++) {
			const sway = plucked ? Math.round(Math.sin(t.secs * 24 + y * 0.6)) : 0;
			let glyph = shimmer > 0.35 ? ':' : '|';
			if (plucked) glyph = sway >= 0 ? ')' : '(';
			t.charColor(plucked ? 120 : 65, plucked ? 255 : Math.round(185 + shimmer * 40), plucked ? 205 : 235);
			t.print(glyph, sx + sway, y);
		}
	}

	t.char(':');
	t.charColor(85, 225, 255);
	for (let i = 0; i < contacts.length; i++) {
		for (let j = i + 1; j < contacts.length; j++)
			t.line(contacts[i].x, contacts[i].y, contacts[j].x, contacts[j].y);
	}
	for (const node of contacts) {
		t.cellColor(14, 62, 54);
		t.charColor(120, 255, 195);
		t.print(`[${node.index % 10}]`, node.x, node.y, { markup: false });
	}
});

labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const touchCount = t.touches.length;
	const mouseActive = touchCount === 0 && hasMouseContact();
	const count = touchCount > 0 ? touchCount : mouseActive ? 1 : 0;
	const mode = touchCount > 0 ? 'TOUCH' : mouseActive ? 'MOUSE' : 'HARP';
	const rows = [
		['TEXTMODIFIER.TOUCHES', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: BIOLUMINESCENT HARP LAGOON', [140, 210, 255]],
		['Lists all active touch coordinates.', [140, 160, 190]],
		[`ACTIVE: ${String(count % 100).padStart(2, '0')} | MODE: ${mode}`, [140, 255, 200]],
		['TOUCH OR HOLD MOUSE TO PLUCK STRINGS', [255, 200, 80]],
	];
	const width = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(getFontSize());
	labelLayer.fontSize(getFontSize());
});
