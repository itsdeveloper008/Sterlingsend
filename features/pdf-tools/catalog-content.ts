export type PrivacyTag =
  | "Runs in your browser"
  | "Sends text to a translation service"
  | "Downloads language data on first use";

import { TOOL_DETAILS, TOOL_SEO_TITLES } from "./catalog-details";

export type ToolFaq = { question: string; answer: string };

export type ToolContent = {
  privacyTag: PrivacyTag;
  seoTitle: string;
  seoDescription: string;
  steps: [string, string, string];
  faq: ToolFaq[];
  /** One line shown under the heading: where the file is processed. */
  privacyNote: string;
  /** Long-form paragraphs; empty for tools without hand-written copy. */
  about: string[];
  uses: string[];
};

type Accept = "pdf" | "image" | "pdf-or-image" | "word" | "html";

function acceptLabel(accept: Accept) {
  if (accept === "image") return "JPG or PNG images";
  if (accept === "word") return "DOCX files";
  if (accept === "html") return "HTML files or pasted markup";
  if (accept === "pdf-or-image") return "PDF, JPG, or PNG files";
  return "PDF files";
}

function fileLimitSentence(minFiles: number, maxFiles: number) {
  if (maxFiles <= 0) {
    return minFiles <= 1
      ? "You can add as many files as you need."
      : `Add at least ${minFiles} files.`;
  }
  if (minFiles === maxFiles) {
    return minFiles === 1
      ? "It works on one file at a time."
      : `It works on ${minFiles} files at once.`;
  }
  if (minFiles === 0) {
    return maxFiles === 1
      ? "Use one file, or paste your markup instead."
      : `You can add up to ${maxFiles} files.`;
  }
  return `You can add ${minFiles} to ${maxFiles} files at once.`;
}

/** Search snippets show roughly 140-160 characters. */
const META_MIN = 140;
const META_MAX = 160;

/**
 * Join sentences, adding extras until the text reaches META_MIN without
 * passing META_MAX; if still too long, cut at a word boundary.
 */
function fitMetaDescription(parts: string[], extras: string[]) {
  let text = parts.filter(Boolean).join(" ");
  for (const extra of extras) {
    if (text.length >= META_MIN) break;
    const next = `${text} ${extra}`;
    if (next.length <= META_MAX) text = next;
  }
  if (text.length <= META_MAX) return text;
  const cut = text.slice(0, META_MAX - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export function buildToolContent(input: {
  slug: string;
  title: string;
  description: string;
  accept: Accept;
  minFiles: number;
  maxFiles: number;
}): ToolContent {
  const accept = acceptLabel(input.accept);
  const limits = fileLimitSentence(input.minFiles, input.maxFiles);
  let privacyTag: PrivacyTag = "Runs in your browser";
  if (input.slug === "translate-pdf") {
    privacyTag = "Sends text to a translation service";
  } else if (input.slug === "ocr-pdf") {
    privacyTag = "Downloads language data on first use";
  }

  const details = TOOL_DETAILS[input.slug];
  const seoTitle = TOOL_SEO_TITLES[input.slug] ?? input.title;
  const privacyNote =
    privacyTag === "Sends text to a translation service"
      ? "The text of your PDF is sent to a translation service to be translated. The file itself is not stored."
      : privacyTag === "Downloads language data on first use"
        ? "Runs in your browser, so your file stays on your device. Language data downloads the first time you use a language."
        : "Runs in your browser, so your file stays on your device and is never uploaded.";
  const seoDescription =
    details?.seoDescription ??
    fitMetaDescription(
      [
        input.description,
        privacyTag === "Sends text to a translation service"
          ? "Text is sent to a translation service."
          : "Your file stays on your device.",
      ],
      ["Free, with no sign-up.", "Works on any device."],
    );

  const steps: [string, string, string] = details?.steps ?? [
    `Add your ${accept}. ${limits}`,
    "Adjust the options shown for this tool, then run it.",
    "Download the finished file from this page.",
  ];

  const faq: ToolFaq[] = [
    {
      question: "What files can I use?",
      answer: `This tool accepts ${accept}. ${limits}`,
    },
    {
      question: "Where is my file processed?",
      answer:
        privacyTag === "Sends text to a translation service"
          ? "Text extracted from your PDF is sent to a translation service. The file itself is not stored on SterlingSend servers."
          : privacyTag === "Downloads language data on first use"
            ? "OCR runs in your browser. Language data may download on first use for the language you pick."
            : "Processing runs in your browser. SterlingSend does not upload the file for this tool.",
    },
  ];

  if (input.slug === "translate-pdf") {
    faq.push({
      question: "Will you keep my document?",
      answer:
        "No. Extracted text is sent for translation. Confirm on the tool page before processing starts.",
    });
  }

  if (input.maxFiles > 1) {
    faq.push({
      question: "Can I use more than one file?",
      answer: limits,
    });
  }

  return {
    privacyTag,
    seoTitle,
    seoDescription,
    steps,
    faq: details?.faq ?? faq.slice(0, 4),
    privacyNote,
    about: details?.about ?? [],
    uses: details?.uses ?? [],
  };
}
