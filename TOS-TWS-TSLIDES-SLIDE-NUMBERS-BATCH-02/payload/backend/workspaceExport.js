import {addPptxMotion} from "./pptxMotionPhase9.js";
import {sanitizeSlideElementPhase2} from "./slideCorePhase2.js";
import {readTDocImage} from "../services/tdocImagesPhase5.js";
import {exportRichTDoc,embedTDocPrintImages} from "./tdocExportPhase5.js";
import PDFDocument from "pdfkit";
import { promises as fs } from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { Document, Packer, Paragraph, HeadingLevel, AlignmentType, TextRun } from "docx";
import PptxGenJS from "pptxgenjs";
import ExcelJS from "exceljs";
import { renderSheetChartPreviewPng } from "./officeChartPreview.service.js";
import { AppError } from "../middleware/errors.js";
import { prisma } from "../prisma.js";
import { getGoogleDriveDownload } from "../services/googleDrive.service.js";
import { getPublicOperationsSettings } from "../services/employeeWork.service.js";
import { computeSheetValues, cellRefFromIndex } from "./sheetFormula.js";

const FONT_TITLE_SIZE = 20;
const FONT_BODY_SIZE = 11;

// PDFKit's built-in Standard-14 fonts (Helvetica, etc.) have no Arabic
// glyphs, and PDFKit does not perform Arabic contextual letter-shaping or
// bidi (right-to-left) reordering on its own. Feeding it Arabic text would
// not just look wrong — with no font backing the glyphs, characters are
// typically dropped/rendered as boxes, and even a shaped fallback would
// still come out in the wrong (left-to-right) letter order. No Arabic
// TTF/OTF asset is bundled with this project to register with PDFKit, so
// rather than ship broken/backwards Arabic PDFs, PDF export is refused
// gracefully for Arabic content. DOCX/XLSX/PPTX are unaffected — those
// libraries (docx, exceljs, pptxgenjs) hand text to Word/Excel/PowerPoint's
// own renderer, which shapes Arabic correctly.
const ARABIC_TEXT_PATTERN = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function containsArabicText(value = "") {
  return ARABIC_TEXT_PATTERN.test(String(value || ""));
}

function assertPdfSafeForArabic(document) {
  const type = document.type;
  const samples = [document.title, document.plainText];
  if (type === "TSLIDE") {
    for (const slide of document.contentJson?.slides || []) {
      for (const element of slide.elements || []) {
        if (element.type === "text") samples.push(element.text);
      }
    }
  }
  const hasArabic = samples.some((sample) => containsArabicText(sample));
  if (hasArabic) {
    throw new AppError("تصدير PDF للعربية يحتاج خط عربي مفعّل على الخادم", 422);
  }
}

