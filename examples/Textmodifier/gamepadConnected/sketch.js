/**
 * @title Textmodifier.gamepadConnected
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

let portIndex = 'NONE';
let deviceName = 'NONE';
let connectEvents = 0;
let lockFrames = 0;

t.gamepadConnected((data) => {
	portIndex = String(data.gamepad.index);
	// Keep the reported id short enough for one label row.
	deviceName = (data.gamepad.id || 'UNKNOWN DEVICE').slice(0, 24);
	connectEvents += 1;
	lockFrames = 48;
});
t.draw(() => {
	t.background(5, 10, 18);
	t.cellColor(5, 10, 18);
	const { cols, rows } = t.grid;
	const yMin = -Math.floor(rows / 2) + 15;
	const yMax = Math.floor(rows / 2) - 4;
	const centerY = Math.floor((yMin + yMax) / 2);
	const maxReach = Math.floor(cols / 2) - 2;
	t.printAlign('center', 'middle');
	t.charColor(120, 235, 200);
	t.print('[ RX PORT ]', 0, centerY - 1);
	// Four bracket pairs sweep outward, then close after a connection.
	for (let ring = 0; ring < 4; ring += 1) {
		const phase = ((t.frameCount * 0.16 + ring * 3) % 12) / 12;
		const reach = Math.min(maxReach, 8 + Math.floor(phase * Math.min(14, maxReach - 8)));
		const fade = Math.round(255 * (1 - phase * 0.7));
		t.charColor(lockFrames > 0 ? 90 : 60, fade, lockFrames > 0 ? 170 : 255);
		t.print(lockFrames > 0 ? '[[' : '(', -reach, centerY - 1);
		t.print(lockFrames > 0 ? ']]' : ')', reach, centerY - 1);
	}
	if (lockFrames > 0) {
		lockFrames -= 1;
		t.charColor(90, 255, 170);
		t.print('~ ~ LOCKED ~ ~', 0, Math.max(yMin, centerY - 3));
	} else {
		// A ping sweeps across the idle receiver.
		const ping = Math.floor(t.frameCount / 5) % 9;
		t.charColor(55, 150, 210);
		t.print(`${'.'.repeat(ping)}o${'.'.repeat(8 - ping)}`, 0, Math.max(yMin, centerY - 3));
	}
	if (portIndex !== 'NONE') {
		t.charColor(110, 255, 175);
		t.print(`+PORT ${portIndex}`, 0, Math.min(yMax, centerY + 1));
		t.charColor(170, 240, 210);
		t.print(deviceName, 0, Math.min(yMax, centerY + 3));
	} else {
		const beacons = ['(( * ))', '( ( + ) )', '((  o  ))', '(  *  )'];
		t.charColor(90, 210, 255);
		t.print(beacons[Math.floor(t.frameCount / 6) % 4], 0, Math.min(yMax, centerY + 1));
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
	const eventText = portIndex === 'NONE' ? 'SCANNING' : `LOCKED PORT ${portIndex}`;
	drawLabel([
		['TEXTMODIFIER.GAMEPADCONNECTED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CONNECT CALLBACK', [140, 210, 255]],
		['Runs once when a gamepad connects.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`EVENT: ${eventText}`, [140, 255, 200]],
		[`CONNECTED PADS: ${t.gamepads.length} EVENTS: ${connectEvents}`, [140, 255, 200]],
		['Connect a gamepad to lock port.', [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
