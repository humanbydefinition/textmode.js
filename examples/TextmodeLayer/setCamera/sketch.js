/**
 * @title TextmodeLayer.setCamera
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const scene = t.layers.add({ fontSize });
const labelLayer = t.layers.add({ fontSize });
// Eye [x, y, z] and target [x, y, z]; negative y is up. The top view also sets its own up vector.
const presets = [
	{ name: '1: ORBITAL OVERVIEW', eye: [-36, -26, 46], target: [0, 8, 0] },
	{ name: '2: CLOSE INSPECTION', eye: [24, -4, 28], target: [0, 6, 0] },
	{ name: '3: TOP-DOWN RECON', eye: [0, -52, 4], target: [0, 4, 0], up: [0, 0, -1] },
];
// Build all three cameras once; setCamera() selects the live one.
const cameras = presets.map((preset) => {
	const camera = scene.createCamera();
	camera.setPosition(...preset.eye).lookAt(...preset.target);
	if (preset.up) camera.setUp(...preset.up);
	return camera;
});
let activeIndex = 0;
let lastSwitchFrame = 0;
function switchCamera(nextIndex) {
	activeIndex = nextIndex % cameras.length;
	scene.setCamera(cameras[activeIndex]);
	lastSwitchFrame = t.frameCount;
}
t.setup(() => switchCamera(0));
t.mouseClicked(() => switchCamera(activeIndex + 1));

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
	for (const [index, [text, color]] of rows.entries()) {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + index);
	}
	t.pop();
}

t.draw(() => {
	t.background(4, 12, 8);
	if (t.frameCount - lastSwitchFrame >= 150) switchCamera(activeIndex + 1);
});

scene.draw(() => {
	t.clear();
	t.pointLight([160, 255, 200], { x: 0, y: -25, z: 25 });
	const time = t.frameCount * 0.025;

	t.push();
	t.translate(0, 8, 0);

	// A tilted orbital ring reads differently from each preset.
	t.push();
	t.rotateY(time * 30);
	t.rotateX(25);
	t.char('O');
	t.charColor(60, 220, 160);
	t.torus(14, 1.8);
	t.pop();

	// Glowing core sphere inside the ring.
	t.char('*');
	t.charColor(220, 255, 230);
	t.sphere(3.5);

	// Vertical communication spire through the core.
	t.char('|');
	t.charColor(40, 140, 80);
	t.cylinder(1.2, 14);
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODELAYER.SETCAMERA', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CAMERA SWITCHING', [140, 210, 255]],
		['setCamera() picks the active camera.', [140, 160, 190]],
		[`FEED: ${presets[activeIndex].name}`, [140, 255, 200]],
		[`NEXT IN: ${150 - (t.frameCount - lastSwitchFrame)} FRAMES`, [140, 255, 200]],
		['CLICK TO CYCLE CAMERAS', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextFontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextFontSize);
	for (const layer of t.layers.all) layer.fontSize(nextFontSize);
});