function stripHtmlToParagraphs(html = "") {
  const withBreaks = String(html || "")
    .replace(/<\/(p|div|li|h1|h2|h3|h4|blockquote)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n");
  const text = withBreaks.replace(/<[^>]+>/g, "");
  const decoded = text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  return decoded.split("\n").map((line) => line.trim()).filter((line, index, arr) => !(line === "" && arr[index - 1] === ""));
}

export function buildTDocPdf(document) {
  const doc = new PDFDocument({ margin: 50, autoFirstPage: true, bufferPages: true });
  doc.font("Helvetica-Bold").fontSize(FONT_TITLE_SIZE).text(document.title || "T-Doc", { align: "left" });
  doc.moveDown(0.5);
  doc.font("Helvetica").fontSize(9).fillColor("#888888").text("Tamiyouz Workspace System — T-Docs", { align: "left" });
  doc.fillColor("#000000");
  doc.moveDown(1);
  doc.font("Helvetica").fontSize(FONT_BODY_SIZE);

  const html = document.contentJson?.html || "";
  const paragraphs = stripHtmlToParagraphs(html);
  if (paragraphs.length === 0) {
    doc.fillColor("#999999").text("(مستند فارغ)");
  } else {
    for (const paragraph of paragraphs) {
      if (paragraph === "") { doc.moveDown(0.5); continue; }
      doc.text(paragraph, { align: "left", lineGap: 4 });
    }
  }
  return doc;
}

export function buildTSheetPdf(document) {
  const doc = new PDFDocument({ margin: 36, layout: "landscape", bufferPages: true });
  const sheets = document.contentJson?.sheets || [];
  const pageWidth = doc.page.width - 72;

  sheets.forEach((sheet, sheetIndex) => {
    if (sheetIndex > 0) doc.addPage({ margin: 36, layout: "landscape" });
    doc.font("Helvetica-Bold").fontSize(14).text(`${document.title} — ${sheet.name || `Sheet ${sheetIndex + 1}`}`);
    doc.moveDown(0.5);

    const values = computeSheetValues(sheet, document.contentJson);
    const cols = Math.min(sheet.cols || 8, 20);
    const rows = Math.min(sheet.rows || 20, 60);
    const colWidth = pageWidth / (cols + 1);
    const rowHeight = 18;
    let y = doc.y;

    doc.font("Helvetica-Bold").fontSize(8);
    doc.rect(doc.x, y, colWidth, rowHeight).stroke("#cccccc");
    for (let col = 0; col < cols; col += 1) {
      const letter = String.fromCharCode(65 + (col % 26));
      doc.text(letter, doc.x + colWidth * (col + 1) + 2, y + 5, { width: colWidth - 4 });
      doc.rect(doc.x + colWidth * (col + 1), y, colWidth, rowHeight).stroke("#cccccc");
    }
    y += rowHeight;

    doc.font("Helvetica").fontSize(8);
    for (let row = 0; row < rows; row += 1) {
      if (y > doc.page.height - 60) {
        doc.addPage({ margin: 36, layout: "landscape" });
        y = doc.y;
      }
      doc.rect(doc.x, y, colWidth, rowHeight).stroke("#eeeeee");
      doc.text(String(row + 1), doc.x + 2, y + 5, { width: colWidth - 4 });
      for (let col = 0; col < cols; col += 1) {
        const ref = `${String.fromCharCode(65 + (col % 26))}${row + 1}`;
        const cellValue = values[ref];
        const displayValue = cellValue === undefined || cellValue === null ? "" : String(cellValue);
        doc.rect(doc.x + colWidth * (col + 1), y, colWidth, rowHeight).stroke("#eeeeee");
        doc.text(displayValue.slice(0, 20), doc.x + colWidth * (col + 1) + 2, y + 5, { width: colWidth - 4 });
      }
      y += rowHeight;
    }
  });

  if (sheets.length === 0) doc.text("(لا توجد بيانات)");
  return doc;
}

export function buildTSlidePdf(document) {
  const doc = new PDFDocument({ margin: 0, size: [792, 445.5], bufferPages: true }); // 16:9 landscape
  const slides = document.contentJson?.slides || [];

  slides.forEach((slide, index) => {
    if (index > 0) doc.addPage({ margin: 0, size: [792, 445.5] });
    const bg = slide.background || "#ffffff";
    doc.rect(0, 0, doc.page.width, doc.page.height).fill(bg);
    doc.fillColor("#000000");

    const scaleX = doc.page.width / 960;
    const scaleY = doc.page.height / 540;

    (slide.elements || []).forEach((element) => {
      const x = (element.x || 0) * scaleX;
      const y = (element.y || 0) * scaleY;
      const w = (element.w || 200) * scaleX;
      const h = (element.h || 60) * scaleY;
      const rotation = Number(element.rotation) || 0;
      const opacity = Math.min(Math.max(Number(element.opacity) || 1, .05), 1);
      doc.save();
      doc.opacity(opacity);
      if (rotation) doc.rotate(rotation, { origin: [x + w / 2, y + h / 2] });
      if (element.type === "text") {
        doc.fontSize(element.fontSize ? element.fontSize * scaleY : 16)
          .fillColor(element.color || "#000000")
          .text(element.text || "", x, y, { width: w, height: h, align: element.align || "left" });
      } else if (element.type === "image") {
        doc.rect(x, y, w, h).stroke("#cccccc");
        doc.fontSize(9).fillColor("#999999").text("[صورة]", x + 4, y + h / 2 - 5, { width: w - 8 });
      } else if (element.type === "shape") {
        doc.lineWidth(Math.max(0.1, Number(element.strokeWidth) || 1));
        if (element.shapeKind === "ellipse") doc.ellipse(x + w / 2, y + h / 2, w / 2, h / 2);
        else if (element.shapeKind === "roundRect") doc.roundedRect(x, y, w, h, Math.min(14, w / 5, h / 5));
        else doc.rect(x, y, w, h);
        if ((Number(element.strokeWidth) || 0) > 0) doc.fillAndStroke(element.fill || "#f1f3f4", element.stroke || "#5f6368");
        else doc.fill(element.fill || "#f1f3f4");
      } else if (element.type === "line") {
        const centerY = y + h / 2;
        doc.lineWidth(Math.max(1, Number(element.strokeWidth) || 3)).strokeColor(element.stroke || "#3c4043");
        doc.moveTo(x, centerY).lineTo(x + w, centerY).stroke();
        if (element.lineKind === "arrow") {
          const arrow = Math.max(5, Math.min(12, h || 8));
          doc.polygon([x + w, centerY], [x + w - arrow, centerY - arrow / 2], [x + w - arrow, centerY + arrow / 2]).fill(element.stroke || "#3c4043");
        }
      }
      doc.restore();
    });
  });

  if (slides.length === 0) {
    doc.fontSize(16).text("(لا توجد شرائح)", 40, 40);
  }
  return doc;
}

export function buildDocumentPdf(document) {
  assertPdfSafeForArabic(document);
  if (document.type === "TSHEET") return buildTSheetPdf(document);
  if (document.type === "TSLIDE") return buildTSlidePdf(document);
  return buildTDocPdf(document);
}

export function buildDocumentJsonPayload(document) {
  return {
    id: document.id,
    title: document.title,
    type: document.type,
    contentJson: document.contentJson,
    plainText: document.plainText || "",
    status: document.status,
    visibility: document.visibility,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  };
}

// ------------------------------------------------------------------
// Native Office exports (docx / pptxgenjs / exceljs — all real,
// dependency-based generation; no external service, no OnlyOffice).
// ------------------------------------------------------------------

function decodeExportHtmlText(value = "") {
  return String(value || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+\n/g, "\n")
    .replace(/\n\s+/g, "\n")
    .trim();
}

function exportStyleValue(attrs = "", property = "") {
  const style = String(attrs || "").match(/\sstyle\s*=\s*["']([^"']*)["']/i)?.[1] || "";
  const key = String(property || "").trim().toLowerCase();
  for (const rule of style.split(";")) {
    const separator = rule.indexOf(":");
    if (separator < 0) continue;
    const prop = rule.slice(0, separator).trim().toLowerCase();
    if (prop === key) return rule.slice(separator + 1).trim();
  }
  return "";
}

function safeExportFontFamily(value = "") {
  const font = String(value || "").replace(/^["']|["']$/g, "").trim();
  return /^[A-Za-z0-9 _-]{1,80}$/.test(font) ? font : "";
}

function safeExportHexColor(value = "") {
  const color = String(value || "").trim();
  return /^#[0-9a-f]{6}$/i.test(color) ? color.slice(1).toUpperCase() : "";
}

function tdocStructuredBlocks(html = "") {
  const blocks = [];
  const source = String(html || "");
  const pattern = /<(h1|h2|h3|h4|p|li|blockquote)([^>]*)>([\s\S]*?)<\/\1>/gi;
  let match;
  while ((match = pattern.exec(source))) {
    const text = decodeExportHtmlText(match[3]);
    if (!text) continue;
    blocks.push({
      tag: String(match[1] || "p").toLowerCase(),
      text,
      fontFamily: safeExportFontFamily(exportStyleValue(match[2], "font-family")),
      color: safeExportHexColor(exportStyleValue(match[2], "color")),
    });
  }
  if (!blocks.length) {
    for (const text of stripHtmlToParagraphs(source)) {
      if (text) blocks.push({ tag: "p", text, fontFamily: "", color: "" });
    }
  }
  return blocks.slice(0, 1200);
}

function paragraphAlignment(text) {
  return containsArabicText(text) ? AlignmentType.RIGHT : AlignmentType.LEFT;
}

export async function buildTDocDocx(document) { return exportRichTDoc(document); }

function escapePrintHtml(value = "") {
  return String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function buildTDocPrintHtml(document, content) {
  const header=/<div[^>]*class="[^"]*tws-doc-header[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(content)?.[1]?.replace(/<[^>]+>/g,"")||"";
  const footer=/<div[^>]*class="[^"]*tws-doc-footer[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(content)?.[1]?.replace(/<[^>]+>/g,"")||"";
  const cssString=v=>JSON.stringify(v.replace(/[<>]/g,""));
  const rtl = containsArabicText((document.title || "") + " " + (document.plainText || "") + " " + content);
  const dir = rtl ? "rtl" : "ltr";
  const align = rtl ? "right" : "left";
  return `<!doctype html>
<html lang="${rtl ? "ar" : "en"}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<title>${escapePrintHtml(document.title || "T-Doc")}</title>
<style>
  @page { size: A4; margin: 20mm 17mm 20mm; @top-center { content: ${cssString(header)}; font-size:10pt; } @bottom-center {content: ${cssString(footer+" ")} counter(page) " / " counter(pages);font-size:10pt;} }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; color: #202124; }
  body { font-family: "DejaVu Sans", "Liberation Sans", Arial, sans-serif; direction: ${dir}; text-align: ${align}; font-size: 12pt; line-height: 1.78; }
  .doc-title { margin: 0 0 22px; font-size: 26pt; line-height: 1.25; font-weight: 800; color: #201b16; }
  h1,h2,h3,h4 { page-break-after: avoid; color: #2f281f; line-height: 1.35; margin: 20px 0 8px; }
  h1 { font-size: 22pt; } h2 { font-size: 18pt; } h3 { font-size: 15pt; } h4 { font-size: 13pt; }
  p { margin: 0 0 10px; text-align: inherit; }
  ul,ol { margin-top: 5px; margin-bottom: 13px; padding-inline-start: 25px; }
  li { margin: 4px 0; }
  blockquote { margin: 16px 0; padding: 10px 14px; border-inline-start: 4px solid #c69a43; background: #faf7f0; color: #51483d; }
  hr { border: 0; border-top: 1px solid #e5ded3; margin: 22px 0; }
  strong,b { font-weight: 800; }
  pre,code { direction: ltr; text-align: left; font-family: "DejaVu Sans Mono", monospace; }
  img { max-width: 100%; height: auto; }
  table { width:100%;border-collapse:collapse;table-layout:fixed } td,th {border:1px solid #999;padding:5px;overflow-wrap:anywhere} thead{display:table-header-group} tr{break-inside:avoid}
  .tws-doc-header,.tws-doc-footer{display:none}.tws-doc-page-break{break-after:page;height:0}.tws5-super{vertical-align:super;font-size:.72em}.tws5-sub{vertical-align:sub;font-size:.72em}.tws5-image-wrap{display:block}.tws5-image-center{text-align:center}.tws5-image-left{text-align:left}.tws5-image-right{text-align:right}.tws5-line-150>*{line-height:1.5}.tws5-line-200>*{line-height:2}.tws5-line-100>*{line-height:1}.tws5-line-115>*{line-height:1.15}.tws5-space-before{padding-top:1em}.tws5-space-after{padding-bottom:1em}
</style>
</head>
<body>
  <h1 class="doc-title">${escapePrintHtml(document.title || "T-Doc")}</h1>
  <main>${content || "<p>(مستند فارغ)</p>"}</main>
</body>
</html>`;
}

async function chromiumExecutable() {
  const candidates = [
    process.env.CHROMIUM_BIN,
    "/snap/bin/chromium",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
  ].filter(Boolean);
  for (const candidate of candidates) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
    }
  }
  throw new AppError("Chromium PDF renderer is unavailable", 503);
}

function runChromium(binary, args, timeoutMs = 45_000) {
  return new Promise((resolve, reject) => {
    const child = spawn(binary, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new AppError("PDF rendering timed out", 504));
    }, timeoutMs);
    child.stderr.on("data", (chunk) => { stderr += String(chunk || "").slice(0, 4000); });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new AppError("PDF rendering failed" + (stderr ? ": " + stderr.slice(-500) : ""), 500));
    });
  });
}

