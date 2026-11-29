/**
 * @title TextmodeShader.program
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

// The shader quantizes a ring-and-scan pattern into bright glyph bands.
const bandShaderSource = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
	vec2 centered = v_uv - 0.5;
	float rings = sin(length(centered) * 42.0 - u_time * 3.0);
	float scan = sin((v_uv.x + v_uv.y) * 26.0 + u_time * 2.0);
	float glyph = step(0.0, rings + scan * 0.45);
	o_character = vec4(glyph, 0.0, 0.0, 1.0);
	o_primaryColor = vec4(0.28 + glyph * 0.6, 0.82, 1.0, 1.0);
	o_secondaryColor = vec4(0.02, 0.04, 0.09, 1.0);
}`;
let bandShader = null;
let drawCount = 0;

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
	bandShader = await t.createMaterialShader(bandShaderSource);
});

t.draw(() => {
	t.background(4, 7, 18);
	if (!bandShader) return;
	t.shader(bandShader);
	t.setUniform('u_time', t.frameCount * 0.025);
	t.rect(t.grid.cols, t.grid.rows);
	t.resetShader();
	drawCount++;
});

labelLayer.draw(() => {
	// The handle is an opaque GPU object, so the label shows its type.
	const handle = bandShader ? String(bandShader.program) : 'not ready';
	drawLabel([
		['TEXTMODESHADER.PROGRAM', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: WEBGL PROGRAM HANDLE', [140, 210, 255]],
		['program returns the raw WebGLProgram.', [140, 160, 190]],
		['The same handle draws every frame.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`HANDLE: ${handle}`, [140, 255, 200]],
		[`DRAWS: ${drawCount % 100000}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(window.innerWidth < 700 ? 8 : 16);
	for (const layer of t.layers.all) layer.fontSize(window.innerWidth < 700 ? 8 : 16);
});
