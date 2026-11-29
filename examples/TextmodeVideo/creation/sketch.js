/**
 * @title TextmodeVideo.creation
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

// loadVideo() creates a video element and uploads its frames as a texture.
let video = null;
const stages = ['URL', 'ELEMENT', 'TEXTURE', 't.image()'];

t.setup(async () => {
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (!video) return;
	video.characters(' .:-=+*#%@').volume(0).loop(true);
	await video.play();
});

t.draw(() => {
	t.background(4, 9, 14);
	const tall = t.grid.rows > 45;
	const stageWidth = Math.min(tall ? 46 : 34, t.grid.cols - 4);
	const stageHeight = Math.floor((stageWidth * 9) / 16);
	const centerY = tall ? 2 : 5;
	const activeStage = Math.floor(t.frameCount / 50) % stages.length;

	t.printAlign('center', 'middle');
	t.push();
	t.translate(0, centerY);
	t.cellColor(8, 30, 32);
	t.rect(stageWidth + 2, stageHeight + 2);
	if (video) {
		t.image(video, stageWidth, stageHeight);
	} else {
		t.charColor(96, 214, 200);
		t.print('ACQUIRING SOURCE', 0, 0);
	}
	t.pop();

	if (tall) {
		t.charColor(120, 230, 190);
		t.print('SIGNAL ACQUISITION', 0, -Math.floor(t.grid.rows / 2) + 14);
		stages.forEach((name, index) => {
			const isActive = index === activeStage;
			const rowY = 18 + index * 4;
			t.cellColor(isActive ? 12 : 7, isActive ? 34 : 22, isActive ? 34 : 24);
			t.charColor(isActive ? 255 : 90, isActive ? 240 : 200, isActive ? 160 : 180);
			t.print(` ${name} `.padEnd(40), 0, rowY);
		});
	} else {
		t.printAlign('left', 'top');
		t.charColor(90, 180, 170);
		t.print(stages.join(' > '), -Math.floor(stageWidth / 2), centerY + Math.floor(stageHeight / 2) + 1);
	}
});

labelLayer.draw(() => {
	const liveText = video
		? `LIVE ${video.videoElement.videoWidth}x${video.videoElement.videoHeight}`
		: 'AWAITING SOURCE';
	drawLabel([
		['TEXTMODEVIDEO.CREATION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: URL TO DRAWABLE SOURCE', [140, 210, 255]],
		['loadVideo() builds the element.', [140, 160, 190]],
		['It uploads the frames as a texture.', [140, 160, 190]],
		['t.image() draws it after play().', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[liveText, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
