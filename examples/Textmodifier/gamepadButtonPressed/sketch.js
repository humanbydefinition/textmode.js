/**
 * @title Textmodifier.gamepadButtonPressed
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const padGlow = new Array(8).fill(0);
const lastPress = { buttonName: 'NONE', value: 0, count: 0 };

// The edge callback fires once when a button crosses the press threshold.
t.gamepadButtonPressed((data) => {
	const slot = data.buttonIndex % padGlow.length;
	padGlow[slot] = 1;
	lastPress.buttonName = data.standardButtonName || `button ${data.buttonIndex}`;
	lastPress.value = data.button.value;
	lastPress.count += 1;
});

t.draw(() => {
	t.background(8, 12, 22);
	const { cols, rows } = t.grid;
	const topY = -Math.floor(rows / 2) + 15;
	const bottomY = Math.floor((rows - 1) / 2) - 3;
	const bankY = Math.min(bottomY - 3, topY + Math.floor((bottomY - topY) * 0.35));
	const spacing = Math.max(4, Math.min(6, Math.floor((cols - 6) / 8)));
	const chasePos = (t.frameCount * 0.22) % 8;
	t.printAlign('center', 'middle');

	// Eight pads; a press lights one, and a chase sweeps across the bank.
	for (let index = 0; index < padGlow.length; index += 1) {
		padGlow[index] *= 0.9;
		const glow = padGlow[index];
		const chase = Math.round(Math.max(0, 1 - Math.abs(chasePos - index) * 0.6) * 70);
		const cellX = Math.round((index - 3.5) * spacing);
		const cellY = bankY + Math.round(glow * 2);
		t.charColor(glow > 0.2 ? 255 : 120, glow > 0.2 ? 210 : 175, glow > 0.2 ? 120 : 225);
		t.print(`B${index}`, cellX, Math.max(topY, bankY - 2));
		t.push();
		t.translate(cellX, cellY);
		t.char(' ');
		t.cellColor(18 + Math.round(glow * 237), 28 + Math.round(glow * 115) + chase, 52 + chase);
		t.rect(3, 2);
		t.pop();
		t.cellColor(18 + Math.round(glow * 237), 28 + Math.round(glow * 115) + chase, 52 + chase);
		t.charColor(glow > 0.2 ? 255 : 150, glow > 0.2 ? 245 : 225, glow > 0.2 ? 200 : 255);
		t.print(glow > 0.2 ? '[#]' : chase > 32 ? '[~]' : '[.]', cellX, cellY);
		t.cellColor(8, 12, 22);
		t.charColor(45, 110 + chase * 2, 160 + chase);
		t.print(chase > 35 ? '===' : '---', cellX, Math.min(bottomY, bankY + 3));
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
	drawLabel([
		['TEXTMODIFIER.GAMEPADBUTTONPRESSED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PRESS EDGE CALLBACK', [140, 210, 255]],
		['Fires once when a button goes down.', [140, 160, 190]],
		[`PRESSED: ${lastPress.buttonName}`, [140, 255, 200]],
		[`VALUE: ${lastPress.value.toFixed(2)} PRESSES: ${lastPress.count}`, [140, 255, 200]],
		['Press a gamepad button to fire.', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
