/**
 * @title Textmodifier.setUniforms
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const auroraShaderSource = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time;
uniform vec3 u_tint;
uniform float u_bandCount;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
float hash(vec2 point) { return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
	float energy = 0.0;
	for (int i = 0; i < 5; i++) {
		if (float(i) >= u_bandCount) break;
		float index = float(i);
		float x = 0.34 + 0.14 * index + 0.04 * sin(u_time * 0.6 + index * 1.7);
		float wobble = 0.05 * sin(v_uv.y * 5.0 + u_time * 1.1 + index * 1.3);
		float ribbon = smoothstep(0.09, 0.0, abs(v_uv.x - x - wobble));
		float hang = smoothstep(0.04, 0.4, v_uv.y) * smoothstep(1.0, 0.7, v_uv.y);
		energy += ribbon * hang * (0.72 + 0.28 * sin(u_time * 1.7 + index));
	}
	energy = clamp(energy, 0.0, 1.0);
	float stars = step(0.9962, hash(floor(v_uv * vec2(150.0, 84.0)))) * (1.0 - energy);
	vec3 color = mix(u_tint, vec3(0.58, 0.32, 1.0), smoothstep(0.25, 0.95, v_uv.y)) * (0.3 + 1.3 * energy);
	color += vec3(0.75, 0.85, 1.0) * stars;
	int glyph = energy > 0.62 ? 219 : energy > 0.38 ? 178 : energy > 0.18 ? 176 : stars > 0.1 ? 46 : 32;
	o_character = vec4(float(glyph % 256) / 255.0, float(glyph / 256) / 255.0, 0.0, 0.0);
	o_primaryColor = vec4(clamp(color, 0.0, 1.0), 1.0);
	o_secondaryColor = vec4(clamp(color * 0.16, 0.0, 1.0), 1.0);
}`;
let auroraShader = null;
t.setup(async () => {
	auroraShader = await t.createMaterialShader(auroraShaderSource);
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

// Ribbon count breathes between two and five.
function bandCount() {
	return 2 + Math.round(1.5 + 1.5 * Math.sin(t.secs * 0.4));
}

// Tint drifts from green to violet.
function auroraTint() {
	return [0.2 + 0.15 * Math.sin(t.secs * 0.3), 0.9, 0.5 + 0.2 * Math.cos(t.secs * 0.23)];
}

t.draw(() => {
	if (!auroraShader) return;
	t.shader(auroraShader);
	t.setUniforms({ u_time: t.secs, u_bandCount: bandCount(), u_tint: auroraTint() });
	t.rect(t.grid.cols, t.grid.rows);
	t.resetShader();
});

labelLayer.draw(() => {
	const [r, g, b] = auroraTint();
	drawLabel([
		['TEXTMODIFIER.SETUNIFORMS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: MANY UNIFORMS, ONE CALL', [140, 210, 255]],
		['One object updates time, tint, bands.', [140, 160, 190]],
		[`BANDS: ${bandCount()}  TINT: ${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)}`, [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
