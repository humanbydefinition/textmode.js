/**
 * @title Textmodifier.displayHeight
 */
const initialSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialSize });
const labelLayer = t.layers.add({ fontSize: initialSize });
const modes = ['LIVE', '50% SPLIT', '33% COMPACT'];
const ratios = [null, 0.5, 0.33];
let modeIndex = 0;

t.mouseClicked(() => {
	modeIndex = (modeIndex + 1) % modes.length;
});
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') modeIndex = (modeIndex + 1) % modes.length;
});

function paint(x, y, text, fg, bg) {
	t.charColor(fg[0], fg[1], fg[2]);
	t.cellColor(bg[0], bg[1], bg[2]);
	t.print(text, x, y, { markup: false });
}

function fillRect(x, y, w, h, glyph, fg, bg) {
	t.char(glyph);
	t.charColor(fg[0], fg[1], fg[2]);
	t.cellColor(bg[0], bg[1], bg[2]);
	t.push();
	t.translate(x + (w - 1) / 2, y + (h - 1) / 2);
	t.rect(w, h);
	t.pop();
}

function getRatio() {
	return ratios[modeIndex] ?? t.constrain(t.windowHeight / Math.max(1, t.displayHeight), 0.1, 1);
}

t.draw(() => {
	t.background(21, 15, 13);
	const monH = Math.min(26, Math.max(10, t.grid.rows - 15));
	const screenH = Math.max(1, t.displayHeight);
	const screenW = Math.max(1, t.displayWidth);
	const ratio = getRatio();
	const viewH = ratios[modeIndex] === null ? t.windowHeight : Math.round(screenH * ratio);
	const aspect = (screenW / screenH) * (t.grid.cellHeight / Math.max(1, t.grid.cellWidth));
	const monW = t.constrain(Math.round(monH * aspect), 20, t.grid.cols - 16);
	const monLeft = -Math.floor((monW + 12) / 2);
	const monTop = -Math.floor(t.grid.rows / 2) + 12;
	const winShare = ratios[modeIndex] === null ? t.windowWidth / screenW : 0.85;
	const winW = Math.max(6, Math.round((monW - 2) * t.constrain(winShare, 0.2, 1)));
	const winH = Math.max(3, Math.round((monH - 2) * ratio));
	const scanY = monTop + 2 + (Math.floor(t.frameCount * 0.27) % Math.max(1, monH - 3));
	const slate = [21, 15, 13];
	fillRect(monLeft, monTop, monW, monH, '#', [230, 168, 84], [36, 25, 21]);
	fillRect(monLeft + 1, monTop + 1, monW - 2, monH - 2, ':', [52, 42, 38], [14, 12, 16]);
	fillRect(monLeft + 1, monTop + 1, winW, winH, ' ', [75, 145, 155], [18, 44, 52]);
	fillRect(monLeft + 1, scanY, monW - 2, 1, '-', [215, 165, 95], [34, 24, 20]);
	if (scanY <= monTop + winH) fillRect(monLeft + 1, scanY, winW, 1, '=', [180, 255, 225], [26, 74, 84]);
	fillRect(monLeft + monW + 1, monTop, 1, monH, '|', [245, 176, 65], slate);
	fillRect(monLeft + monW + 3, monTop + 1, 1, winH, '|', [140, 255, 200], slate);
	t.printAlign('left', 'top');
	paint(monLeft + 1, monTop + 1, ('o x ' + '-'.repeat(winW)).slice(0, winW), [145, 240, 220], [28, 72, 82]);
	paint(monLeft + monW + 1, scanY, '>', [245, 235, 130], slate);
	paint(monLeft + Math.floor(monW / 2) - 3, monTop + monH, '  ||  \n======', [180, 130, 72], slate);
	paint(monLeft + monW + 1, monTop, `T ${screenH}PX`, [245, 176, 65], slate);
	paint(monLeft + monW + 3, monTop + winH, `v ${Math.round(ratio * 100)}%`, [140, 255, 200], slate);
	paint(monLeft + monW + 1, monTop + monH - 1, `L WIN ${viewH}PX`, [140, 210, 255], slate);
});

labelLayer.draw(() => {
	const rows = [
		['TEXTMODIFIER.DISPLAYHEIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: MONITOR VS WINDOW HEIGHT', [140, 210, 255]],
		['t.displayHeight reads screen.height.', [140, 160, 190]],
		[`SCREEN: ${t.displayHeight}PX  VIEW: ${Math.round(getRatio() * 100)}%`, [140, 255, 200]],
		[`MODE: ${modes[modeIndex]} (CLICK/SPACE)`, [255, 200, 80]],
	];
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const boxW = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (boxW - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxW, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], index) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + index, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
