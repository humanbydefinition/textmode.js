/**
 * @title Textmodifier.createMaterialShader
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

// A material shader replaces the default fragment stage. It writes the glyph
// index and both colors for every cell, and can read the built-in light uniforms.
const materialShaderSource = `#version 300 es
precision highp float;
in vec3 v_worldPosition;
uniform vec3 u_tmAmbientLightColor;
uniform vec3 u_tmPointLightPositions[5];
uniform vec3 u_tmPointLightColors[5];
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
	vec3 position = v_worldPosition;
	vec3 normal = normalize(cross(dFdy(position), dFdx(position)));
	// Teal-to-amber albedo band across the surface.
	float band = sin(position.y * 1.5 + sin(position.x * 1.2)) * 0.5 + 0.5;
	vec3 albedo = mix(vec3(0.16, 0.62, 0.70), vec3(1.0, 0.70, 0.30), band);
	// Built-in lights: ambient plus the first point light of the sketch.
	float diffuse = max(dot(normal, normalize(u_tmPointLightPositions[0] - position)), 0.0);
	float light = dot(u_tmAmbientLightColor, vec3(0.33)) + 0.16 + diffuse * dot(u_tmPointLightColors[0], vec3(0.33));
	// Quantize the light into five glyphs: . : * # @
	int level = int(clamp(light, 0.0, 0.999) * 5.0);
	int glyph = level == 0 ? 46 : level == 1 ? 58 : level == 2 ? 42 : level == 3 ? 35 : 64;
	o_character = vec4(float(glyph % 256) / 255.0, float(glyph / 256) / 255.0, 0.0, 0.0);
	o_primaryColor = vec4(albedo * light, 1.0);
	o_secondaryColor = vec4(0.02, 0.05, 0.09, 1.0);
}`;
let materialShader = null;
t.setup(async () => {
	materialShader = await t.createMaterialShader(materialShaderSource);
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
t.draw(() => {
	t.background(3, 6, 12);
	if (!materialShader) return;
	// Frame by screen size so the torus keeps its share of the shorter axis.
	const span = (2 * 19 * window.innerHeight) / (0.7 * Math.min(window.innerWidth, window.innerHeight));
	t.perspective(56, 0.1, 4096);
	t.camera(0, 0, span * 0.94, 0, 0, 0);
	t.ambientLight(72, 82, 104);
	t.pointLight(255, 236, 200, 30, -14, 26);
	t.shader(materialShader);
	t.translate(4, 7, 0);
	t.push();
	t.rotateX(66);
	t.rotateZ(-12 + Math.sin(t.secs * 0.5) * 5);
	t.torus(19, 2.0);
	t.pop();
	t.push();
	t.rotateY(t.frameCount);
	t.sphere(10);
	t.pop();
	t.resetShader();
});
labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.CREATEMATERIALSHADER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: MATERIAL SHADER', [140, 210, 255]],
		['Shader writes glyph and cell colors.', [140, 160, 190]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
