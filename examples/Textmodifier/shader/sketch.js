/**
 * @title Textmodifier.shader
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const state = { shader: null, custom: true };
const gyroShaderSource = `#version 300 es
precision highp float;
in vec3 v_worldPosition;
uniform float u_time;
layout(location = 0) out vec4 o_character; layout(location = 1) out vec4 o_primaryColor; layout(location = 2) out vec4 o_secondaryColor;
void main() {
	vec3 normal = normalize(cross(dFdy(v_worldPosition), dFdx(v_worldPosition)));
	float ring = sin(length(v_worldPosition) * 1.15 - u_time * 3.0 + v_worldPosition.y * 0.7) * 0.5 + 0.5;
	float light = 0.25 + 0.75 * max(dot(normal, normalize(vec3(0.5, -0.7, 0.8))), 0.0);
	float contour = smoothstep(0.35, 0.85, ring) * light;
	int glyph = contour > 0.65 ? 64 : contour > 0.45 ? 35 : contour > 0.25 ? 42 : 58;
	o_character = vec4(float(glyph % 256) / 255.0, float(glyph / 256) / 255.0, 0.0, 0.0);
	o_primaryColor = vec4(mix(vec3(0.55, 0.28, 0.98), vec3(0.10, 0.98, 0.82), ring) * (0.35 + 0.85 * light), 1.0);
	o_secondaryColor = vec4(0.02, 0.04, 0.07, 1.0);
}`;
t.setup(async () => {
	state.shader = await t.createMaterialShader(gyroShaderSource);
});
const toggleShader = () => {
	state.custom = !state.custom;
};
t.mouseClicked(toggleShader);
t.keyPressed(toggleShader);
function drawAt(x, y, z, draw) {
	t.push();
	t.translate(x, y, z);
	draw();
	t.pop();
}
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
t.draw(() => {
	t.background(4, 10, 14);
	const time = t.frameCount * 0.025;
	const fit = Math.min(1, t.grid.cols / Math.max(1, t.grid.rows));
	t.perspective(54, 0.1, 4096);
	t.camera(0, -10 / fit, 38 / fit, 0, -2, 0);
	t.ambientLight(30, 36, 48);
	t.pointLight([255, 210, 130], { x: 20, y: -22, z: 24 });
	if (state.custom && state.shader) {
		t.shader(state.shader);
		t.setUniform('u_time', time);
	}
	drawAt(0, 2, 0, () => {
		t.char('#');
		t.charColor(120, 240, 220);
		t.rotate(time * 32, 65, 0);
		t.torus(10.5, 1.1);
		t.rotateX(time * 40);
		t.rotateZ(35);
		t.torus(6.8, 0.9);
		t.sphere(2.8);
	});
	t.shader(null);
	t.char('+');
	t.charColor(245, 185, 95);
	t.cellColor(28, 18, 10);
	for (let i = 0; i < 4; i++) drawAt(i % 2 === 0 ? -15 : 15, 6, i < 2 ? -10 : 10, () => t.box(1.8, 9, 1.8));
});
labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.SHADER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: BIND ACTIVE SHADER', [140, 210, 255]],
		['shader(s) sets active; null resets.', [140, 160, 190]],
		[`GYRO SHADER: ${state.custom ? 'CONTOUR' : 'NULL'}`, [140, 255, 200]],
		['CLICK OR KEY TO TOGGLE SHADER', [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