export async function buildTDocPdfBuffer(document) {
  const binary = await chromiumExecutable();
  const home = String(process.env.HOME || "/tmp");
  const base = binary.includes("/snap/") ? path.join(home, "snap/chromium/common/ramzy-pdf") : path.join("/tmp", "ramzy-pdf");
  await fs.mkdir(base, { recursive: true });
  const jobDir = await fs.mkdtemp(path.join(base, "job-"));
  const htmlPath = path.join(jobDir, "document.html");
  const pdfPath = path.join(jobDir, "document.pdf");
  try {
    await fs.writeFile(htmlPath, buildTDocPrintHtml(document, await embedTDocPrintImages(document)), "utf8");
    await runChromium(binary, [
      "--headless",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--no-pdf-header-footer",
      "--print-to-pdf=" + pdfPath,
      "file://" + htmlPath,
    ]);
    const buffer = await fs.readFile(pdfPath);
    if (buffer.length < 1000 || buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
      throw new AppError("Generated PDF is invalid", 500);
    }
    return buffer;
  } finally {
    await fs.rm(jobDir, { recursive: true, force: true }).catch(() => null);
  }
}

const slidePrintColor=(v,fallback)=>/^(#[a-f0-9]{3,8}|[a-z]{3,24}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\))$/i.test(String(v||""))?v:fallback;
export async function buildTSlidePdfBuffer(document){
 const slides=document.contentJson?.slides||[];let html="";
 let allowedBrandFileId="";if(slides.some(slide=>(slide.elements||[]).some(el=>el.type==="image"&&String(el.id||"").startsWith("brand_logo_"))))try{allowedBrandFileId=internalBrandFileId((await getPublicOperationsSettings())?.brandingSettings?.logoUrl||"")}catch{}
 for(const slide of slides){
  let els="";
  for(const el of slide.elements||[]){
   const n=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
   const style="left:"+n(el.x)+"px;top:"+n(el.y)+"px;width:"+n(el.w,200)+"px;height:"+n(el.h,60)+"px;transform:rotate("+n(el.rotation)+"deg);opacity:"+Math.max(.05,Math.min(1,n(el.opacity,1)))+";";
   let content="",extra="";
   if(el.type==="text"){
    const font=/^[A-Za-z0-9 _-]{1,80}$/.test(el.fontFamily||"")?el.fontFamily:"Arial";
    extra="font-family:"+font+",'Noto Sans Arabic','DejaVu Sans',sans-serif;font-size:"+Math.max(6,Math.min(200,n(el.fontSize,18)))+"px;font-weight:"+(el.bold?700:400)+";color:"+slidePrintColor(el.color,"#111111")+";text-align:"+(["left","right","center"].includes(el.align)?el.align:"left")+";white-space:pre-wrap;line-height:1.2;";
    content=escapePrintHtml(el.text||"");const link=sanitizeSlideElementPhase2(el).hyperlink?.url;if(link)content='<a href="'+escapePrintHtml(link)+'" style="color:inherit;text-decoration:underline">'+content+'</a>';
   }else if(el.type==="shape"){
    extra="background:"+slidePrintColor(el.fill,"#f1f3f4")+";border:"+Math.max(0,n(el.strokeWidth,1))+"px solid "+slidePrintColor(el.stroke,"#5f6368")+";border-radius:"+(el.shapeKind==="ellipse"?"50%":el.shapeKind==="roundRect"?"12px":"0")+";";
   }else if(el.type==="line"){
    content='<div style="position:absolute;left:0;right:0;top:50%;height:'+Math.max(1,n(el.strokeWidth,2))+'px;background:'+slidePrintColor(el.stroke,"#3c4043")+'">'+(el.lineKind==="arrow"?'<span style="position:absolute;right:0;top:50%;transform:translateY(-50%);font-size:18px;color:'+slidePrintColor(el.stroke,"#3c4043")+'">▶</span>':"")+'</div>';
   }else if(el.type==="image"){
    try{const img=await resolvePptxImageOptions(el,{},allowedBrandFileId,document.id);if(img?.data&&/^data:image\/(?:png|jpe?g|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(img.data))content='<img src="'+escapePrintHtml(img.data)+'">'}catch{}
    if(!content)content='<span style="color:#888;font-size:12px">[Image unavailable]</span>';
   }
   els+='<div class="el" dir="auto" style="'+escapePrintHtml(style+extra)+'">'+content+'</div>';
  }
  const slideNumber=slide.showSlideNumber!==false?'<div dir="ltr" style="position:absolute;left:18px;bottom:14px;z-index:999;background:rgba(255,255,255,.92);border:1px solid rgba(0,0,0,.18);border-radius:5px;padding:5px 10px;font:700 12px Arial,sans-serif;color:#333;direction:ltr;unicode-bidi:isolate">'+String(slides.indexOf(slide)+1)+'</div>':"";
  html+='<section style="background:'+escapePrintHtml(slidePrintColor(slide.background,"#fff"))+'">'+els+slideNumber+'</section>';
 }
 if(!html)html="<section></section>";
 const markup='<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:;"><style>@page{size:960px 540px;margin:0}html,body{margin:0;padding:0}*{box-sizing:border-box}section{position:relative;width:960px;height:540px;overflow:hidden;break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact}section:last-child{break-after:auto}.el{position:absolute;overflow:hidden}.el img{width:100%;height:100%;object-fit:contain}</style></head><body>'+html+'</body></html>';
 const binary=await chromiumExecutable(),home=String(process.env.HOME||"/tmp"),base=binary.includes("/snap/")?path.join(home,"snap/chromium/common/ramzy-pdf"):path.join("/tmp","ramzy-pdf");
 await fs.mkdir(base,{recursive:true});const job=await fs.mkdtemp(path.join(base,"slides-"));const input=path.join(job,"slides.html"),output=path.join(job,"slides.pdf");
 try{await fs.writeFile(input,markup,"utf8");await runChromium(binary,["--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--no-pdf-header-footer","--print-to-pdf="+output,"file://"+input]);const b=await fs.readFile(output);if(b.subarray(0,5).toString()!=="%PDF-")throw new AppError("Invalid PDF",500);return b}finally{await fs.rm(job,{recursive:true,force:true}).catch(()=>null)}
}
async function streamToLimitedBuffer(stream, maxBytes = 8 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > maxBytes) throw new AppError("Brand image is too large for PPTX export", 413);
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
}

function internalBrandFileId(src = "") {
  return String(src || "").match(/^\/api\/files\/([a-z0-9_-]+)\/preview(?:[?#].*)?$/i)?.[1] || "";
}

async function resolvePptxImageOptions(element, geometry, allowedBrandFileId = "", documentId = "") {
  const src = String(element?.src || "").trim();
  if (!src) return null;
  const local=src.match(/^\/api\/tws\/documents\/([a-z0-9_-]+)\/images\/([a-f0-9]{64})$/i);
  if(local){
    if(local[1]!==documentId)return null;
    const image=await readTDocImage(documentId,local[2]);
    return {data:"data:"+image.mime+";base64,"+image.bytes.toString("base64"),...geometry};
  }
  const brandElement = String(element?.id || "").startsWith("brand_logo_");
  const fileId = brandElement ? internalBrandFileId(src) : "";
  if (fileId) {
    if (!allowedBrandFileId || fileId !== allowedBrandFileId) return null;
    const file = await prisma.file.findFirst({
      where: {
        id: fileId,
        deletedAt: null,
        driveFileId: { not: null },
      },
      select: {
        driveFileId: true,
        storageAccountId: true,
        storageProvider: true,
        mimeType: true,
      },
    });
    if (!file || String(file.storageProvider || "GOOGLE_DRIVE") !== "GOOGLE_DRIVE") return null;
    const download = await getGoogleDriveDownload(file.driveFileId, { storageAccountId: file.storageAccountId });
    const mimeType = String(download.metadata?.mimeType || file.mimeType || "");
    if (!/^image\/(?:png|jpe?g|gif|svg\+xml|webp)$/i.test(mimeType)) return null;
    const buffer = await streamToLimitedBuffer(download.stream);
    return {
      data: "data:" + mimeType + ";base64," + buffer.toString("base64"),
      ...geometry,
    };
  }

  if (/^https?:\/\//i.test(src)) return { path: src, ...geometry };
  return null;
}

export async function buildTSlidePptx(document) {
  const pptx = new PptxGenJS();
  let allowedBrandFileId = "";
  try {
    const settings = await getPublicOperationsSettings();
    allowedBrandFileId = internalBrandFileId(settings?.brandingSettings?.logoUrl || "");
  } catch {
    allowedBrandFileId = "";
  }
  pptx.defineLayout({ name: "TWS_16_9", width: 10, height: 5.625 });
  pptx.layout = "TWS_16_9";

  const scaleX = 10 / 960;
  const scaleY = 5.625 / 540;
  const slides = document.contentJson?.slides || [];

  for (const slide of slides) {
    const pptxSlide = pptx.addSlide();
    pptxSlide.background = { color: String(slide.background || "#ffffff").replace("#", "") };
    if (slide.showSlideNumber !== false) {
      pptxSlide.addText(String(slides.indexOf(slide) + 1), { x: 0.18, y: 5.18, w: 0.42, h: 0.24, fontFace: "Arial", fontSize: 9, bold: true, color: "555555", margin: 0, align: "left", valign: "mid", breakLine: false, objectName: "TWS_SLIDE_NUMBER" });
    }
    // Export actual presenter notes instead of silently dropping T-Slides notes.
    if (typeof slide.notes === "string" && slide.notes.trim()) {
      pptxSlide.addNotes(slide.notes.slice(0, 4000));
    }

    for (const [elementIndex,element] of (slide.elements || []).entries()) {
      const objectName="TWS9_"+elementIndex;
      const x = (element.x || 0) * scaleX;
      const y = (element.y || 0) * scaleY;
      const w = (element.w || 200) * scaleX;
      const h = (element.h || 60) * scaleY;

      const rotation = Number(element.rotation) || 0;
      const transparency = Math.round((1 - Math.min(Math.max(Number(element.opacity) || 1, .05), 1)) * 100);
      if (element.type === "text") {
        const text = String(element.text || "");
        const rtlMode = /[\u0600-\u06FF]/.test(text);
        const link = sanitizeSlideElementPhase2(element).hyperlink?.url;
        pptxSlide.addText(text, {
          x, y, w, h, objectName,
          fontSize: element.fontSize ? Math.max(6, Math.round(element.fontSize * 0.75)) : 14,
          ...(element.fontFamily ? { fontFace: String(element.fontFamily).slice(0, 80) } : {}),
          bold: Boolean(element.bold),
          color: String(element.color || "#111111").replace("#", ""),
          align: element.align || (rtlMode ? "right" : "left"),
          rtlMode,
          ...(link ? { hyperlink: { url: link }, underline: true } : {}),
          margin: 0,
          breakLine: false,
          rotate: rotation,
        });
      } else if (element.type === "image" && element.src) {
        try {
          const imageOptions = await resolvePptxImageOptions(element, { x, y, w, h, rotate: rotation }, allowedBrandFileId, document.id);
          if (imageOptions) pptxSlide.addImage({...imageOptions,objectName});
        } catch {
          // Skip an unreachable or invalid image rather than failing the whole export.
        }
      } else if (element.type === "shape") {
        const shapeType = element.shapeKind === "ellipse" ? pptx.ShapeType.ellipse : element.shapeKind === "roundRect" ? pptx.ShapeType.roundRect : pptx.ShapeType.rect;
        pptxSlide.addShape(shapeType, {
          x, y, w, h, objectName, rotate: rotation,
          fill: { color: String(element.fill || "#f1f3f4").replace("#", ""), transparency },
          line: { color: String(element.stroke || "#5f6368").replace("#", ""), width: Math.max(.1, Number(element.strokeWidth) || 1), transparency },
        });
      } else if (element.type === "line") {
        pptxSlide.addShape(pptx.ShapeType.line, {
          x, y: y + h / 2, w, h: 0, objectName, rotate: rotation,
          line: {
            color: String(element.stroke || "#3c4043").replace("#", ""),
            width: Math.max(1, Number(element.strokeWidth) || 3),
            transparency,
            endArrowType: element.lineKind === "arrow" ? "triangle" : "none",
          },
        });
      }
    }
  }

  if (slides.length === 0) pptx.addSlide();
  return addPptxMotion(await pptx.write({ outputType: "nodebuffer" }),slides);
}

function hexToArgb(hex) {
  const clean = String(hex || "#ffffff").replace("#", "");
  const normalized = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.padEnd(6, "0");
  return `FF${normalized.slice(0, 6).toUpperCase()}`;
}

function excelNumberFormat(kind) {
  if (kind === "number") return "#,##0.00";
  if (kind === "currency") return "#,##0.00";
  if (kind === "percent") return "0.00%";
  if (kind === "date") return "yyyy-mm-dd";
  if (kind === "datetime") return "yyyy-mm-dd hh:mm";
  return "General";
}

function formulaResultForExcel(value) {
  if (value === "TRUE") return true;
  if (value === "FALSE") return false;
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (typeof value === "string" && value && !value.startsWith("#")) return value;
  return undefined;
}

function dateForExcel(value, kind) {
  if (!["date", "datetime"].includes(kind)) return null;
  const text = String(value || "").trim();
  if (!text) return null;
  const normalized = text.includes("T") ? text : text.includes(" ") ? text.replace(" ", "T") : `${text}T00:00:00`;
  const withZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized) ? normalized : `${normalized}Z`;
  const date = new Date(withZone);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatHex(value) {
  const text = String(value || "").trim();
  return /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(text) ? hexToArgb(text) : null;
}


function parseExportCellRef(ref) {
  const match = String(ref || "").toUpperCase().match(/^([A-Z]{1,3})([1-9][0-9]{0,3})$/);
  if (!match) return null;
  let col = 0;
  for (const char of match[1]) col = col * 26 + (char.charCodeAt(0) - 64);
  return { col: col - 1, row: Number(match[2]) - 1 };
}

function uniqueWorksheetName(rawName, usedNames) {
  const base = String(rawName || "Sheet").replace(/[\\/*?:\[\]]/g, "_").slice(0, 31) || "Sheet";
  let name = base;
  let suffix = 2;
  while (usedNames.has(name.toLowerCase())) {
    const tail = `_${suffix}`;
    name = `${base.slice(0, Math.max(1, 31 - tail.length))}${tail}`;
    suffix += 1;
  }
  usedNames.add(name.toLowerCase());
  return name;
}

export async function buildTSheetXlsx(document) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Tamiyouz Workspace System";
  workbook.created = new Date();
  const sheets = document.contentJson?.sheets || [];
  const usedNames = new Set();

  for (const sheet of sheets) {
    const worksheet = workbook.addWorksheet(uniqueWorksheetName(sheet.name || "Sheet1", usedNames));
    const values = computeSheetValues(sheet, document.contentJson);
    const cols = Math.min(sheet.cols || 8, 100);
    const rows = Math.min(sheet.rows || 20, 500);

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const ref = cellRefFromIndex(col, row);
        const raw = sheet.cells?.[ref]?.v;
        const value = values[ref];
        const format = sheet.formats?.[ref] || {};
        if ((raw === undefined || raw === null || raw === "") && value === undefined && Object.keys(format).length === 0) continue;

        const cell = worksheet.getCell(row + 1, col + 1);
        if (typeof raw === "string" && raw.startsWith("=")) {
          const formula = raw.slice(1);
          const result = formulaResultForExcel(value);
          cell.value = result === undefined ? { formula } : { formula, result };
        } else if(raw===undefined&&value!==undefined){cell.value=typeof value==="number"?value:String(value);}
        else {
          const date = dateForExcel(raw, format.numberFormat);
          if (date) cell.value = date;
          else if (typeof raw === "number") cell.value = raw;
          else if (raw === "TRUE" || raw === "FALSE") cell.value = raw === "TRUE";
          else {
            const text=String(raw??value??"").trim();
            const numeric=typeof raw==="string"&&/^[+-]?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(text)?Number(text):Number.NaN;
            const textExplicit=String(format.numberFormat||"").toLowerCase()==="text"||/^'.+/.test(text)||/^0\d+$/.test(text);
            cell.value=Number.isFinite(numeric)&&!textExplicit?numeric:String(raw??value??"");
          }
        }

        const font = {};
        if (format.bold) font.bold = true;
        if (format.italic) font.italic = true;
        if (format.underline) font.underline = true;
        if (format.strike) font.strike = true;
        if (format.fontSize) font.size = Math.max(8, Math.min(72, Number(format.fontSize) || 12));
        if (format.fontName) font.name = String(format.fontName).slice(0, 80);
        const fontColor = formatHex(format.color);
        if (fontColor) font.color = { argb: fontColor };
        if (Object.keys(font).length) cell.font = font;
        const alignment = {};
        if (format.align) alignment.horizontal = format.align;
        if (["top", "middle", "bottom"].includes(format.vertical)) alignment.vertical = format.vertical;
        if (format.wrap) alignment.wrapText = true;
        if (Object.keys(alignment).length) cell.alignment = alignment;
        const bg = formatHex(format.bg);
        if (bg) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bg } };
        if (format.border && format.border !== "none") {
          const match = String(format.border).match(/#([0-9a-f]{3,6})/i);
          const color = match ? hexToArgb(`#${match[1]}`) : "FFD1D5DB";
          cell.border = {
            top: { style: "thin", color: { argb: color } },
            right: { style: "thin", color: { argb: color } },
            bottom: { style: "thin", color: { argb: color } },
            left: { style: "thin", color: { argb: color } },
          };
        }
        if (format.numberFormat) cell.numFmt = excelNumberFormat(format.numberFormat);
      }
    }

    // Preserve conditional formatting as native Excel rules, not just screenshots.
    for (const [index, rule] of (sheet.conditionalFormats || []).entries()) {
      const a=parseExportCellRef(rule.start),b=parseExportCellRef(rule.end);
      if(!a||!b||Math.min(a.row,b.row)>=rows||Math.min(a.col,b.col)>=cols)continue;
      const first=cellRefFromIndex(Math.min(a.col,b.col),Math.min(a.row,b.row));
      const last=cellRefFromIndex(Math.min(cols-1,Math.max(a.col,b.col)),Math.min(rows-1,Math.max(a.row,b.row)));
      const v=Number(rule.value),v2=Number(rule.value2);
      const operators={greaterThan:">",lessThan:"<",greaterOrEqual:">=",lessOrEqual:"<=",equal:"="};
      let formula;
      if(operators[rule.type]&&Number.isFinite(v))formula=`IFERROR(AND(${first}<>"",VALUE(${first})${operators[rule.type]}${v}),FALSE)`;
      else if(rule.type==="between"&&Number.isFinite(v)&&Number.isFinite(v2))formula=`IFERROR(AND(${first}<>"",VALUE(${first})>=${Math.min(v,v2)},VALUE(${first})<=${Math.max(v,v2)}),FALSE)`;
      else if(rule.type==="textContains"){const text=String(rule.value??"").slice(0,120).replace(/~/g,"~~").replace(/\*/g,"~*").replace(/\?/g,"~?").replace(/"/g,'""');formula=`ISNUMBER(SEARCH("${text}",${first}))`;}
      else if(rule.type==="empty")formula=`${first}=""`;
      else if(rule.type==="notEmpty")formula=`${first}<>""`;
      if(!formula)continue;
      const style={},bg=formatHex(rule.style?.bg),fg=formatHex(rule.style?.color);
      if(bg)style.fill={type:"pattern",pattern:"solid",bgColor:{argb:bg}};
      if(fg||rule.style?.bold)style.font={...(fg?{color:{argb:fg}}:{}),...(rule.style?.bold?{bold:true}:{})};
      if(Object.keys(style).length)worksheet.addConditionalFormatting({ref:first+":"+last,rules:[{type:"expression",priority:100-index,formulae:[formula],style}]});
    }

    for (const merge of sheet.merges || []) {
      const start = parseExportCellRef(merge?.start);
      const end = parseExportCellRef(merge?.end);
      if (!start || !end || merge.start === merge.end) continue;
      try { worksheet.mergeCells(String(merge.start).toUpperCase(), String(merge.end).toUpperCase()); } catch { /* skip invalid/overlapping merge */ }
    }

    for (const validation of sheet.dataValidations || []) {
      if (!["list","number"].includes(validation?.type)) continue;
      const start = parseExportCellRef(validation.start);
      const end = parseExportCellRef(validation.end);
      if (!start || !end) continue;
      const values = (validation.values || []).map((value) => String(value).replace(/"/g, '""')).filter(Boolean).slice(0, 50);
      if (validation.type==="list"&&!values.length) continue;
      const formula = `"${values.join(",")}"`;
      for (let row = Math.min(start.row, end.row); row <= Math.max(start.row, end.row) && row < rows; row += 1) {
        for (let col = Math.min(start.col, end.col); col <= Math.max(start.col, end.col) && col < cols; col += 1) {
          worksheet.getCell(row + 1, col + 1).dataValidation = validation.type==="number"?{type:"decimal",operator:"between",allowBlank:validation.allowBlank!==false,formulae:[-1e307,1e307],showErrorMessage:true,error:"Number required"}:{type:"list",allowBlank:validation.allowBlank!==false,formulae:[formula],showErrorMessage:true};
        }
      }
    }

    if (sheet.filter?.start && sheet.filter?.end && parseExportCellRef(sheet.filter.start) && parseExportCellRef(sheet.filter.end)) {
      worksheet.autoFilter = `${String(sheet.filter.start).toUpperCase()}:${String(sheet.filter.end).toUpperCase()}`;
    }

    for (const [rowIndex, px] of Object.entries(sheet.rowHeights || {})) {
      const index = Number(rowIndex);
      if (Number.isInteger(index) && index >= 1 && index <= rows) worksheet.getRow(index).height = Math.max(18, Math.min(120, Number(px) * (72 / 96)));
    }
    for (const [colIndex, px] of Object.entries(sheet.colWidths || {})) {
      const index = Number(colIndex);
      if (Number.isInteger(index) && index >= 1 && index <= cols) worksheet.getColumn(index).width = Math.max(8, Math.min(40, (Number(px) - 5) / 7));
    }
    const xSplit = Math.max(0, Math.min(5, Number(sheet.freeze?.cols) || 0));
    const ySplit = Math.max(0, Math.min(5, Number(sheet.freeze?.rows) || 0));
    const page=sheet.pageSetup||{};
    worksheet.views=[{
      ...(xSplit||ySplit?{state:"frozen",xSplit,ySplit}:{}),
      showGridLines:page.gridlines!==false,
      rightToLeft:sheet.rightToLeft===true||sheet.direction==="rtl"||/[\u0590-\u08ff]/.test(String(sheet.name||"")+" "+Object.values(sheet.cells||{}).map(cell=>String(cell?.v??"")).join(" ")),
      zoomScale:100,
    }];
    worksheet.pageSetup={
      orientation:page.orientation==="landscape"?"landscape":"portrait",
      paperSize:String(page.paperSize||"A4").toUpperCase()==="LETTER"?1:9,
      fitToPage:page.scale==="fitWidth",
      ...(page.scale==="fitWidth"?{fitToWidth:1,fitToHeight:0}:{}),
    };

    // A visual snapshot accompanies chart-enabled T-Sheets exports. ExcelJS
    // cannot author native editable Excel charts; source cells/formulas remain
    // editable, and the original chart definitions stay editable in T-Sheets.
    const chartAccent = /^#[0-9a-f]{6}$/i.test(sheet.formats?.A1?.bg || "")
      ? sheet.formats.A1.bg : "#C69A43";
    for (const [chartIndex, chart] of (sheet.charts || []).slice(0, 10).entries()) {
      const image = renderSheetChartPreviewPng(chart, values, { accent: chartAccent, title: sheet.name });
      if (!image) continue;
      const imageId = workbook.addImage({ buffer: image, extension: "png" });
      worksheet.addImage(imageId, {
        tl: { col: Math.min(101, cols + 1), row: 1 + chartIndex * 29 },
        ext: { width: 920, height: 520 },
        editAs: "oneCell",
      });
    }
  }

  if (sheets.length === 0) workbook.addWorksheet("Sheet1");
  return workbook.xlsx.writeBuffer();
}
