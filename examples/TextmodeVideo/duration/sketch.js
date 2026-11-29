/**
 * @title TextmodeVideo.duration
 */
const VIDEO_URL = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const initialFontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialFontSize });
const labelLayer = t.layers.add({ fontSize: initialFontSize });

function drawLabel(rows) {
	const { cols, rows: totalRows } = labelLayer.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(totalRows / 2);
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	t.printAlign('left', 'top');
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
	t.pop();
}

let video = null;

t.setup(async () => {
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (!video) return;
	video.characters(' .:-=+*#%@').volume(0).loop(true);
	await video.play();
});
t.mouseClicked(() => {
	if (!video || !(video.duration > 0)) return;
	video.time((video.currentTime + 1.2) % video.duration);
});
t.draw(() => {
	t.background(12, 8, 22);
	t.printAlign('center', 'middle');
	const { cols, rows } = t.grid;
	const duration = video && video.duration > 0 ? video.duration : 0;
	const elapsed = video ? video.currentTime : 0;
	const videoWidth = Math.max(16, Math.min(Math.round(cols * 0.6), cols - 10));
	const videoHeight = Math.max(6, Math.min(rows - 21, Math.round((videoWidth * 9) / 32)));
	const videoTop = -Math.floor(rows / 2) + 12 + Math.max(0, Math.floor((rows - 18 - videoHeight) / 2));
	const videoY = videoTop + Math.floor(videoHeight / 2);
	t.push();
	t.translate(0, videoY);
	if (video) t.image(video, videoWidth, videoHeight);
	t.pop();

	// One fixed span, split into elapsed and remaining bars under the clip.
	const barWidth = Math.min(Math.round(videoWidth * 0.7), cols - 18);
	const filledCells = duration > 0 ? Math.round(Math.min(1, elapsed / duration) * barWidth) : 0;
	const barY = videoY + Math.ceil(videoHeight / 2) + 3;
	const bars = [
		[`TOTAL   [${'#'.repeat(barWidth)}]`, [120, 240, 180]],
		[`ELAPSED [${'='.repeat(filledCells)}${'.'.repeat(barWidth - filledCells)}]`, [140, 255, 200]],
		[`LEFT    [${'-'.repeat(barWidth - filledCells)}${'.'.repeat(filledCells)}]`, [255, 200, 80]],
	];
	bars.forEach(([bar, color], index) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(bar, 0, barY + index);
	});
});
labelLayer.draw(() => {
	t.clear();
	const duration = video && video.duration > 0 ? video.duration : 0;
	const elapsed = video ? video.currentTime : 0;
	const totalText = duration > 0 ? `${duration.toFixed(2)}s` : '--';
	const leftText = duration > 0 ? `${Math.max(0, duration - elapsed).toFixed(2)}s` : '--';
	drawLabel([
		['TEXTMODEVIDEO.DURATION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: FIXED MEDIA SPAN', [140, 210, 255]],
		['duration holds total length in secs.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TOTAL ${totalText}  LEFT ${leftText}`, [140, 255, 200]],
		['CLICK: JUMP +1.2s ALONG FIXED SPAN', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
