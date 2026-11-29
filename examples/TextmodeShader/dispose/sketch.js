/**
 * @title TextmodeShader.dispose
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const glyphs = '.:/X#';
// The shader writes every cell's glyph and colors, so one rect covers the grid.
const ringShaderSource = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
	vec2 offset = v_uv - 0.5;
	float rings = sin(length(offset) * 20.0 - u_time * 4.0);
	float sweep = sin(atan(offset.y, offset.x) * 6.0 + u_time * 2.0);
	float value = clamp((rings + sweep) * 0.35 + 0.42, 0.0, 1.0);
	float glyph = 47.0 / 255.0;
	if (value > 0.3) glyph = 88.0 / 255.0;
	if (value > 0.6) glyph = 35.0 / 255.0;
	o_character = vec4(glyph, 0.0, 0.0, 1.0);
	o_primaryColor = vec4(mix(vec3(1.0, 0.35, 0.2), vec3(1.0, 0.95, 0.8), value), 1.0);
	o_secondaryColor = vec4(0.06, 0.02, 0.04, 1.0);
}`;
let ringShader = null;
async function toggleShader() {
	if (!ringShader) {
		ringShader = await t.createMaterialShader(ringShaderSource);
		return;
	}
	// Free the GPU program. A disposed shader cannot draw again.
	ringShader.dispose();
	ringShader = null;
}
t.setup(toggleShader);
t.mouseClicked(toggleShader);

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

t.draw(() => {
	t.background(16, 6, 10);
	if (ringShader) {
		t.shader(ringShader);
		t.setUniform('u_time', t.frameCount * 0.035);
		t.rect(t.grid.cols, t.grid.rows);
		t.resetShader();
	} else {
		// Fallback: normal drawing calls stack glyph ellipses into coarse rings.
		const step = Math.min(t.grid.cols / 2, t.grid.rows) / 10 + Math.sin(t.frameCount * 0.1) * 0.15;
		for (let ring = 9; ring > 0; ring--) {
			t.char(glyphs[(9 - ring) % glyphs.length]);
			t.charColor(255, 80 + ring * 18, 60);
			t.ellipse(ring * step * 2, ring * step);
		}
	}
});
labelLayer.draw(() => {
	drawLabel([
		['TEXTMODESHADER.DISPOSE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: FREE THE GPU PROGRAM', [140, 210, 255]],
		['dispose() releases the compiled shader.', [140, 160, 190]],
		[`${ringShader ? 'SHADER' : 'FALLBACK'} - CLICK TO TOGGLE`, [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(window.innerWidth < 700 ? 8 : 16);
	for (const layer of t.layers.all) layer.fontSize(window.innerWidth < 700 ? 8 : 16);
});
