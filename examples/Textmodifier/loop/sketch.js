/**
 * @title Textmodifier.loop
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

function toggleClockLoop() {
	if (t.isLooping()) {
		t.noLoop();
		t.redraw();
	} else {
		t.loop();
	}
}
t.mouseClicked(toggleClockLoop);
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') toggleClockLoop();
});

t.draw(() => {
	t.background(22, 15, 12);
	const running = t.isLooping();
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const bottom = Math.floor((t.grid.rows - 1) / 2);
	const pivotY = safeTop + 3;
	const rodLen = Math.max(5, Math.min(11, bottom - pivotY - 3));
	const aspect = t.grid.cellHeight / t.grid.cellWidth;
	const angle = Math.sin(t.frameCount * 0.08) * 0.58;
	const tick = '|/-\\'[Math.floor(t.frameCount / 4) % 4];

	t.printAlign('center', 'middle');
	t.cellColor(38, 26, 20);
	t.charColor(235, 190, 95);
	t.print('.---[ ESCAPEMENT ]---.', 0, safeTop, { markup: false });
	t.print(`( ${tick} )`, 0, safeTop + 1);
	t.charColor(175, 130, 65);
	t.print('/\\', 0, pivotY - 1);

	t.cellColor(22, 15, 12);
	t.charColor(95, 72, 52);
	for (let step = -5; step <= 5; step++) {
		const a = step * 0.115;
		t.print('.', Math.round(Math.sin(a) * rodLen * aspect), pivotY + Math.round(Math.cos(a) * rodLen));
	}
	t.charColor(215, 175, 85);
	for (let i = 0; i <= rodLen; i++) {
		t.print('|', Math.round(Math.sin(angle) * i * aspect), pivotY + Math.round(Math.cos(angle) * i));
	}
	const bobX = Math.round(Math.sin(angle) * rodLen * aspect);
	const bobY = pivotY + Math.round(Math.cos(angle) * rodLen);
	t.cellColor(running ? 92 : 54, running ? 64 : 42, running ? 20 : 24);
	t.charColor(running ? 255 : 195, running ? 225 : 165, running ? 115 : 105);
	t.print('(@)', bobX, bobY);
	t.cellColor(34, 24, 18);
	t.charColor(running ? 250 : 185, running ? 210 : 150, 105);
	t.print(running ? 'PENDULUM: RUNNING (t.loop)' : 'PENDULUM: ARRESTED (t.noLoop)', 0, Math.min(bottom, bobY + 2));
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.LOOP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RESUME / PAUSE RENDER LOOP', [140, 210, 255]],
		['Toggles t.loop() and t.noLoop().', [140, 160, 190]],
		[`ISLOOPING: ${t.isLooping()} | FRAME: ${t.frameCount % 10000}`, [140, 255, 200]],
		['CLICK OR SPACE: PAUSE / RESUME', [255, 200, 80]],
	];
	const boxWidth = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 2 + (boxWidth - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxWidth, rows.length + 2);
	t.resetMatrix();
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
	if (!t.isLooping()) t.redraw();
});
