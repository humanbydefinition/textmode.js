/**
 * @title Textmodifier.gamepads
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

function drawBay(centerX, centerY, width, height, color) {
	const halfHeight = Math.floor(height / 2);
	const bar = '+' + '-'.repeat(width - 2) + '+';
	const side = '|' + ' '.repeat(width - 2) + '|';
	t.charColor(color[0], color[1], color[2]);
	t.print(bar, centerX, centerY - halfHeight);
	t.print(bar, centerX, centerY + halfHeight);
	for (let row = -halfHeight + 1; row < halfHeight; row += 1) t.print(side, centerX, centerY + row);
}

t.draw(() => {
	t.background(6, 12, 24);
	t.cellColor(6, 12, 24);
	t.printAlign('center', 'middle');
	const { cols, rows } = t.grid;
	const pads = t.gamepads;
	const compact = cols < 60;
	const centerY = Math.max(-Math.floor(rows / 2) + 20, 5);
	const shift = compact ? 1 : 2;

	// Four fixed ports: a live pad lights its bay, an empty one keeps scanning.
	for (let port = 0; port < 4; port += 1) {
		const pad = pads.find((candidate) => candidate.index === port);
		const x = compact ? (port % 2 === 0 ? -10 : 10) : -22 + port * 15;
		const y = compact ? centerY + (port < 2 ? -3 : 3) : centerY;
		drawBay(x, y, compact ? 17 : 13, compact ? 5 : 7, pad ? [95, 245, 175] : [55, 110, 155]);

		if (pad) {
			const held = pad.buttons.filter((button) => button.pressed).length;
			const axis = pad.axes.length > 0 ? pad.axes[0] : 0;
			const mark = Math.max(-3, Math.min(3, Math.round(axis * 3)));
			t.charColor(130, 255, 195);
			t.print(compact ? `PORT ${port} LIVE` : `PORT ${port}`, x, y - shift);
			t.print(`B:${held} A:${axis.toFixed(1)}`, x, y);
			t.charColor(255, 215, 110);
			t.print(`[${'.'.repeat(3 + mark)}@${'.'.repeat(3 - mark)}]`, x, y + shift);
		} else {
			const span = compact ? 6 : 4;
			const position = Math.round((0.5 + 0.5 * Math.sin(t.secs * 2.8 - port * 1.1)) * span);
			const pulse = Math.sin(t.secs * 3.5 - port * 1.1) > 0;
			t.charColor(pulse ? 120 : 75, pulse ? 210 : 155, pulse ? 255 : 210);
			t.print(compact ? `PORT ${port} SCAN` : `PORT ${port}`, x, y - shift);
			if (!compact) t.print(pulse ? 'SCANNING' : 'STANDBY', x, y);
			t.charColor(80, 175, 235);
			t.print(`[${'.'.repeat(position)}=o=${'.'.repeat(span - position)}]`, x, y + shift);
		}
	}
});

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

labelLayer.draw(() => {
	const pads = t.gamepads;
	const liveBays = pads.filter((pad) => pad.index < 4).map((pad) => pad.index);
	drawLabel([
		['TEXTMODIFIER.GAMEPADS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ALL CONNECTED PADS', [140, 210, 255]],
		['t.gamepads lists every connected pad.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`CONNECTED PADS: ${pads.length}`, [140, 255, 200]],
		[`LIVE BAYS 0-3: ${liveBays.length ? liveBays.join(', ') : 'NONE'}`, [140, 255, 200]],
		['Plug in pads to fill the four bays.', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
