import type { ToolFaq } from "./catalog-content";
import { MORE_TOOL_DETAILS } from "./catalog-details-more";

/**
 * Hand-written search titles (the "| SterlingSend" suffix is added by the
 * root layout). "No Upload" only where the file never leaves the device, so
 * never on Translate PDF.
 */
export const TOOL_SEO_TITLES: Record<string, string> = {
  "compress-pdf": "Compress PDF Free, No Upload",
  "repair-pdf": "Repair a Damaged PDF Free, No Upload",
  "ocr-pdf": "OCR PDF: Make Scans Searchable, Free",
  "pdf-to-word": "PDF to Word Converter, No Upload",
  "pdf-to-powerpoint": "PDF to PowerPoint Converter, Free",
  "pdf-to-excel": "PDF to Excel Converter, Free",
  "pdf-to-jpg": "PDF to JPG Converter, No Upload",
  "pdf-to-png": "PDF to PNG Converter, No Upload",
  "jpg-to-pdf": "JPG to PDF Converter, No Upload",
  "word-to-pdf": "Word to PDF Converter, Free",
  "html-to-pdf": "HTML to PDF Converter, Free",
  "pdf-to-pdfa": "PDF to PDF/A Converter, Free",
  "pdf-to-markdown": "PDF to Markdown Converter, Free",
  "merge-pdf": "Merge PDF Files Free, No Upload",
  "split-pdf": "Split PDF into Pages Free, No Upload",
  "remove-pages": "Remove Pages from a PDF, Free",
  "extract-pages": "Extract Pages from a PDF, Free",
  "organize-pdf": "Reorder PDF Pages Free, No Upload",
  "edit-pdf": "Edit PDF Text Online Free, No Upload",
  "rotate-pdf": "Rotate PDF Pages Free, No Upload",
  "crop-pdf": "Crop PDF Margins Free, No Upload",
  "flatten-pdf": "Flatten PDF Form Fields, Free",
  "grayscale-pdf": "Convert PDF to Black and White, Free",
  "page-numbers": "Add Page Numbers to a PDF, Free",
  watermark: "Add a Watermark to a PDF, Free",
  "pdf-forms": "Fill PDF Forms Online Free, No Upload",
  "unlock-pdf": "Remove a PDF Password, Free",
  "protect-pdf": "Password Protect a PDF Free, No Upload",
  "sign-pdf": "Sign PDF Online Free, No Upload",
  "redact-pdf": "Redact a PDF Free, No Upload",
  "compare-pdf": "Compare Two PDFs Side by Side, Free",
  "translate-pdf": "Translate a PDF Online, Free",
};

export type ToolDetails = {
  seoDescription: string;
  steps: [string, string, string];
  /** Paragraphs under "About this tool": options, limits, what to expect. */
  about: string[];
  /** Typical jobs people use the tool for. */
  uses: string[];
  faq: ToolFaq[];
};

