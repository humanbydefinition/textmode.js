/**
 * @title Textmodifier.gamepadDisconnected
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

let lastLostPort = 'NONE';
let dropEvents = 0;
let alertFrames = 0;

// The disconnection callback runs once for each gamepad that disappears.
t.gamepadDisconnected((data) => {
	lastLostPort = String(data.gamepad.index);
	dropEvents += 1;
	alertFrames = 60;
});

t.draw(() => {
	t.background(8, 8, 16);
	t.cellColor(8, 8, 16);
	const { cols, rows } = t.grid;
	const yMin = -Math.floor(rows / 2) + 15;
	const yMax = Math.floor(rows / 2) - 4;
	const centerY = Math.floor((yMin + yMax) / 2);
	const halfSpan = Math.min(13, Math.floor(cols / 2) - 6);
	const spanLength = halfSpan * 2 - 1;
	const isAlert = alertFrames > 0;
	if (isAlert) alertFrames -= 1;
	t.printAlign('center', 'middle');

	t.charColor(110, 210, 255);
	t.print('[TX]', -halfSpan - 2, centerY);
	t.charColor(isAlert ? 255 : 110, isAlert ? 95 : 255, isAlert ? 75 : 185);
	t.print('[RX]', halfSpan + 2, centerY);

	// The bridge carries packets until a disconnect breaks the link.
	t.charColor(isAlert ? 120 : 55, isAlert ? 75 : 105, isAlert ? 50 : 150);
	t.print('='.repeat(spanLength), 0, centerY);

	if (isAlert) {
		const flash = Math.floor(t.frameCount / 4) % 2 === 0;
		t.charColor(255, flash ? 195 : 95, flash ? 60 : 70);
		t.print('- / ! \\ -', 0, centerY);
		const radius = Math.min(halfSpan, 4 + Math.floor(((60 - alertFrames) % 24) * 0.45));
		t.charColor(255, 165, 65);
		t.print('(', -radius, Math.max(yMin, centerY - 1));
		t.print(')', radius, Math.max(yMin, centerY - 1));
		t.print(`LOST PORT ${lastLostPort}`, 0, Math.min(yMax, centerY + 3));
	} else {
		for (let index = 0; index < 4; index += 1) {
			const position = -halfSpan + 1 + ((t.frameCount + index * 6) % spanLength);
			const isEven = index % 2 === 0;
			t.charColor(isEven ? 140 : 90, isEven ? 255 : 220, isEven ? 200 : 255);
			t.print(isEven ? '*' : '>', position, centerY);
			t.charColor(75, 175, 225);
			const ripple = isEven ? Math.max(yMin, centerY - 1) : Math.min(yMax, centerY + 1);
			t.print(isEven ? '~' : '.', position, ripple);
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
	const eventText = dropEvents === 0 ? 'NONE' : 'DISCONNECTED';
	drawLabel([
		['TEXTMODIFIER.GAMEPADDISCONNECTED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DISCONNECT CALLBACK', [140, 210, 255]],
		['Runs once when a gamepad disconnects.', [140, 160, 190]],
		[`LAST EVENT: ${eventText}`, [140, 255, 200]],
		[`LOST PORT: ${lastLostPort} DROPS: ${dropEvents}`, [140, 255, 200]],
		[`CONNECTED PADS: ${t.gamepads.length}`, [140, 255, 200]],
		['Unplug a gamepad to break the link.', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
