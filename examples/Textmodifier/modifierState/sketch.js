/**
 * @title Textmodifier.modifierState
 */
const initialSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: initialSize,
});
const labelLayer = t.layers.add({ fontSize: initialSize });

const PEDALS = [
	{ key: 'ctrl', label: 'CTRL', color: [110, 230, 255] },
	{ key: 'shift', label: 'SHIFT', color: [130, 255, 160] },
	{ key: 'alt', label: 'ALT', color: [255, 210, 85] },
	{ key: 'meta', label: 'META', color: [255, 120, 225] },
];

t.draw(() => {
	t.background(10, 12, 20);
	const mods = t.modifierState;
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const bayTop = Math.max(safeTop, Math.round((safeTop + Math.floor((t.grid.rows - 1) / 2) - 11) / 2));
	const bayWidth = t.grid.cols >= 54 ? 11 : 9;
	const step = bayWidth + (t.grid.cols >= 54 ? 2 : 1);
	const firstX = -Math.floor((step * 3) / 2);

	t.printAlign('center', 'middle');
	for (let p = 0; p < PEDALS.length; p++) {
		const pedal = PEDALS[p];
		const held = mods[pedal.key];
		const c = pedal.color;
		const bayX = firstX + p * step;

		t.cellColor(18, 22, 36);
		t.charColor(75, 90, 125);
		t.print(pedal.label, bayX, bayTop, { markup: false });
		t.cellColor(
			held ? Math.round(c[0] * 0.35) : 22,
			held ? Math.round(c[1] * 0.35) : 26,
			held ? Math.round(c[2] * 0.35) : 44
		);
		t.charColor(held ? c[0] : 120, held ? c[1] : 135, held ? c[2] : 175);
		t.print(held ? '[#DOWN#]' : '[=IDLE=]', bayX, bayTop + (held ? 2 : 1), { markup: false });

		for (let row = 0; row < 6; row++) {
			let line = '';
			for (let col = 0; col < bayWidth - 2; col++) {
				const amp = held
					? 3.2 + Math.sin(t.secs * 7 + col * 0.9) * 2.4
					: 1.1 + Math.sin(t.secs * 2.2 + col * 0.7 + p) * 1.1;
				line += row <= Math.round(amp) ? (held ? '#' : '-') : '.';
			}
			t.cellColor(held ? 18 : 12, held ? 24 : 15, held ? 38 : 26);
			t.charColor(held ? c[0] : 65, held ? c[1] : 82, held ? c[2] : 118);
			t.print(line, bayX, bayTop + 9 - row, { markup: false });
		}
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const mods = t.modifierState;
	const activeNames = PEDALS.filter((pedal) => mods[pedal.key]).map((pedal) => pedal.label);
	const summary = activeNames.length > 0 ? activeNames.join(' ') : 'NONE';
	const rows = [
		['TEXTMODIFIER.MODIFIERSTATE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LIVE MODIFIER KEY FLAGS', [140, 210, 255]],
		['Reads Ctrl, Shift, Alt, and Meta.', [140, 160, 190]],
		[`ACTIVE: ${summary} (${activeNames.length}/4)`, [140, 255, 200]],
		['HOLD CTRL / SHIFT / ALT / META', [255, 200, 80]],
	];
	const boxWidth = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (boxWidth - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxWidth, rows.length + 2);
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
