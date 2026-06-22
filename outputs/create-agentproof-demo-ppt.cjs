const { mkdirSync, writeFileSync } = require("fs");
const { join } = require("path");
const { Presentation, PresentationFile } = require("@oai/artifact-tool");

const OUT_DIR = join(process.cwd(), "outputs");
const PREVIEW_DIR = join(OUT_DIR, "agentproof-demo-previews");
const FINAL_PPTX = join(OUT_DIR, "agentproof-health-guardian-demo.pptx");

mkdirSync(PREVIEW_DIR, { recursive: true });

async function saveBlob(blob, filePath) {
  if (typeof blob.arrayBuffer === "function") {
    writeFileSync(filePath, Buffer.from(await blob.arrayBuffer()));
    return;
  }
  if (typeof blob.save === "function") {
    await blob.save(filePath);
    return;
  }
  if (blob.data) {
    writeFileSync(filePath, Buffer.from(blob.data));
    return;
  }
  throw new Error(`Cannot save blob to ${filePath}`);
}

const C = {
  navy: "0B1F33",
  teal: "16A3A3",
  mint: "D9F7F2",
  white: "FFFFFF",
  amber: "F5A524",
  ink: "102A43",
  pale: "F6FBFC",
  line: "A8DADC"
};

const W = 1280;
const H = 720;

function addBg(slide, color = C.pale) {
  slide.setViewportSize(W, H);
  slide.__bgColor = color;
  slide.shapes.add({
    geometry: "rect",
    position: { left: 0, top: 0, width: W, height: H },
    fill: { type: "solid", color },
    line: { width: 0, fill: color }
  });
}

function addText(slide, text, position, style = {}) {
  const fillColor = style.fill || slide.__bgColor || C.pale;
  const shape = slide.shapes.add({
    geometry: "rect",
    position,
    fill: { type: "solid", color: fillColor },
    line: { width: 0, fill: fillColor }
  });
  shape.text = text;
  shape.text.typeface = style.typeface || "Aptos";
  shape.text.fontSize = style.fontSize || 24;
  shape.text.color = style.color || C.ink;
  shape.text.bold = Boolean(style.bold);
  shape.text.alignment = style.alignment || "left";
  shape.text.verticalAlignment = style.verticalAlignment || "top";
  return shape;
}

function addPill(slide, text, left, top, width, color = C.teal) {
  const shape = slide.shapes.add({
    geometry: "roundRect",
    position: { left, top, width, height: 40 },
    fill: { type: "solid", color },
    line: { width: 0, fill: color }
  });
  shape.text = text;
  shape.text.typeface = "Aptos";
  shape.text.fontSize = 17;
  shape.text.color = C.white;
  shape.text.bold = true;
  shape.text.alignment = "center";
  shape.text.verticalAlignment = "middle";
  return shape;
}

function addCard(slide, title, body, left, top, width, height, accent = C.teal) {
  const card = slide.shapes.add({
    geometry: "roundRect",
    position: { left, top, width, height },
    fill: { type: "solid", color: C.white },
    line: { width: 2, fill: C.line }
  });
  addText(slide, title, { left: left + 24, top: top + 22, width: width - 48, height: 34 }, {
    fontSize: 21,
    bold: true,
    color: accent,
    fill: C.white
  });
  addText(slide, body, { left: left + 24, top: top + 78, width: width - 48, height: height - 98 }, {
    fontSize: 19,
    color: C.ink,
    fill: C.white
  });
  return card;
}

function addFooter(slide, n) {
  addText(slide, `AgentProof Health Guardian · ${n}/5`, { left: 52, top: 670, width: 360, height: 24 }, {
    fontSize: 12,
    color: "5B7083"
  });
}

function addHeader(slide, title, n) {
  addText(slide, title, { left: 52, top: 42, width: 930, height: 54 }, {
    fontSize: 36,
    bold: true,
    color: C.navy,
    typeface: "Aptos Display"
  });
  addFooter(slide, n);
}

const presentation = Presentation.create();

