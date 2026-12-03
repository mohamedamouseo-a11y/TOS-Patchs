import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { normalizeSlideRotation, sanitizeSlideElementPhase2 } from "./slideCorePhase2.js";

const service = fs.readFileSync(new URL("../services/workspace.service.js", import.meta.url), "utf8");
const exporter = fs.readFileSync(new URL("./workspaceExport.js", import.meta.url), "utf8");

test("sanitizer preserves shape fields safely", () => {
  const shape = sanitizeSlideElementPhase2({
    id: "shape_1", type: "shape", shapeKind: "ellipse", x: 10, y: 20, w: 300, h: 160,
    fill: "#abcdef", stroke: "#112233", strokeWidth: 4, rotation: -30, opacity: .6, groupId: "g1",
  });
  assert.equal(shape.type, "shape");
  assert.equal(shape.shapeKind, "ellipse");
  assert.equal(shape.rotation, 330);
  assert.equal(shape.opacity, .6);
  assert.equal(shape.groupId, "g1");
});

test("sanitizer preserves line and arrow fields", () => {
  const line = sanitizeSlideElementPhase2({ type: "line", lineKind: "arrow", stroke: "#123456", strokeWidth: 5 });
  assert.equal(line.type, "line");
  assert.equal(line.lineKind, "arrow");
  assert.equal(line.stroke, "#123456");
  assert.equal(line.strokeWidth, 5);
});

test("unsafe values are normalized", () => {
  const shape = sanitizeSlideElementPhase2({ type: "shape", fill: "url(javascript:x)", strokeWidth: 999, opacity: -2 });
  assert.equal(shape.fill, "#f1f3f4");
  assert.equal(shape.strokeWidth, 20);
  assert.equal(shape.opacity, .05);
  assert.equal(normalizeSlideRotation(725), 5);
});

test("legacy text and image contracts remain supported", () => {
  const text = sanitizeSlideElementPhase2({ type: "text", text: "<b>Hello</b>", fontSize: 22, bold: true });
  const image = sanitizeSlideElementPhase2({ type: "image", src: "https://example.com/image.png" });
  assert.equal(text.text, "Hello");
  assert.equal(text.bold, true);
  assert.equal(image.src, "https://example.com/image.png");
});

test("workspace service wires Phase 2 sanitizer", () => {
  assert.ok(service.includes('import { sanitizeSlideElementPhase2 } from "../utils/slideCorePhase2.js";'));
  assert.ok(service.includes("sanitizeSlideElementPhase2(element, index, elIndex)"));
});

test("native exports understand shape and line elements", () => {
  for (const marker of [
    'element.type === "shape"',
    'element.type === "line"',
    "ShapeType.ellipse",
    "ShapeType.line",
    "endArrowType",
    "element.rotation",
    "element.opacity",
  ]) assert.ok(exporter.includes(marker), `missing export marker: ${marker}`);
});

test("hyperlink persists through JSON roundtrip and repeated sanitization", () => {
  for (const newTab of [true, false]) {
    const input = {id:"link",type:"text",text:"زيارة الموقع",hyperlink:{url:"https://example.com/path?q=1",newTab}};
    const reopened = sanitizeSlideElementPhase2(JSON.parse(JSON.stringify(sanitizeSlideElementPhase2(input))));
    assert.equal(reopened.text,input.text);
    assert.deepEqual(reopened.hyperlink,input.hyperlink);
  }
  assert.deepEqual(sanitizeSlideElementPhase2({type:"text",hyperlink:{url:"http://example.com"}}).hyperlink,{url:"http://example.com/",newTab:true});
});
test("hyperlinks reject unsafe protocols and malformed URLs", () => {
  for(const url of ["javascript:alert(1)","data:text/html,x","vbscript:msgbox(1)","file:///etc/passwd","ftp://example.com","//example.com","https://user:pass@example.com","https://example.com/\nfoo","https://example.com/<x>","",null,123]) {
    assert.equal(Object.hasOwn(sanitizeSlideElementPhase2({type:"text",hyperlink:{url}}),"hyperlink"),false,String(url));
  }
});
test("legacy elements and link removal preserve the original contract", () => {
  const original={id:"legacy",type:"text",text:"Old slide",x:12,y:30,w:100,h:40,fontSize:20};
  const plain=sanitizeSlideElementPhase2(original);
  const linked=sanitizeSlideElementPhase2({...original,hyperlink:{url:"https://example.com/",newTab:false}});
  const {hyperlink,...removed}=linked;
  assert.deepEqual(removed,plain);
  assert.deepEqual(sanitizeSlideElementPhase2(removed),plain);
  for(const type of ["image","shape","line"])assert.equal(Object.hasOwn(sanitizeSlideElementPhase2({type,hyperlink:{url:"https://example.com"}}),"hyperlink"),false);
});


test("slide numbering preference defaults on and survives presentation sanitization", () => {
  assert.ok(service.includes("showSlideNumber: slide?.showSlideNumber !== false"));
  assert.ok(exporter.includes("slide.showSlideNumber !== false"));
  assert.ok(exporter.includes("TWS_SLIDE_NUMBER"));
  assert.ok(exporter.includes("unicode-bidi:isolate"));
});

test("slide numbering exports are wired to the slide sequence", () => {
  assert.ok(exporter.includes("slides.indexOf(slide) + 1"));
  assert.ok(exporter.includes("pptxSlide.addText(String(slides.indexOf(slide) + 1)"));
  assert.ok(exporter.includes("position:absolute;left:18px;bottom:14px"));
});
