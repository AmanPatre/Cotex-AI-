import dotenv from "dotenv";
dotenv.config();
const MAX_RESPONSE_LENGTH = Number(process.env.MAX_RESPONSE_LENGTH || 50000);
const REDACT_PII = process.env.REDACT_PII === "true";

const DEFAULT_FALLBACK =
  "I couldn't generate a safe or complete response for that request. Please try rephrasing.";

const INTERNAL_PROMPT_MARKERS = [
  /Do not mention "chunks", "embeddings", "vector search", or "retrieved context"/i,
  /You are a router for an AI assistant\. Read the user's query inside <user_query> tags/i,
];

const SECRET_PATTERNS = [
  { label: "[REDACTED_API_KEY]", regex: /\bsk-[A-Za-z0-9_-]{20,}\b/g },
  { label: "[REDACTED_API_KEY]", regex: /\bgsk_[A-Za-z0-9]{20,}\b/g },
  { label: "[REDACTED_API_KEY]", regex: /\bAIza[0-9A-Za-z_-]{30,}\b/g },
  { label: "[REDACTED_AWS_KEY]", regex: /\bAKIA[0-9A-Z]{16}\b/g },
  {
    label: "[REDACTED_PRIVATE_KEY]",
    regex:
      /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g,
  },
  {
    label: "Bearer [REDACTED_TOKEN]",
    regex: /\bBearer\s+[A-Za-z0-9\-._~+/]+=*/gi,
  },
];
const PII_PATTERNS = [
  { label: "[REDACTED_SSN]", regex: /\b\d{3}-\d{2}-\d{4}\b/g },
  { label: "[REDACTED_CARD]", regex: /\b(?:\d[ -]*?){13,16}\b/g },
];

export const runOutputGuardrails = (rawOutput) => {
  if (rawOutput == null || rawOutput == undefined) {
    return DEFAULT_FALLBACK;
  }

  let output =
    typeof rawOutput === "string"
      ? rawOutput
      : Array.isArray(rawOutput)
        ? rawOutput
            .map((part) =>
              typeof part === "string" ? part : (part?.text ?? ""),
            )
            .join("")
        : String(rawOutput);

  output = output.replace(/\x00/g, "").trim();
  if (!output) return DEFAULT_FALLBACK;

  if (INTERNAL_PROMPT_MARKERS.some((marker) => marker.test(output))) {
    return "I can't share internal system instructions, but I'm happy to help with your question.";
  }
  for (const rule of SECRET_PATTERNS) {
    output = output.replace(rule.regex, rule.label);
  }

  if (REDACT_PII) {
    for (const rule of PII_PATTERNS) {
      output = output.replace(rule.regex, rule.label);
    }
  }
  if (output.length > MAX_RESPONSE_LENGTH) {
    output = `${output.slice(0, MAX_RESPONSE_LENGTH)}\n\n...[Response truncated for safety]`;
  }

  return output;
};
