/**
 * @title Textmodifier.windowWidth
 */
const initialSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialSize });
const labelLayer = t.layers.add({ fontSize: initialSize });
const widths = [null, 480, 700, 1024];
let modeIndex = 0;

t.mouseClicked(() => {
	modeIndex = (modeIndex + 1) % widths.length;
});
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') modeIndex = (modeIndex + 1) % widths.length;
});

function paint(x, y, text, fg, bg) {
	t.charColor(fg[0], fg[1], fg[2]);
	t.cellColor(bg[0], bg[1], bg[2]);
	t.print(text, x, y, { markup: false });
}

function getLayoutState() {
	const width = widths[modeIndex] === null ? t.windowWidth : widths[modeIndex];
	const fontTag = width < 700 ? '8PX' : '16PX';
	if (width < 700) return { width, colCount: 1, tag: '1-COL MOBILE', fontTag, accent: [255, 145, 95] };
	if (width < 960) return { width, colCount: 2, tag: '2-COL TABLET', fontTag, accent: [110, 200, 255] };
	return { width, colCount: 3, tag: '3-COL DESKTOP', fontTag, accent: [120, 240, 180] };
}

t.draw(() => {
	t.background(10, 14, 24);
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const trackLeft = -Math.floor(t.grid.cols / 2) + 2;
	const trackW = Math.max(24, t.grid.cols - 4);
	const { width, colCount, tag, fontTag, accent } = getLayoutState();
	const thresholdOff = Math.round((700 / 1280) * (trackW - 1));
	const needleOff = Math.round(t.constrain(width / 1280, 0, 1) * (trackW - 1));
	const navy = [10, 14, 24];
	const trackBg = [18, 26, 44];

	t.printAlign('left', 'top');
	paint(trackLeft + needleOff, safeTop, 'V', accent, navy);
	paint(trackLeft, safeTop + 1, '-'.repeat(trackW), [55, 75, 105], trackBg);
	paint(trackLeft, safeTop + 1, '='.repeat(needleOff + 1), accent, trackBg);
	paint(trackLeft + thresholdOff, safeTop + 1, '|', [255, 205, 90], [60, 45, 15]);
	paint(trackLeft, safeTop + 2, '0PX', [140, 160, 190], navy);
	const bpX = Math.min(trackLeft + trackW - 16, Math.max(trackLeft + 4, trackLeft + thresholdOff - 7));
	paint(bpX, safeTop + 2, '700PX BREAKPOINT', [255, 200, 80], navy);

	const headline = `   ${tag} (${fontTag}) * WINDOW WIDTH ${width}PX * 700PX BREAKPOINT   `;
	const shift = Math.floor(t.frameCount / 6) % headline.length;
	paint(trackLeft, safeTop + 4, (headline + headline).slice(shift, shift + trackW), [255, 210, 100], [18, 30, 54]);

	const cardW = Math.floor((trackW - (colCount - 1)) / colCount);
	const ruleBar = (' ' + '='.repeat(Math.max(2, cardW - 2)) + ' ').slice(0, cardW);
	const textBar = (' ' + '-'.repeat(Math.max(2, cardW - 2)) + ' ').slice(0, cardW);
	for (let col = 0; col < colCount; col++) {
		const cardX = trackLeft + col * (cardW + 1);
		paint(cardX, safeTop + 6, ` COL 0${col + 1} (${fontTag})`.padEnd(cardW, ' ').slice(0, cardW), navy, accent);
		for (let y = safeTop + 7; y <= safeTop + t.grid.rows - 14; y++) {
			paint(cardX, y, (y - safeTop) % 3 === 1 ? ruleBar : textBar, [75, 115, 165], [16, 24, 42]);
		}
	}
});

labelLayer.draw(() => {
	const { width, tag } = getLayoutState();
	const modeName = widths[modeIndex] === null ? 'LIVE' : `${widths[modeIndex]}PX`;
	const rows = [
		['TEXTMODIFIER.WINDOWWIDTH', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RESPONSIVE VIEWPORT WIDTH', [140, 210, 255]],
		['windowWidth reads window.innerWidth.', [140, 160, 190]],
		[`WIDTH: ${width}PX  ${tag}`, [140, 255, 200]],
		[`MODE: ${modeName} (CLICK/SPACE)`, [255, 200, 80]],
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
