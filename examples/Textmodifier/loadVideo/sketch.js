/**
 * @title Textmodifier.loadVideo
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const videoUrl = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
let video = null;
let failed = false;

t.setup(async () => {
	try {
		video = await t.loadVideo(videoUrl);
		video.characters(' .:-=+*#%@');
		video.volume(0).loop(true);
		await video.play();
	} catch {
		failed = true;
	}
});

t.draw(() => {
	t.background(10, 8, 16);
	// Fit a 16:9 panel below the label; one square grid cell holds one video block.
	const { cols, rows } = t.grid;
	const availableHeight = Math.max(8, rows - 18);
	const videoHeight = Math.max(6, Math.min(availableHeight - 4, Math.round(((cols - 12) * 9) / 16)));
	const videoWidth = Math.min(cols - 6, Math.round((videoHeight * 16) / 9));
	const centerY = -Math.floor(rows / 2) + 11 + Math.floor(availableHeight / 2);
	const halfHeight = Math.floor(videoHeight / 2);
	const playing = Boolean(video && video.isPlaying);
	const currentTime = video ? video.currentTime : 0;
	t.push();
	t.translate(0, centerY);
	t.cellColor(24, 20, 38);
	t.rect(videoWidth + 2, videoHeight + 4);
	if (video) t.image(video, videoWidth, videoHeight);
	t.pop();
	const shift = Math.floor(t.secs * 6) % 4;
	const strip = '#---'.repeat(Math.ceil((videoWidth + 4) / 4) + 1).slice(shift, shift + videoWidth + 2);
	t.cellColor(10, 8, 16);
	t.printAlign('center', 'middle');
	t.charColor(135, 115, 190);
	t.print(strip, 0, centerY - halfHeight - 2);
	t.print(strip, 0, centerY + halfHeight + 2);

	const spinner = ['|', '/', '-', '\\'][Math.floor(t.secs * (playing ? 10 : 4)) % 4];
	const arrow = Math.floor(t.secs * 4) % 2 === 0 ? '>>' : '->';
	const status = playing ? 'LIVE STREAM' : failed ? 'OFFLINE' : 'BUFFERING';
	const tag = `(${spinner}) ${arrow} ${status} ${currentTime.toFixed(2)}s ${arrow} (${spinner})`;
	t.charColor(playing ? 120 : 255, playing ? 255 : 200, playing ? 190 : 90);
	t.print(tag, 0, centerY + halfHeight + 4);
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
	const duration = video && Number.isFinite(video.duration) ? video.duration.toFixed(1) : '0.0';
	drawLabel([
		['TEXTMODIFIER.LOADVIDEO', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PLAY A VIDEO SOURCE', [140, 210, 255]],
		['loadVideo(url) returns a playable', [140, 160, 190]],
		['source that t.image() draws as glyphs.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`VOLUME 0 | LOOP ON | ${duration}s`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
