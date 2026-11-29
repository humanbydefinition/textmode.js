/**
 * @title Textmodifier.windowHeight
 */
const initialSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialSize });
const labelLayer = t.layers.add({ fontSize: initialSize });
const datums = ['MEAN SEA', 'HIGH TIDE', 'LOW TIDE'];
const shifts = [0, 0.2, -0.2];
let datumIndex = 0;
let tidePct = 50;

t.mouseClicked(() => {
	datumIndex = (datumIndex + 1) % datums.length;
});
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') datumIndex = (datumIndex + 1) % datums.length;
});

function paint(x, y, text, fg, bg) {
	t.charColor(fg[0], fg[1], fg[2]);
	t.cellColor(bg[0], bg[1], bg[2]);
	t.print(text, x, y, { markup: false });
}

t.draw(() => {
	t.background(8, 16, 30);
	const left = -Math.floor(t.grid.cols / 2);
	const right = left + t.grid.cols - 1;
	const staffTop = -Math.floor(t.grid.rows / 2) + 12;
	const bottom = staffTop + t.grid.rows - 13;
	const staffBot = bottom - 1;
	const span = Math.max(6, staffBot - staffTop);
	const share = t.constrain(t.windowHeight / Math.max(1, t.displayHeight) + shifts[datumIndex], 0.12, 0.92);
	tidePct = Math.round(share * 100);
	const waterRow = Math.round(staffBot - share * (span - 2));
	const poleX = -3;
	const buoyX = Math.min(right - 4, poleX + 12);
	const wave = (x) => Math.sin(x * 0.22 + t.frameCount * 0.05) + Math.cos(x * 0.1 - t.frameCount * 0.03) * 0.6;
	const sky = [8, 16, 30];
	const seaBg = [10, 40, 74];

	t.printAlign('left', 'top');
	for (let x = left; x <= right; x++) {
		const crestY = Math.round(waterRow + wave(x));
		paint(x, crestY, '~', [205, 248, 255], [26, 98, 140]);
		for (let y = crestY + 1; y <= bottom; y++) paint(x, y, (x + y) % 3 === 0 ? '=' : '-', [70, 170, 215], seaBg);
	}
	const poleSurface = Math.round(waterRow + wave(poleX));
	paint(poleX, staffTop - 1, Math.floor(t.frameCount / 20) % 2 === 0 ? '*' : '+', [255, 225, 115], sky);
	for (let y = staffTop; y <= staffBot; y++) {
		const sub = y >= poleSurface;
		const isTick = (staffBot - y) % 3 === 0;
		const fg = sub ? [130, 185, 200] : [245, 238, 220];
		paint(poleX - 1, y, isTick ? '-+-' : ' | ', fg, sub ? [18, 48, 72] : [46, 42, 36]);
		if (isTick) {
			const tick = `${Math.round(((staffBot - y) / span) * t.displayHeight)}PX`.padStart(6, ' ');
			paint(poleX - 8, y, tick, fg, sub ? seaBg : sky);
		}
	}
	paint(poleX + 3, waterRow, `<- ${t.windowHeight}PX`, [140, 255, 200], [12, 24, 42]);

	const buoyY = Math.round(waterRow + wave(buoyX));
	paint(buoyX - 1, buoyY - 2, ' * ', [255, 225, 115], sky);
	paint(buoyX - 1, buoyY - 1, '/#\\', [255, 118, 94], [115, 34, 34]);
	paint(buoyX - 1, buoyY, '===', [245, 238, 220], [26, 98, 140]);
});

labelLayer.draw(() => {
	const rows = [
		['TEXTMODIFIER.WINDOWHEIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: VIEWPORT HEIGHT TIDE STAFF', [140, 210, 255]],
		['windowHeight reads innerHeight px.', [140, 160, 190]],
		[`HEIGHT: ${t.windowHeight}PX  LEVEL: ${tidePct}%`, [140, 255, 200]],
		[`DATUM: ${datums[datumIndex]} (CLICK/SPACE)`, [255, 200, 80]],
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
