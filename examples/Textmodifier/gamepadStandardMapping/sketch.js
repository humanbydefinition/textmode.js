/**
 * @title Textmodifier.gamepadStandardMapping
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

function drawButton(label, x, y, isPressed, rotation = 0) {
	t.push();
	t.charRotation(rotation);
	t.charColor(...(isPressed ? [255, 215, 100] : [70, 135, 180]));
	t.print(label, x, y);
	t.pop();
}
// A 5x5 scope: the marker moves at most one cell from the centre.
function drawStick(centerX, centerY, label, stick, isActive) {
	t.charColor(...(isActive ? [130, 245, 205] : [75, 155, 210]));
	t.print(label, centerX, centerY - 4);
	for (const offset of [-2, 2]) t.print('+---+', centerX, centerY + offset);
	for (let row = -1; row <= 1; row += 1) t.print(row === 0 ? '| + |' : '|   |', centerX, centerY + row);
	t.charColor(...(isActive ? [255, 215, 100] : [110, 220, 255]));
	t.print('@', centerX + Math.round(stick.x), centerY + Math.round(stick.y));
}

t.draw(() => {
	t.background(6, 12, 24);
	t.printAlign('center', 'middle');
	// pad.standard exposes named control snapshots for standard-mapped pads.
	const pad = t.gamepads[0];
	const standard = pad ? pad.standard : undefined;
	const centerY = Math.max(-Math.floor(t.grid.rows / 2) + 20, 5);
	const phase = Math.floor(t.secs * 1.8) % 5;
	// A real pad reports presses; without one the demo lights each group in turn.
	function pressed(control, demoPhase) {
		return control ? control.pressed : phase === demoPhase;
	}
	drawButton('[L2]', -16, centerY - 5, pressed(standard && standard.shoulders.l2, 0));
	drawButton('[L1]', -10, centerY - 5, pressed(standard && standard.shoulders.l1, 0));
	drawButton('[SE]', -3, centerY - 5, pressed(standard && standard.center.select, 0));
	drawButton('[ST]', 3, centerY - 5, pressed(standard && standard.center.start, 0));
	drawButton('[R1]', 10, centerY - 5, pressed(standard && standard.shoulders.r1, 0));
	drawButton('[R2]', 16, centerY - 5, pressed(standard && standard.shoulders.r2, 0));
	t.charColor(95, 175, 225);
	t.print('DPAD', -15, centerY - 3);
	t.print('FACE', 15, centerY - 3);
	drawButton('^', -15, centerY - 1, pressed(standard && standard.dpad.up, 1));
	drawButton('<', -18, centerY, pressed(standard && standard.dpad.left, 1));
	drawButton('+', -15, centerY, false);
	drawButton('>', -12, centerY, pressed(standard && standard.dpad.right, 1));
	drawButton('^', -15, centerY + 1, pressed(standard && standard.dpad.down, 1), 180);
	const leftStick = standard ? standard.leftStick : { x: Math.cos(t.secs * 1.9), y: Math.sin(t.secs * 1.9) };
	const idleRight = { x: Math.cos(t.secs * 1.5 + 2), y: Math.sin(t.secs * 1.5 + 2) };
	const rightStick = standard ? standard.rightStick : idleRight;
	const leftLit = standard ? standard.leftStick.magnitude > 0.15 : phase === 2;
	const rightLit = standard ? standard.rightStick.magnitude > 0.15 : phase === 3;
	drawStick(-6, centerY + 1, 'LS', leftStick, leftLit);
	drawStick(6, centerY + 1, 'RS', rightStick, rightLit);
	drawButton('[N]', 15, centerY - 1, pressed(standard && standard.faceButtons.north, 4));
	drawButton('[W]', 12, centerY, pressed(standard && standard.faceButtons.west, 4));
	drawButton('[E]', 18, centerY, pressed(standard && standard.faceButtons.east, 4));
	drawButton('[S]', 15, centerY + 1, pressed(standard && standard.faceButtons.south, 4));
});

labelLayer.draw(() => {
	t.clear();
	t.printAlign('left', 'top');
	const pad = t.gamepads[0];
	const standard = pad ? pad.standard : undefined;
	const mapping = standard ? 'STANDARD' : pad ? 'RAW ONLY' : 'NO PAD';
	const stickText = standard ? `${standard.leftStick.x.toFixed(2)},${standard.leftStick.y.toFixed(2)}` : 'N/A';
	// Blink the prompt at 1 Hz so the idle sketch never looks frozen.
	const promptColor = Math.floor(t.secs) % 2 === 0 ? [255, 200, 80] : [120, 95, 40];
	const rows = [
		['TEXTMODIFIER.GAMEPADSTANDARDMAPPING', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: STANDARD MAPPING', [140, 210, 255]],
		['pad.standard names each control.', [140, 160, 190]],
		[`MAPPING: ${mapping}  LS ${stickText}`, [140, 255, 200]],
		['Connect a pad, then press controls.', promptColor],
	];
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
