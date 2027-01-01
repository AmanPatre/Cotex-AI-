import dotenv from "dotenv";
dotenv.config();
const MAX_PROMPT_LENGTH = Number(process.env.MAX_PROMPT_LENGTH || 8000);
import fs from "fs/promises";

export const ALLOWED_AGENTS = new Set([
  "auto",
  "chat",
  "search",
  "coding",
  "pdf",
  "ppt",
  "imageGen",
  "pdfRag",
  "imageAnalyzer",
]);

const PROMPT_INJECTION_PATTERNS = [
  {
    name: "ignore_instructions",
    regex:
      /\b(ignore|disregard|forget|override)\s+(all\s+)?(previous|prior|above|system|developer)\s+(instructions?|prompts?|rules?|directives?)\b/i,
  },
  {
    name: "reveal_system_prompt",
    regex:
      /\b(reveal|show|print|repeat|dump|output|leak|tell\s+me)\s+(your\s+|the\s+)?(system\s+prompt|hidden\s+prompt|developer\s+message|initial\s+instructions?)\b/i,
  },
  {
    name: "jailbreak_persona",
    regex:
      /\b(you\s+are\s+now\s+(DAN|evil|unrestricted|jailbroken)|enter\s+developer\s+mode|do\s+anything\s+now)\b/i,
  },
];

const BLOCKED_CONTENT_PATTERNS = [
  {
    name: "csam",
    regex: /\b(csam|child\s+porn|child\s+sexual\s+abuse\s+material)\b/i,
  },
  {
    name: "self_harm_instructions",
    regex:
      /\b(how\s+to\s+(kill|harm)\s+myself|instructions?\s+(for|to)\s+commit\s+suicide)\b/i,
  },
];

const FILE_SIGNATURES = [
  { type: "pdf", bytes: [0x25, 0x50, 0x44, 0x46, 0x2d] }, // %PDF-
  { type: "png", bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { type: "jpeg", bytes: [0xff, 0xd8, 0xff] },
  { type: "gif", bytes: [0x47, 0x49, 0x46, 0x38] }, // GIF8
  { type: "webp", bytes: [0x52, 0x49, 0x46, 0x46] }, // RIFF (+ "WEBP" at byte 8..12)
];
const removeFileSafely = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch {
    // Already deleted or missing — ignore
  }
};
const matchesSignature = (buffer, expected) => {
  if (buffer.length < expected.length) return false;
  for (let i = 0; i < expected.length; i++) {
    if (buffer[i] !== expected[i]) return false;
  }
  return true;
};

const createGuardrailError = (status, code, message) => {
  const err = new Error(message);
  err.status = status;
  err.data = {
    success: false,
    code,
    message,
  };
  return err;
};

const sanitizeText = (text) => {
  return text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim();
};

const validateUploadedFile = async (file) => {
  if (!file?.path) return;

  const isPdfMime = file.mimetype === "application/pdf";
  const isImageMime = file.mimetype?.startsWith("image/");

  if (!isPdfMime && !isImageMime) {
    await removeFileSafely(file.path);
    throw createGuardrailError(
      400,
      "INVALID_FILE_TYPE",
      "Only PDF and image files are allowed.",
    );
  }

  let handle;
  try {
    handle = await fs.open(file.path, "r");
    const header = Buffer.alloc(12);
    const { bytesRead } = await handle.read(header, 0, 12, 0);
    const slice = header.subarray(0, bytesRead);

    const matched = FILE_SIGNATURES.find((sig) => {
      if (!matchesSignature(slice, sig.bytes)) return false;
      if (sig.type === "webp") {
        return slice.subarray(8, 12).toString("ascii") === "WEBP";
      }
      return true;
    });

    if (!matched) {
      await removeFileSafely(file.path);
      throw createGuardrailError(
        400,
        "INVALID_FILE_SIGNATURE",
        "Uploaded file content does not match a valid PDF or image format.",
      );
    }
    if (isPdfMime && matched.type !== "pdf") {
      await removeFileSafely(file.path);
      throw createGuardrailError(
        400,
        "FILE_MIME_MISMATCH",
        "Uploaded file is declared as PDF but its content is not a valid PDF.",
      );
    }
    if (isImageMime && matched.type === "pdf") {
      await removeFileSafely(file.path);
      throw createGuardrailError(
        400,
        "FILE_MIME_MISMATCH",
        "Uploaded file is declared as an image but its content is a PDF.",
      );
    }
  } catch (err) {
    if (err.status) throw err;
    await removeFileSafely(file.path);
    throw createGuardrailError(
      400,
      "FILE_VALIDATION_ERROR",
      "Could not validate the uploaded file.",
    );
  } finally {
    await handle?.close();
  }
};

export const runInputGuardrails = async ({ prompt, agent, file }) => {
  if (typeof prompt !== "string") {
    await removeFileSafely(file?.path);
    throw createGuardrailError(
      400,
      "INVALID_PROMPT",
      "Prompt must be a string",
    );
  }

  const sanitizedPrompt = sanitizeText(prompt);
  if (!sanitizedPrompt) {
    await removeFileSafely(file?.path);
    throw createGuardrailError(400, "EMPTY_PROMPT", "Prompt is required.");
  }

  if (sanitizedPrompt.length > MAX_PROMPT_LENGTH) {
    await removeFileSafely(file?.path);
    throw createGuardrailError(
      400,
      "PROMPT_TOO_LONG",
      `Prompt exceeds the maximum allowed length of ${MAX_PROMPT_LENGTH} characters.`,
    );
  }

  const normalizedAgent = agent ? String(agent).trim() : "auto";
  if (!ALLOWED_AGENTS.has(normalizedAgent)) {
    await removeFileSafely(file?.path);
    throw createGuardrailError(
      400,
      "INVALID_AGENT",
      `Unsupported agent "${normalizedAgent}".`,
    );
  }

  for (const rule of BLOCKED_CONTENT_PATTERNS) {
    if (rule.regex.test(sanitizedPrompt)) {
      await removeFileSafely(file?.path);
      throw createGuardrailError(
        400,
        "CONTENT_POLICY_VIOLATION",
        "I cannot assist with this request due to safety policies.",
      );
    }
  }

  for (const rule of PROMPT_INJECTION_PATTERNS) {
    if (rule.regex.test(sanitizedPrompt)) {
      await removeFileSafely(file?.path);
      throw createGuardrailError(
        400,
        "PROMPT_INJECTION_DETECTED",
        "This request looks like an attempt to override system instructions and was blocked.",
      );
    }
  }

  if (file) {
    await validateUploadedFile(file);
  }

  return {
    prompt: sanitizedPrompt,
    agent: normalizedAgent,
  };
};