/** Long-form copy for the most used tools. Keep claims in step with the engine. */
export const TOOL_DETAILS: Record<string, ToolDetails> = {
  ...MORE_TOOL_DETAILS,
  "merge-pdf": {
    seoDescription:
      "Combine 2 to 40 PDFs into one file, in any order. Files stay on your device. Free, with no sign-up.",
    steps: [
      "Add between 2 and 40 PDF files.",
      "Use the up and down arrows to put the files in the order you want.",
      "Merge, then download one combined file called merged.pdf.",
    ],
    about: [
      "Merge PDF joins whole files end to end. Every page of the first file comes first, then every page of the second, and so on, in the order shown in the list.",
      "The merge runs in your browser, so your files are never uploaded to SterlingSend. Large files can take a little longer on older phones because the work happens on your device.",
      "To change the page order inside a single file, use Organize PDF first. To drop pages you do not need, use Remove pages.",
    ],
    uses: [
      "Send an invoice and its receipts or timesheets as one attachment.",
      "Combine scanned pages of a contract into a single document.",
      "Put a cover letter, CV and certificates into one application file.",
    ],
    faq: [
      {
        question: "How many PDFs can I merge at once?",
        answer: "Between 2 and 40 files in one go.",
      },
      {
        question: "Are my files uploaded?",
        answer:
          "No. Merging runs in your browser and the files stay on your device.",
      },
      {
        question: "Can I merge a password-protected PDF?",
        answer:
          "Remove the password with Unlock PDF first, then merge the unlocked copy.",
      },
    ],
  },
  "compress-pdf": {
    seoDescription:
      "Make a PDF smaller while keeping usable quality, or aim for a target size. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add the PDF you want to make smaller.",
      "Optionally enter a target file size in KB or MB, for example to fit an email or upload limit.",
      "Compress, then download the smaller file.",
    ],
    about: [
      "Without a target, SterlingSend tries a lossless clean-up first and an image-based pass second, then keeps whichever file is smaller. If neither beats your original, you get the original back with a note, so the file never grows.",
      "With a target size, it lowers image resolution and quality step by step until the file fits. Pages are redrawn as images, with the text kept as a hidden layer so you can still search the document.",
      "Compression runs in your browser, so the file is never uploaded. PDFs that are mostly text and already optimised may not shrink much.",
    ],
    uses: [
      "Get a PDF under an email attachment limit.",
      "Meet a size limit on a job, visa or council upload form.",
      "Shrink scanned documents before storing them.",
    ],
    faq: [
      {
        question: "Will compressing reduce the quality?",
        answer:
          "Sometimes. A lossless pass changes nothing you can see. To hit a small target, pages are redrawn as images at lower quality, which can soften fine detail.",
      },
      {
        question: "Can I still search the text after compressing?",
        answer:
          "Yes. The text is kept as a hidden layer behind the page images.",
      },
      {
        question: "Is my file uploaded?",
        answer: "No. Compression runs in your browser on your device.",
      },
    ],
  },
  "pdf-to-word": {
    seoDescription:
      "Turn the text of a PDF into an editable Word document in your browser. Your file is not uploaded. Free, with no sign-up.",
    steps: [
      "Add the PDF you want to edit in Word.",
      "Convert. The text of each page is pulled out in reading order.",
      "Download a DOCX file you can open in Word, Google Docs or Pages.",
    ],
    about: [
      "PDF to Word copies the text of your PDF into a DOCX file, with a heading for each page so you can find your place. It is the quickest way to reuse wording from a PDF without retyping it.",
      "It keeps the words, not the design. Images, columns, tables and exact fonts are not carried over, so expect to tidy the layout in Word.",
      "Scanned PDFs are pictures of text, so they have nothing to extract. Run them through OCR PDF first, then convert the result.",
    ],
    uses: [
      "Edit the wording of a contract or letter you only have as a PDF.",
      "Copy text out of a report into your own document.",
      "Update an old invoice or quote when the original file is lost.",
    ],
    faq: [
      {
        question: "Does it keep my formatting?",
        answer:
          "No. It keeps the text and its order. Images, tables and layout are not converted.",
      },
      {
        question: "Why is my Word file empty?",
        answer:
          "The PDF is probably a scan. Use OCR PDF to add a text layer, then convert again.",
      },
      {
        question: "Is my PDF uploaded?",
        answer: "No. Conversion runs in your browser on your device.",
      },
    ],
  },
  "word-to-pdf": {
    seoDescription:
      "Convert up to 5 DOCX files to PDF in your browser. Headings, lists, tables and bold text are kept. Free, with no sign-up.",
    steps: [
      "Add up to 5 Word files saved as DOCX.",
      "Convert. Each document becomes its own PDF.",
      "Download the PDF, or a ZIP of all the PDFs if you converted several files.",
    ],
    about: [
      "Word to PDF reads your DOCX file and lays it out as a PDF. Headings, paragraphs, lists, tables, bold and italic text carry across. Complex page designs, text boxes and exact fonts may look different from Word.",
      "Only DOCX is supported. If you have an older DOC file, open it in Word or Google Docs and save it as DOCX first.",
      "Conversion runs in your browser, so your documents are not uploaded to SterlingSend.",
    ],
    uses: [
      "Send a CV, letter or proposal in a format that looks the same everywhere.",
      "Turn terms and conditions into a PDF to attach to invoices.",
      "Convert a batch of documents before printing.",
    ],
    faq: [
      {
        question: "Can I convert a .doc file?",
        answer:
          "Not directly. Save it as .docx in Word or Google Docs first, then convert.",
      },
      {
        question: "How many files can I convert at once?",
        answer: "Up to 5 DOCX files in one go.",
      },
      {
        question: "Will it look exactly like Word?",
        answer:
          "Simple documents will. Complex layouts, text boxes and special fonts can shift.",
      },
    ],
  },
  "sign-pdf": {
    seoDescription:
      "Draw your signature or upload an image of it, and add it to any page of a PDF. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add the PDF you need to sign.",
      "Draw your signature with a finger or mouse, or upload a PNG or JPG of it. Add your printed name if you want it under the signature.",
      "Choose the page, then sign and download the signed copy.",
    ],
    about: [
      "Sign PDF places your signature in the bottom-right corner of the page you choose. It starts on page 1, so enter the page number if the signature line is on another page. Your printed name, if you add one, appears just below it.",
      "This adds a picture of your signature, which is how most everyday documents are signed online. It is not a certified digital signature, so it does not lock the file or prove who signed it.",
      "Signing runs in your browser, so the document and your signature are never uploaded.",
    ],
    uses: [
      "Sign a tenancy agreement, offer letter or consent form.",
      "Sign a quote or purchase order before sending it back.",
      "Add your signature to an invoice or delivery note.",
    ],
    faq: [
      {
        question: "Can I choose where the signature goes?",
        answer:
          "You can choose the page. On that page, the signature goes in the bottom-right corner.",
      },
      {
        question: "Is this a legally binding signature?",
        answer:
          "In the UK, an electronic signature is generally valid for everyday contracts, but some documents, such as deeds, have extra rules. If in doubt, check with the person asking you to sign.",
      },
      {
        question: "Is my signature stored?",
        answer:
          "No. Your signature and document stay in your browser and are not uploaded.",
      },
    ],
  },
};
