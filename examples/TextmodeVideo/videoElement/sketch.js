/**
 * @title TextmodeVideo.videoElement
 */
const VIDEO_URL = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const VIDEO_ASPECT = 16 / 9; // The flower clip is 960 x 540 pixels.
const CARD_WIDTH = 18;
const initialFontSize = window.innerWidth < 700 ? 8 : 16;

const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialFontSize });
const labelLayer = t.layers.add({ fontSize: initialFontSize });
let video = null;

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

t.setup(async () => {
	video = await t.loadVideo(VIDEO_URL).catch(() => null);
	if (video) await video.characters(' .:-=+*#%@').play();
});

t.draw(() => {
	t.background(6, 8, 20);
	const element = video?.videoElement;
	if (!element) return;
	// Fit a 16:9 frame under the label panel; the card takes the left columns.
	const { cols, rows } = t.grid;
	const frameWidth = Math.max(8, Math.min(cols - CARD_WIDTH - 8, Math.round((rows - 13) * VIDEO_ASPECT)));
	const frameHeight = Math.round(frameWidth / VIDEO_ASPECT);
	const cardLeft = -Math.floor((CARD_WIDTH + 3 + frameWidth) / 2);
	const frameTop = -Math.floor(rows / 2) + 11 + Math.max(0, Math.floor((rows - 13 - frameHeight) / 2));
	const frameCenterX = cardLeft + CARD_WIDTH + 3 + frameWidth / 2;

	// The selection box marks the video, as a DOM inspector would draw it.
	t.printAlign('center', 'middle');
	t.charColor(90, 160, 255);
	t.print(`+${'-'.repeat(frameWidth)}+`, frameCenterX, frameTop - 1);
	t.print(`+${'-'.repeat(frameWidth)}+`, frameCenterX, frameTop + frameHeight);
	t.push();
	t.translate(frameCenterX, frameTop + frameHeight / 2);
	t.image(video, frameWidth, frameHeight);
	t.pop();

	// The card lists attributes read straight off the native element.
	const fileName = (element.currentSrc.split('/').pop() || 'unknown').slice(0, 12);
	const attributes = [`src ${fileName}`, `readyState ${element.readyState}`, `muted ${element.muted}`];
	const cardHeight = attributes.length + 3;
	t.push();
	t.translate(cardLeft + CARD_WIDTH / 2, frameTop + cardHeight / 2);
	t.cellColor(10, 16, 30);
	t.rect(CARD_WIDTH, cardHeight);
	t.pop();
	t.printAlign('left', 'top');
	t.charColor(130, 230, 190);
	t.print('<VIDEO> ELEMENT', cardLeft + 2, frameTop + 1);
	t.charColor(150, 170, 200);
	attributes.forEach((text, rowIndex) => t.print(text, cardLeft + 2, frameTop + 2 + rowIndex));
});

labelLayer.draw(() => {
	const element = video?.videoElement;
	drawLabel([
		['TEXTMODEVIDEO.VIDEOELEMENT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: NATIVE HTML ELEMENT', [140, 210, 255]],
		['Getter exposes the real <video>.', [140, 160, 190]],
		[`TAG <${element?.tagName.toLowerCase() ?? 'none'}> READY ${element?.readyState ?? 0}`, [140, 255, 200]],
		[`NATIVE ${element?.videoWidth ?? 0} x ${element?.videoHeight ?? 0} PX`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
