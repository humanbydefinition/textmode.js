/**
 * @title TextmodeVideo.dispose
 */
const VIDEO_URL = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
	t.pop();
}

let video = null;
async function loadSource() {
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (!video) return;
	video.characters(' .:-=+*#%@').loop(true);
	await video.play().catch(() => {});
}
t.setup(loadSource);
t.mouseClicked(async () => {
	if (video) {
		video.dispose();
		video = null;
		return;
	}
	await loadSource();
});

t.draw(() => {
	t.background(14, 9, 6);
	const stageWidth = Math.min(t.grid.rows > 45 ? 46 : 34, t.grid.cols - 4);
	const stageHeight = Math.floor((stageWidth * 9) / 16);
	const centerY = t.grid.rows > 45 ? 2 : 5;
	const halfWidth = Math.floor(stageWidth / 2);
	const halfHeight = Math.floor(stageHeight / 2);

	t.printAlign('center', 'middle');
	t.push();
	t.translate(0, centerY);
	t.cellColor(40, 26, 12);
	t.rect(stageWidth + 2, stageHeight + 2);
	if (video) {
		t.image(video, stageWidth, stageHeight);
	} else {
		// The empty stage keeps its frame and shows a hatch where the texture was.
		t.printAlign('left', 'top');
		t.cellColor(0, 0, 0);
		t.charColor(120, 52, 38);
		const hatchRow = 'x '.repeat(halfWidth);
		for (let row = 0; row < stageHeight; row += 2) t.print(hatchRow, -halfWidth, -halfHeight + row);
		t.printAlign('center', 'middle');
		t.cellColor(40, 26, 12);
		t.rect(18, 3);
		t.charColor(255, 190, 120);
		t.print('RELEASED', 0, 0);
	}

	t.printAlign('left', 'top');
	t.charColor(video ? 120 : 255, video ? 220 : 110, video ? 150 : 70);
	t.print(`EVIDENCE 01 | TEX ${video ? 'HELD' : 'RELEASED'}`, -halfWidth, halfHeight + 1);
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODEVIDEO.DISPOSE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RELEASE THE SOURCE', [140, 210, 255]],
		['dispose() frees texture and element.', [140, 160, 190]],
		['Click loads the video again.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`STATE: ${video ? 'SOURCE HELD' : 'NO SOURCE HELD'}`, [140, 255, 200]],
		['CLICK: DISPOSE | CLICK: REBUILD', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