// Slide 1
{
  const slide = presentation.slides.add();
  addBg(slide, C.navy);
  slide.shapes.add({
    geometry: "ellipse",
    position: { left: 830, top: 80, width: 520, height: 520 },
    fill: { type: "solid", color: "123B5D" },
    line: { width: 0, fill: "123B5D" }
  });
  addPill(slide, "Health Data · AgentProof · 0G", 76, 86, 300, C.teal);
  addText(slide, "AgentProof\nHealth Guardian", { left: 72, top: 170, width: 760, height: 170 }, {
    fontSize: 62,
    bold: true,
    color: C.white,
    typeface: "Aptos Display"
  });
  addText(slide, "基于 AgentProof 的健康管家 Agent\n验证 Agent 读取了什么、生成了什么、是否越权", { left: 78, top: 382, width: 760, height: 88 }, {
    fontSize: 25,
    color: "DDEFF4"
  });
  addCard(slide, "Demo 重点", "真实 compute 生成脱敏摘要\n真实 0G Storage 保存 proof bundle\n真实 0G Chain 记录 task proof", 858, 180, 318, 260, C.amber);
  slide.speakerNotes.text = "大家好，这个 demo 是基于 AgentProof 的健康管家 Agent。它展示的是：一个健康类 Agent 如何在用户授权范围内读取 mock 健康数据，调用 compute provider 生成脱敏摘要，并把 proof 上传到 0G Storage、把关键 hash 写入 0G Chain。";
}

// Slide 2
{
  const slide = presentation.slides.add();
  addBg(slide);
  addHeader(slide, "为什么健康 Agent 需要可验证？", 2);
  addText(slide, "健康数据属于高度敏感的个人隐私数据。关键问题不是 Agent 能不能生成摘要，而是：", { left: 64, top: 118, width: 1070, height: 60 }, {
    fontSize: 25,
    color: C.ink
  });
  addCard(slide, "读取了什么？", "睡眠、血糖、血压？\n还是完整医院病历？", 70, 220, 330, 210, C.teal);
  addCard(slide, "有没有越权？", "是否遵守用户授权策略\n是否跳过 denied data", 470, 220, 330, 210, C.teal);
  addCard(slide, "如何让第三方验证？", "摘要、日志和链上 proof\n能否独立校验一致", 870, 220, 330, 210, C.teal);
  addText(slide, "与普通健康类 Agent 的区别：AgentProof Health Guardian 不只生成健康摘要，还留下可验证行为记录。", { left: 90, top: 500, width: 1080, height: 54 }, {
    fontSize: 27,
    bold: true,
    color: C.navy,
    alignment: "center"
  });
  slide.speakerNotes.text = "健康数据在个人隐私数据里可能算隐私程度比较高的类型了。我们产品和市面上其他健康类 Agent 最大区别是：当 AI Agent 读取睡眠、血糖、血压这类敏感健康数据，并生成健康摘要时，用户和第三方可以验证它到底读取了什么、有没有越权。";
}

// Slide 3
{
  const slide = presentation.slides.add();
  addBg(slide, "F4FAFB");
  addHeader(slide, "Demo 工作流：从授权到链上 proof", 3);
  const steps = [
    ["1", "授权策略", "允许：睡眠 / 血糖 / 血压\n禁止：完整医院病历"],
    ["2", "读取授权数据", "只读取 allowedData\n拒绝 deniedData"],
    ["3", "Compute 摘要", "OpenAI-compatible provider\n生成脱敏健康摘要"],
    ["4", "日志与 Hash", "permission / data snapshot\nsummary / action log"],
    ["5", "0G Proof", "Storage 上传 proof bundle\nChain 写入 task proof"],
    ["6", "验证", "重算本地 hash\n读取链上 proof"]
  ];
  const startTop = 142;
  const gapX = 34;
  const gapY = 24;
  const width = 360;
  const height = 136;
  steps.forEach((step, i) => {
    const left = 70 + (i % 3) * (width + gapX);
    const top = startTop + Math.floor(i / 3) * (height + gapY);
    const accent = i === 4 ? C.amber : C.teal;
    slide.shapes.add({
      geometry: "roundRect",
      position: { left, top, width, height },
      fill: { type: "solid", color: C.white },
      line: { width: 2, fill: i === 4 ? "F2C46D" : C.line }
    });
    const circle = slide.shapes.add({
      geometry: "ellipse",
      position: { left: left + 18, top: top + 20, width: 42, height: 42 },
      fill: { type: "solid", color: accent },
      line: { width: 0, fill: accent }
    });
    circle.text = step[0];
    circle.text.color = C.white;
    circle.text.fontSize = 20;
    circle.text.bold = true;
    circle.text.alignment = "center";
    circle.text.verticalAlignment = "middle";
    addText(slide, step[1], { left: left + 74, top: top + 22, width: width - 98, height: 34 }, {
      fontSize: 21,
      bold: true,
      color: C.navy
    });
    addText(slide, step[2], { left: left + 74, top: top + 62, width: width - 98, height: 58 }, {
      fontSize: 16,
      color: C.ink
    });
  });
  addText(slide, "上传到 0G 的不是原始健康数据，而是 proof bundle、hash metadata 和可验证引用。", { left: 108, top: 565, width: 1040, height: 50 }, {
    fontSize: 25,
    bold: true,
    color: C.navy,
    alignment: "center"
  });
  slide.speakerNotes.text = "工作流是这样：系统先读取用户授权策略。示例中允许读取睡眠、血糖和血压，不允许读取完整医院病历。Agent 只读取被授权的数据，并调用 OpenAI-compatible compute provider 生成脱敏健康摘要。系统生成 Agent 行为日志，并分别对授权策略、授权健康数据快照、公开摘要和行为日志生成稳定 hash。最后，proof bundle 上传到 0G Storage，关键 hash 写入 0G Chain 的 proof registry。验证脚本会重新计算本地 hash，并读取链上 proof，确认记录和结果没有被篡改。";
}

