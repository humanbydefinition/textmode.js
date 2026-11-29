/**
 * @title Textmodifier.resetShader
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const waveShaderSource = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time, u_splitRatio;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
	float split = v_uv.x * u_splitRatio;
	float crest = sin(split * 16.0 - u_time * 4.0) * 0.28 + 0.5;
	float beam = smoothstep(0.06, 0.0, abs(v_uv.y - crest));
	float scan = sin(v_uv.y * 64.0 + u_time * 12.0) * 0.15;
	float value = clamp(beam + scan, 0.0, 1.0);
	float glyph = value > 0.6 ? 42.0 / 255.0 : value > 0.4 ? 61.0 / 255.0 : 45.0 / 255.0;
	o_character = vec4(step(0.2, value) * glyph, 0.0, 0.0, 1.0);
	o_primaryColor = vec4(0.90, 0.53, 0.33, 1.0);
	o_secondaryColor = vec4(0.047, 0.039, 0.039, 1.0);
}`;
const defaultRamp = ' _.-~^'; // Glyph ramp for the default pipeline.
let customShader = null;
t.setup(async () => {
	customShader = await t.createMaterialShader(waveShaderSource);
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
// Curtain column follows the pointer, or sweeps on its own.
function curtainX() {
	const halfWidth = Math.floor(t.grid.cols / 2);
	if (!Number.isFinite(t.mouse.x)) return Math.floor(Math.sin(t.secs * 1.5) * halfWidth * 0.55);
	return Math.max(-halfWidth + 4, Math.min(halfWidth - 4, Math.floor(t.mouse.x)));
}
t.draw(() => {
	t.background(12, 10, 10);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const splitX = curtainX();
	const shaderWidth = splitX + halfWidth;
	if (customShader && shaderWidth > 0) {
		t.shader(customShader);
		t.setUniform('u_time', t.secs);
		t.setUniform('u_splitRatio', shaderWidth / t.grid.cols);
		t.push();
		t.translate(-halfWidth + shaderWidth / 2, 0);
		t.rect(shaderWidth, t.grid.rows);
		t.pop();
	}
	t.resetShader();
	t.charColor(255, 235, 210);
	for (let y = -halfHeight; y <= halfHeight; y++) {
		t.print(y % 3 === 0 ? '+' : '|', splitX, y);
	}
	t.charColor(75, 195, 165);
	for (let x = splitX + 1; x < halfWidth; x++) {
		if (x % 6 === 0) t.print(':', x, 0);
		const wave = Math.sin(((x + halfWidth) / t.grid.cols) * 16 - t.secs * 4) * 0.28;
		const rampIndex = Math.round(((wave + 0.28) / 0.56) * 4) + 1;
		t.print(defaultRamp[rampIndex], x, -Math.round(wave * t.grid.rows));
	}
});
labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.RESETSHADER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: UNBIND CUSTOM SHADER', [140, 210, 255]],
		['Left: shader. Right: default pipeline.', [140, 160, 190]],
		[`SPLIT X: ${curtainX()}`, [140, 255, 200]],
		['MOVE POINTER TO SWEEP CURTAIN', [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