// Slide 4
{
  const slide = presentation.slides.add();
  addBg(slide);
  addHeader(slide, "下一步：从 demo 到可审计协作网络", 4);
  addCard(slide, "1. Agent 身份验证", "当健康数据流转给医生助理、营养师或保险理赔 Agent 时，需要知道这个 Health Guardian Agent 是谁、是否被用户授权、是否有权限分享摘要。", 70, 150, 350, 330, C.teal);
  addCard(slide, "2. Agent-to-Agent 交互验证", "未来分享给其他 Agent 的应该只是必要内容，而不是所有敏感信息。分享过程也应该形成可验证记录。", 465, 150, 350, 330, C.teal);
  addCard(slide, "3. AI 生成记录", "我们不是证明 AI 建议医学正确，而是证明这份摘要来自某次授权数据快照和某次生成流程，不是凭空编造。", 860, 150, 350, 330, C.amber);
  addText(slide, "目标：让敏感数据场景里的 Agent 协作可授权、可追踪、可验证。", { left: 110, top: 535, width: 1060, height: 48 }, {
    fontSize: 28,
    bold: true,
    color: C.navy,
    alignment: "center"
  });
  slide.speakerNotes.text = "未来除了做成用户友好的 app，我们还会做 Agent 身份验证、Agent-to-Agent 交互验证和 AI 生成记录。重点不是证明 AI 的建议一定医学正确，而是证明：这份摘要确实来自某次授权数据、某个生成流程，而不是 AI 编的。";
}

// Slide 5
{
  const slide = presentation.slides.add();
  addBg(slide, C.navy);
  addText(slide, "长期目标", { left: 72, top: 62, width: 540, height: 70 }, {
    fontSize: 54,
    bold: true,
    color: C.white,
    typeface: "Aptos Display"
  });
  const items = [
    "用户友好的健康管家 app",
    "面向敏感数据场景的可审计 Agent 工作流",
    "可复用的 AgentProof skill / 开发者工具"
  ];
  items.forEach((item, i) => {
    const top = 190 + i * 115;
    const dot = slide.shapes.add({
      geometry: "ellipse",
      position: { left: 104, top: top + 12, width: 36, height: 36 },
      fill: { type: "solid", color: i === 2 ? C.amber : C.teal },
      line: { width: 0, fill: i === 2 ? C.amber : C.teal }
    });
    dot.text = String(i + 1);
    dot.text.color = C.white;
    dot.text.bold = true;
    dot.text.fontSize = 16;
    dot.text.alignment = "center";
    dot.text.verticalAlignment = "middle";
    addText(slide, item, { left: 166, top, width: 870, height: 58 }, {
      fontSize: 31,
      bold: true,
      color: C.white
    });
  });
  addText(slide, "AgentProof Health Guardian", { left: 74, top: 635, width: 500, height: 30 }, {
    fontSize: 17,
    color: "B7DDE8"
  });
  addText(slide, "从健康 demo 开始，走向可验证的敏感数据 Agent 基础设施。", { left: 650, top: 620, width: 500, height: 60 }, {
    fontSize: 24,
    bold: true,
    color: C.mint,
    alignment: "right"
  });
  slide.speakerNotes.text = "我们的长期目标，是不仅做一个用户友好的 app，还会逐步发展成面向敏感数据场景的可审计 Agent 工作流，并进一步抽象成开发者可以接入的 AgentProof skill 或者开发者工具。";
}

(async () => {
  const slides = presentation.slides.items;
  for (let i = 0; i < slides.length; i += 1) {
    const blob = await slides[i].export({ format: "png", scale: 1 });
    await saveBlob(blob, join(PREVIEW_DIR, `slide-${String(i + 1).padStart(2, "0")}.png`));
  }
  const montage = await presentation.export({ format: "png", montage: true, scale: 0.7 });
  await saveBlob(montage, join(PREVIEW_DIR, "montage.png"));
  const pptx = await PresentationFile.exportPptx(presentation);
  await saveBlob(pptx, FINAL_PPTX);
  console.log(FINAL_PPTX);
})();
