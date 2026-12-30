import type { ToolDetails } from "./catalog-details";

/**
 * Long-form copy for the rest of the PDF tools. Written from the engine code:
 * if a tool's behaviour changes, update its text here too.
 */
export const MORE_TOOL_DETAILS: Record<string, ToolDetails> = {
  "split-pdf": {
    seoDescription:
      "Split a PDF into separate one-page files and download them together in a ZIP. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add the PDF you want to split.",
      "Run the tool. Every page is saved as its own PDF.",
      "Download one ZIP file with all the pages, numbered in order.",
    ],
    about: [
      "Split PDF turns every page into a separate PDF. A 12-page file gives you 12 one-page files, named after the original with the page number at the end.",
      "If you only need certain pages, or want a range such as 3 to 7 kept together in one file, use Extract pages instead.",
    ],
    uses: [
      "Separate a batch of scanned receipts or invoices into single files.",
      "Pull apart a pack of signed forms so each can be filed on its own.",
      "Send one page of a long document without sharing the rest.",
    ],
    faq: [
      {
        question: "Can I split a PDF into page ranges?",
        answer:
          "Not here. This tool makes one file per page. Use Extract pages to save a range such as 3-7 as one PDF.",
      },
      {
        question: "Why do I get a ZIP file?",
        answer:
          "A ZIP lets you download every page at once. Open it on your computer or phone to see the separate PDFs.",
      },
      {
        question: "Does splitting reduce the quality?",
        answer: "No. Pages are copied as they are, not turned into images.",
      },
    ],
  },
  "jpg-to-pdf": {
    seoDescription:
      "Turn up to 40 JPG or PNG images into one PDF, in the order you choose. Images stay on your device. Free, with no sign-up.",
    steps: [
      "Add between 1 and 40 JPG or PNG images.",
      "Use the up and down arrows to set the page order.",
      "Convert, then download one PDF with an image on each page.",
    ],
    about: [
      "JPG to PDF puts each image on its own page in a single PDF. Every page is made the same shape as its image, so nothing is cropped or stretched and no white border is added.",
      "Because pages follow the image size, a mix of portrait and landscape photos gives a mix of page shapes. PNG files work too. If your phone saves photos as HEIC, change them to JPG first.",
    ],
    uses: [
      "Turn photos of receipts into one PDF for your bookkeeping.",
      "Send photos of a signed paper form as a single document.",
      "Group site or product photos into one file for a client.",
    ],
    faq: [
      {
        question: "Can I combine several images into one PDF?",
        answer: "Yes. Add up to 40 images and they become one PDF, one image per page.",
      },
      {
        question: "Will the pages be A4?",
        answer:
          "No. Each page matches the size and shape of its image. You can choose A4 when you print.",
      },
      {
        question: "The PDF is too big to email. What can I do?",
        answer: "Run it through Compress PDF and enter the size you need.",
      },
    ],
  },
  "edit-pdf": {
    seoDescription:
      "Click a line of text in your PDF, change the words and download the new copy. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add your PDF and wait for the preview to load.",
      "Click any line to change it, or use Add text to place a new line.",
      "Download the edited PDF.",
    ],
    about: [
      "Edit PDF finds the lines of text on each page and lets you type over them in the preview. It suits small corrections such as a wrong date, name or price.",
      "In the downloaded file, the text is redrawn in a plain Helvetica-style font and a dark colour, and each page is saved as an image. The original fonts and text colours are not kept, and the text can no longer be selected.",
      "Scanned pages have no text to click, but you can still use Add text on them.",
    ],
    uses: [
      "Correct a date, name or typo when the original file is lost.",
      "Update a price or phone number on a simple document.",
      "Add a short line of text to a page.",
    ],
    faq: [
      {
        question: "Will my document keep its fonts?",
        answer:
          "No. Text is redrawn in a plain font, so designed documents will look different. For a close match, edit the original file if you have it.",
      },
      {
        question: "Can I edit a scanned PDF?",
        answer:
          "You cannot change words inside a scan, because it is a picture. You can add new text on top.",
      },
      {
        question: "Can I select the text afterwards?",
        answer:
          "No. Edited pages are saved as images. OCR PDF can add searchable text afterwards.",
      },
    ],
  },
  "pdf-to-jpg": {
    seoDescription:
      "Save every page of a PDF as a JPG image and download them in one ZIP. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add the PDF you want to convert.",
      "Convert. Each page becomes one JPG image.",
      "Download a ZIP with all the images, numbered by page.",
    ],
    about: [
      "PDF to JPG makes a picture of each whole page at twice the normal page size, so text stays clear on screen. An A4 page comes out at about 1,190 by 1,684 pixels.",
      "JPG files are small and open almost anywhere, which makes them good for sharing. For sharp text, logos or line drawings, PDF to PNG gives a cleaner result with larger files.",
    ],
    uses: [
      "Share a page in a chat or on social media.",
      "Put a PDF page into a slide or website that only takes images.",
      "Make a quick preview of a flyer or menu.",
    ],
    faq: [
      {
        question: "Can I convert just one page?",
        answer:
          "The tool converts every page. To get one, use Extract pages first, or take the page you need from the ZIP.",
      },
      {
        question: "Does it pull the photos out of a PDF?",
        answer: "No. It makes an image of each full page, not of the pictures inside it.",
      },
      {
        question: "Should I choose JPG or PNG?",
        answer: "JPG for photos and small files. PNG for sharp text, logos and diagrams.",
      },
    ],
  },
  "pdf-to-png": {
    seoDescription:
      "Save every page of a PDF as a sharp PNG image and download them in one ZIP. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add the PDF you want to convert.",
      "Convert. Each page becomes one PNG image.",
      "Download a ZIP with all the images, numbered by page.",
    ],
    about: [
      "PDF to PNG makes a picture of each page at twice the normal page size. PNG does not throw away detail when saving, so small text and thin lines keep clean edges.",
      "The files are usually bigger than JPG. Pages are saved on a white background, not a transparent one.",
    ],
    uses: [
      "Use a chart, plan or diagram from a PDF in a presentation.",
      "Add a page to a document or web page without blurry text.",
      "Keep a clear image of a certificate or drawing.",
    ],
    faq: [
      {
        question: "Is the background transparent?",
        answer: "No. Every page is saved on white.",
      },
      {
        question: "Why are the files larger than JPG?",
        answer: "PNG keeps all the detail in the image, while JPG drops some to save space.",
      },
      {
        question: "How large are the images?",
        answer: "An A4 page comes out at about 1,190 by 1,684 pixels.",
      },
    ],
  },
  "pdf-to-excel": {
    seoDescription:
      "Move tables and text from a PDF into an Excel file, with one sheet per page. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add the PDF that has the table or figures.",
      "Convert. Columns are worked out from the gaps between the text.",
      "Download an XLSX file with one sheet for each PDF page.",
    ],
    about: [
      "PDF to Excel reads the text on each page and uses the spacing to decide where the columns are. Plain numbers such as 1,200.50 become real numbers, so you can add them up straight away.",
      "Amounts with a currency sign, such as £45.00, stay as text. Clean tables with clear gaps convert best. Merged cells, wrapped lines and tightly packed columns may need tidying, so check the totals against the PDF.",
      "Scanned pages have no text to read. Run them through OCR PDF first, and expect to tidy the columns afterwards.",
    ],
    uses: [
      "Move a price list or stock list into a spreadsheet.",
      "Get figures out of a report to add up or sort.",
      "Copy bank statement lines into your bookkeeping sheet.",
    ],
    faq: [
      {
        question: "Does it keep colours and formulas?",
        answer: "No. You get the text and numbers only. PDFs do not store Excel formulas.",
      },
      {
        question: "Why is everything in one column?",
        answer:
          "The gaps between columns in the PDF were too small to detect. Try Text to Columns in Excel.",
      },
      {
        question: "Does it work on scanned tables?",
        answer: "Not directly. Use OCR PDF first, then check the result carefully.",
      },
    ],
  },
  "pdf-to-powerpoint": {
    seoDescription:
      "Turn each PDF page into a PowerPoint slide, with its text in the speaker notes. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add the PDF you want to present.",
      "Convert. Each page becomes one slide.",
      "Download a PPTX file for PowerPoint, Keynote or Google Slides.",
    ],
    about: [
      "PDF to PowerPoint places a picture of each page on its own slide. The page's text is copied into the speaker notes, up to 4,000 characters a slide, so you can reuse the wording.",
      "The words on the slide are part of the picture and cannot be edited there. Slides are widescreen. Each page keeps its own shape and is centred on the slide, so a portrait A4 page sits in the middle with white space at the sides. PDFs that were made from widescreen slides fill the whole slide.",
    ],
    uses: [
      "Present a deck you only have as a PDF.",
      "Add PDF pages to an existing presentation.",
      "Put notes, arrows or new slides around existing pages.",
    ],
    faq: [
      {
        question: "Can I edit the text on the slides?",
        answer:
          "No. Each slide is a picture. The text is in the speaker notes, where you can copy it.",
      },
      {
        question: "Why is there white space beside my pages?",
        answer:
          "The slides are widescreen. Portrait or square pages keep their shape, so they are centred with space at the sides rather than stretched.",
      },
      {
        question: "Does it open in Google Slides?",
        answer: "Yes. Upload the PPTX file to Google Drive and open it with Google Slides.",
      },
    ],
  },
  "html-to-pdf": {
    seoDescription:
      "Upload an HTML file or paste your markup and save it as an A4 PDF. It runs in your browser, so nothing is uploaded. Free, no sign-up.",
    steps: [
      "Paste your HTML, or add an .html file.",
      "Convert. The page is laid out at A4 width.",
      "Download the PDF.",
    ],
    about: [
      "HTML to PDF lays out your markup like a browser would and saves it on portrait A4 pages. CSS inside your file is used. Simple markup without its own styles gets clean default ones.",
      "Scripts do not run, so content that needs JavaScript will be missing. It cannot open a web address, so paste the page's HTML instead. Pages are saved as images, which means the text cannot be selected and long content may split across a page break.",
    ],
    uses: [
      "Save an HTML email or receipt as a PDF.",
      "Turn a simple HTML report into something you can send.",
      "Check how a print template looks on A4.",
    ],
    faq: [
      {
        question: "Can I convert a website by its URL?",
        answer:
          "No. Paste the HTML or upload the file. For a live page, your browser's Print and Save as PDF option is easier.",
      },
      {
        question: "Why are some images missing?",
        answer:
          "Images saved on your computer or blocked by another website cannot be loaded. Images embedded in the HTML work best.",
      },
      {
        question: "Can I change the page size?",
        answer: "Not yet. The PDF is always portrait A4.",
      },
    ],
  },
  "pdf-to-pdfa": {
    seoDescription:
      "Save a PDF as PDF/A-2b, a format made for long-term storage. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add the PDF you want to archive.",
      "Convert. The archive details are added to a new copy.",
      "Download the PDF/A copy and keep your original.",
    ],
    about: [
      "PDF/A is a type of PDF designed to open the same way years from now. This tool makes a new copy marked as PDF/A-2b and keeps your pages as they are.",
      "PDF/A also expects every font to be stored inside the file. Fonts missing from your original are not added, so such a file may not pass a strict check. If a court, archive or public body needs PDF/A, test the result with a validator such as veraPDF before you send it.",
    ],
    uses: [
      "Keep contracts and records for the long term.",
      "Prepare a document for a system that asks for PDF/A.",
      "Archive finished project files.",
    ],
    faq: [
      {
        question: "Which PDF/A version is it?",
        answer: "PDF/A-2b, which covers how the document looks.",
      },
      {
        question: "Is the result always fully compliant?",
        answer:
          "Not always. It depends on your original, mainly on whether its fonts are embedded. Check it with a validator if compliance matters.",
      },
      {
        question: "Will my pages look different?",
        answer: "No. The pages are copied across unchanged.",
      },
    ],
  },
  "pdf-to-markdown": {
    seoDescription:
      "Turn PDF text into a Markdown file with simple headings, lists and tables. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add the PDF you want to convert.",
      "Convert. Text is read page by page.",
      "Download an .md file for your notes, wiki or code project.",
    ],
    about: [
      "PDF to Markdown reads the text of each page and adds simple Markdown. Each page gets its own heading, short lines in capitals become subheadings, bullet points become lists, and rows with matching columns become tables.",
      "It works from the text alone, so bold, italics, links and images are not carried over. Normal headings that are not in capitals stay as plain lines, and you may want to mark those up yourself.",
    ],
    uses: [
      "Move a PDF into Notion, Obsidian or a wiki.",
      "Put documentation into a Git project.",
      "Get clean text to paste into an AI assistant.",
    ],
    faq: [
      {
        question: "Does it keep images?",
        answer: "No. Only the text is converted.",
      },
      {
        question: "Will tables convert?",
        answer: "Simple tables with clear columns usually do. Complex ones may need tidying.",
      },
      {
        question: "Can I use a scanned PDF?",
        answer: "Run it through OCR PDF first, so there is text to read.",
      },
    ],
  },
  "repair-pdf": {
    seoDescription:
      "Try to recover the readable pages from a PDF that is damaged or will not open. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add the PDF that will not open properly.",
      "Run the repair. Each page is recovered one at a time.",
      "Download the new PDF and compare it with what you expected.",
    ],
    about: [
      "Repair PDF rebuilds your document from every page it can still read and skips pages that are too badly damaged. If the file's structure is broken, it tries to redraw the pages as images instead.",
      "Check the page count afterwards, because skipped pages are left out. A file that was only partly downloaded has lost data that no tool can bring back, so try downloading it again first.",
    ],
    uses: [
      "Open a PDF that shows an error message.",
      "Save what is left of a file from a failing USB stick.",
      "Fix a PDF that a website refuses to accept.",
    ],
    faq: [
      {
        question: "Can every PDF be repaired?",
        answer:
          "No. If none of the pages can be read, the tool tells you and does not create a file.",
      },
      {
        question: "Why can I not select the text any more?",
        answer:
          "The pages were probably recovered as images. OCR PDF can add searchable text.",
      },
      {
        question: "Does it change my original file?",
        answer: "No. You get a new copy and your original stays as it was.",
      },
    ],
  },
  "ocr-pdf": {
    seoDescription:
      "Make a scanned PDF searchable. The text is read in your browser, so your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add your scanned PDF.",
      "Choose the language used in the document.",
      "Run OCR, then download the searchable PDF.",
    ],
    about: [
      "OCR reads the words in a scanned page. This tool keeps the picture of each page and adds the words it finds as hidden text, so you can search the document and copy from it.",
      "The hidden text is not lined up exactly with the picture, so selecting a word with the mouse can be imprecise. Very dense pages may not be captured in full. Clear, straight scans of printed text work best, and handwriting often fails.",
      "It can take a minute or more on long documents. Language data downloads the first time you use a language.",
    ],
    uses: [
      "Search old contracts, letters or statements for a name.",
      "Copy text from a scan without retyping it.",
      "Prepare a scan before using PDF to Word or PDF to Excel.",
    ],
    faq: [
      {
        question: "Which languages can I use?",
        answer:
          "English, Spanish, French, German, Italian and Portuguese. The searchable text uses Western European letters, so languages such as Arabic are not offered.",
      },
      {
        question: "How accurate is it?",
        answer:
          "Good on clean, printed pages. Faint, tilted or handwritten pages give more mistakes, so check anything important.",
      },
      {
        question: "Is my scan uploaded?",
        answer:
          "No. OCR runs in your browser. Only the language data is downloaded to your device.",
      },
    ],
  },
  "remove-pages": {
    seoDescription:
      "Delete pages you do not need from a PDF by typing their numbers. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add your PDF.",
      "Type the pages to delete, for example 2 or 1,3-5.",
      "Download a new PDF without those pages.",
    ],
    about: [
      "Remove pages makes a new copy of your PDF and leaves out the pages you list. Separate numbers with commas and use a dash for a range, so 1,3-5 removes pages 1, 3, 4 and 5.",
      "Use the position of the page in the file, not the number printed on it. These often differ when a document has a cover. At least one page must stay.",
    ],
    uses: [
      "Take out blank pages from a scan.",
      "Drop the cover or adverts before printing.",
      "Leave out internal pages before sending a document to a client.",
    ],
    faq: [
      {
        question: "Can I remove several pages at once?",
        answer: "Yes. Type them all in one go, such as 2,4,7-9.",
      },
      {
        question: "Does it change my original file?",
        answer: "No. You download a new copy and keep the original.",
      },
      {
        question: "I want to keep only a few pages. Is there a quicker way?",
        answer: "Yes. Use Extract pages and type the pages you want to keep.",
      },
    ],
  },
  "extract-pages": {
    seoDescription:
      "Save chosen pages from a PDF as one new file. Type page numbers or a range. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add your PDF.",
      "Type the pages you want, for example 1-3,7.",
      "Download one new PDF with only those pages.",
    ],
    about: [
      "Extract pages copies the pages you choose into one new PDF. Separate numbers with commas and use a dash for a range. The pages are copied as they are, so quality stays the same.",
      "Pages always come out in their original order, even if you type 7,1-3. To change the order, open the result in Organize PDF.",
    ],
    uses: [
      "Send only the signature page of a contract.",
      "Save one chapter from a long manual.",
      "Take a single month out of a yearly statement.",
    ],
    faq: [
      {
        question: "What is the difference between Extract and Split?",
        answer:
          "Extract puts the pages you choose into one PDF. Split makes a separate PDF for every page.",
      },
      {
        question: "Which page numbers should I use?",
        answer:
          "Count from the first page of the file. The numbers printed on the pages may be different.",
      },
      {
        question: "Does the original change?",
        answer: "No. The pages are copied into a new file.",
      },
    ],
  },
  "organize-pdf": {
    seoDescription:
      "Change the page order of a PDF by moving pages up or down, then download the new copy. Files stay on your device. Free, no sign-up.",
    steps: [
      "Add your PDF, then choose Load pages.",
      "Use the arrows to move each page up or down the list.",
      "Download the PDF in its new order.",
    ],
    about: [
      "Organize PDF lists the pages of your file and lets you move them one step at a time. Pages are copied without being changed, so text and image quality stay the same.",
      "The list shows page numbers, so keep the document open beside it if you need to see what is on each page. To delete pages, use Remove pages. To join files, use Merge PDF.",
    ],
    uses: [
      "Fix pages that were scanned in the wrong order.",
      "Move an appendix or summary to the front.",
      "Put a signed page back in its place.",
    ],
    faq: [
      {
        question: "Can I drag pages to move them?",
        answer: "No. Use the up and down arrows beside each page.",
      },
      {
        question: "Can I delete pages here?",
        answer: "No. Use Remove pages for that.",
      },
      {
        question: "Can I mix pages from two PDFs?",
        answer: "Yes. Join them with Merge PDF first, then reorder the merged file here.",
      },
    ],
  },
  "rotate-pdf": {
    seoDescription:
      "Turn sideways or upside-down PDFs the right way up, up to 10 files at once. Files stay on your device. Free, with no sign-up.",
    steps: [
      "Add between 1 and 10 PDF files.",
      "Choose 90, 180 or 270 degrees clockwise.",
      "Download the rotated PDF, or a ZIP if you added several.",
    ],
    about: [
      "Rotate PDF turns every page of the file by the same amount and saves the change, so it opens the right way up for everyone. Quality is not affected.",
      "Choose 90 for a quarter turn clockwise, 180 for upside-down pages, or 270 for a quarter turn anticlockwise. To turn only some pages, take them out with Extract pages, rotate them, then use Merge PDF.",
    ],
    uses: [
      "Fix scans that came out sideways.",
      "Turn upside-down pages the right way up.",
      "Correct a batch of phone scans in one go.",
    ],
    faq: [
      {
        question: "Can I rotate just one page?",
        answer:
          "Not directly. The tool turns every page. Extract that page, rotate it, then merge it back.",
      },
      {
        question: "Will it stay rotated when I send it?",
        answer: "Yes. The rotation is saved in the file.",
      },
      {
        question: "How many files can I rotate at once?",
        answer: "Up to 10. They all turn by the same amount.",
      },
    ],
  },
  "crop-pdf": {
    seoDescription:
      "Trim the margins on every page of a PDF by the amount you choose. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add your PDF.",
      "Enter the margin to trim, in points. 72 points is one inch, or 2.54 cm.",
      "Download the cropped PDF.",
    ],
    about: [
      "Crop PDF trims the same amount from all four sides of every page. It starts at 36 points, which is half an inch, or about 1.3 cm. Try a small number first and adjust it if you need to.",
      "Cropping changes the visible page area. The trimmed content is hidden but can still be inside the file, so do not use it to remove private information.",
    ],
    uses: [
      "Make text larger on a phone or e-reader by cutting wide margins.",
      "Trim dark edges from a scan.",
      "Remove empty space before adding a page to a report.",
    ],
    faq: [
      {
        question: "Can I crop each side by a different amount?",
        answer: "No. The same margin is trimmed from every side and every page.",
      },
      {
        question: "How many points are in a centimetre?",
        answer: "About 28. So 1 cm is 28 points and 2 cm is 57.",
      },
      {
        question: "Is the cropped content deleted?",
        answer: "Not fully. It is hidden from view but may still be in the file.",
      },
    ],
  },
  "flatten-pdf": {
    seoDescription:
      "Lock filled-in PDF form fields so the answers become part of the page. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add your completed PDF form.",
      "Run the tool. A note tells you how many fields were locked.",
      "Download the flattened PDF.",
    ],
    about: [
      "Flatten PDF turns form fields into ordinary page content. The answers stay visible, but nobody can click into the boxes and change them. It can also help when filled-in answers do not show up in print or on another device.",
      "Flattening is not the same as security. Someone with editing software can still change the page. If the PDF has no form fields, the pages stay the same and the tool tells you so.",
    ],
    uses: [
      "Send a completed form without editable fields.",
      "Fix answers that vanish when a form is printed.",
      "Finish a form before merging it with other files.",
    ],
    faq: [
      {
        question: "Can I undo it?",
        answer: "No. Keep a copy of the original form if you may need to change your answers.",
      },
      {
        question: "Does it flatten comments and highlights?",
        answer: "No. It only works on form fields.",
      },
      {
        question: "Can I still select the text?",
        answer: "Yes. Pages are not turned into images.",
      },
    ],
  },
  "grayscale-pdf": {
    seoDescription:
      "Turn a colour PDF into shades of grey, ready for black and white printing. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add your colour PDF.",
      "Convert. Every page is changed to shades of grey.",
      "Download the new PDF.",
    ],
    about: [
      "Grayscale PDF removes the colour from every page, including photos, logos and coloured text. It lets you see how a document looks without colour and stops a printer using colour ink for it.",
      "Each page is saved as an image, so text in the new file cannot be selected or searched. Keep your original for that. A short text document may also become a larger file.",
    ],
    uses: [
      "Print handouts without using colour ink.",
      "Check that a chart is still clear in black and white.",
      "Meet a rule that asks for documents without colour.",
    ],
    faq: [
      {
        question: "Is it pure black and white?",
        answer: "No. It uses shades of grey, so photos and charts stay readable.",
      },
      {
        question: "Can I search the text afterwards?",
        answer: "No. The pages become images. OCR PDF can add searchable text.",
      },
      {
        question: "Can I get the colour back?",
        answer: "Not from the new file, so keep your original.",
      },
    ],
  },
  "page-numbers": {
    seoDescription:
      "Add page numbers such as 1 / 10 to the bottom of every PDF page. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add your PDF.",
      "Run the tool. Every page is numbered from 1.",
      "Download the numbered PDF.",
    ],
    about: [
      "This tool prints the page number and the total, such as 3 / 12, in small grey text at the bottom centre of every page. The rest of the page does not change.",
      "Numbering always starts at 1 on the first page, and the position and style are fixed. If your cover should not be numbered, take it off with Remove pages, number the rest, then join the two with Merge PDF.",
    ],
    uses: [
      "Number a report or bundle before printing.",
      "Give a merged PDF one continuous set of numbers.",
      "Help people find the right page in a meeting.",
    ],
    faq: [
      {
        question: "Can I choose where the number goes?",
        answer: "Not yet. It is always at the bottom centre.",
      },
      {
        question: "Can I start from a different number?",
        answer: "No. The first page is always 1.",
      },
      {
        question: "What if my pages already have numbers?",
        answer:
          "The new ones are added as well and may overlap. Check the bottom of a page before you send it.",
      },
    ],
  },
  watermark: {
    seoDescription:
      "Stamp a word such as DRAFT or CONFIDENTIAL across every PDF page. Your file stays on your device. Free, with no sign-up.",
    steps: [
      "Add your PDF.",
      "Type your watermark text, or keep CONFIDENTIAL.",
      "Download the PDF with the text on every page.",
    ],
    about: [
      "Watermark prints your text diagonally across each page in light, see-through grey, so the document can still be read. The size and position are set for you. Short text of one or two words fits best.",
      "A watermark tells people how to treat a document, but it does not stop copying or editing. To control who can open the file, add a password with Protect PDF.",
    ],
    uses: [
      "Mark a quote or contract as DRAFT.",
      "Label a finished invoice as PAID or COPY.",
      "Show a client a sample with your business name on it.",
    ],
    faq: [
      {
        question: "Can I use my logo?",
        answer: "Not yet. The watermark is text only.",
      },
      {
        question: "Can I mark only some pages?",
        answer: "No. It goes on every page.",
      },
      {
        question: "Can someone remove it?",
        answer:
          "Yes, with the right software. Treat it as a label, not as protection.",
      },
    ],
  },
  "pdf-forms": {
    seoDescription:
      "Add your name, email and date to a PDF form in one step. Your details stay on your device. Free, with no sign-up.",
    steps: [
      "Add your PDF form.",
      "Enter your name, email and date.",
      "Download the completed PDF.",
    ],
    about: [
      "PDF Forms looks for text boxes with name, email or date in their field names and fills them with your details. It then locks the form, so the answers become part of the page.",
      "It fills only those three details. Tick boxes, dropdowns and other questions are left as they are and are locked too, so complete those in a PDF reader first. If the PDF has no form fields, a small box with your details is added at the bottom of the last page.",
    ],
    uses: [
      "Fill in a simple sign-up or consent form.",
      "Add your contact details to a document with no form fields.",
      "Complete a short form on your phone.",
    ],
    faq: [
      {
        question: "Can it fill every question on a form?",
        answer:
          "No. It fills name, email and date. For longer forms, use a PDF reader or type onto the page with Edit PDF.",
      },
      {
        question: "Why was my name not added?",
        answer:
          "The form probably uses a different internal name for that box. Edit PDF lets you type it in yourself.",
      },
      {
        question: "Are my details stored?",
        answer: "No. They are used in your browser and are not uploaded.",
      },
    ],
  },
  "unlock-pdf": {
    seoDescription:
      "Remove the password from a PDF when you know it, and save a copy that opens freely. Your file stays on your device. Free, no sign-up.",
    steps: [
      "Add the password-protected PDF.",
      "Type its current password.",
      "Download a copy that opens without a password.",
    ],
    about: [
      "Unlock PDF opens your file with the password you enter and saves a copy without it. The pages do not change, and your file and password both stay on your device.",
      "You need to know the password. The tool does not guess or break passwords, so if you have forgotten it, ask whoever sent you the file. Only unlock documents you have the right to use.",
    ],
    uses: [
      "Stop typing a password every time you open a statement.",
      "Prepare a payslip or statement for your accountant.",
      "Unlock a file so it can be merged or compressed.",
    ],
    faq: [
      {
        question: "Can you unlock a PDF without the password?",
        answer: "No. You must enter the correct password.",
      },
      {
        question: "Is my password sent anywhere?",
        answer: "No. It is only used in your browser to open the file.",
      },
      {
        question: "Does the original stay locked?",
        answer: "Yes. You get a new unlocked copy. Store it somewhere safe.",
      },
    ],
  },
  "protect-pdf": {
    seoDescription:
      "Add a password to a PDF so only people who know it can open the file. It never leaves your device. Free, with no sign-up.",
    steps: [
      "Add the PDF you want to protect.",
      "Type a password of at least 4 characters. Longer is safer.",
      "Download the protected copy and test it before you send it.",
    ],
    about: [
      "Protect PDF encrypts your document, so a PDF reader asks for the password before showing it. The encryption happens in your browser, and neither the file nor the password is sent to SterlingSend.",
      "We cannot recover a lost password, so keep your original file and write the password down somewhere safe. A mix of several words is harder to guess than a short code. Share it separately, for example by phone, not in the same email as the PDF.",
    ],
    uses: [
      "Email payslips, contracts or medical letters more safely.",
      "Share accounts or bank details with your accountant.",
      "Protect files kept on a shared computer.",
    ],
    faq: [
      {
        question: "What if I forget the password?",
        answer: "We cannot reset or recover it. Go back to your original, unprotected file.",
      },
      {
        question: "Can I allow opening but block printing?",
        answer: "No. The tool sets one password for opening the file.",
      },
      {
        question: "How do I remove the password later?",
        answer: "Use Unlock PDF with the same password.",
      },
    ],
  },
  "redact-pdf": {
    seoDescription:
      "Black out the top, middle or bottom of every PDF page and remove the text underneath. Your file stays on your device. Free, no sign-up.",
    steps: [
      "Add your PDF.",
      "Choose the top, middle or bottom of the page.",
      "Download the PDF, then check every page before you share it.",
    ],
    about: [
      "Redact PDF draws a solid black box across one part of every page. You choose the top, middle or bottom, and the box covers about a fifth of the page height.",
      "The covered words are removed, not just hidden. Each page is saved as a flat image with the box burned in, so the text underneath cannot be copied, searched or uncovered.",
      "Because the pages become images, no text in the new file can be selected or searched, including the parts you did not cover. Keep your original, and run the result through OCR PDF if you need searchable text again.",
    ],
    uses: [
      "Cover a header or footer that repeats on every page.",
      "Hide an address block on a printed copy.",
      "Prepare a sample document for a presentation.",
    ],
    faq: [
      {
        question: "Is the covered text deleted?",
        answer:
          "Yes. Each page is saved as an image, so the covered words are no longer in the file. Check every page before you share it.",
      },
      {
        question: "Can I draw a box around certain words?",
        answer: "Not yet. You can only choose the top, middle or bottom of the page.",
      },
      {
        question: "Can I cover only one page?",
        answer:
          "Not directly, because it covers every page. Use Extract pages first, then merge the files again.",
      },
    ],
  },
  "compare-pdf": {
    seoDescription:
      "Compare two PDFs and get a report showing which pages have different text. Files stay on your device. Free, with no sign-up.",
    steps: [
      "Add the two PDFs. The first is file A and the second is file B.",
      "Run the comparison.",
      "Download a PDF report with a summary and the pages side by side.",
    ],
    about: [
      "Compare PDF checks the text of both files page by page. The report starts with a summary of the pages that match and the ones that differ, with up to 12 words found only in each version.",
      "After that, the first 10 pages are shown next to each other. Changes are not highlighted on the pages, so use the summary to see where to look. The summary fits on one page, so in long documents the last pages may not be listed.",
      "It compares text only. Scans need OCR PDF first, and if a paragraph moves to another page, both pages will show as different.",
    ],
    uses: [
      "Check what changed in a new version of a contract.",
      "Compare a revised quote with the first one.",
      "Confirm that two copies of a document say the same thing.",
    ],
    faq: [
      {
        question: "Does it find changed images?",
        answer:
          "No. Only text is compared, though you can look for image changes in the side-by-side pages.",
      },
      {
        question: "Are the changes highlighted?",
        answer: "Not on the pages. The summary lists the words that differ.",
      },
      {
        question: "Is there a page limit?",
        answer:
          "The side-by-side view covers the first 10 pages, and the summary is limited to one page.",
      },
    ],
  },
  "translate-pdf": {
    seoDescription:
      "Translate the text of an English PDF into 10 languages and download a new PDF. Text is sent to a translation service. Free, no sign-up.",
    steps: [
      "Add your English PDF and choose the language you want.",
      "Tick the box to agree that the text is sent to a translation service.",
      "Translate, then download the new PDF.",
    ],
    about: [
      "Translate PDF takes the text from an English document and translates it into Spanish, French, German, Italian, Portuguese, Arabic, Hindi, Simplified Chinese, Japanese or Korean.",
      "You get a plain document with the translated text. The original layout, images and tables are not kept, and the new pages are images, so the text cannot be selected. If the translation service is busy, some parts can stay in English.",
      "This is the one tool here that sends your text outside your browser. Do not use it for confidential documents. It is machine translation, so ask a qualified translator for anything legal, medical or official.",
    ],
    uses: [
      "Understand the main points of a letter or guide.",
      "Give someone a rough version in their own language.",
      "Prepare a first draft for a translator to correct.",
    ],
    faq: [
      {
        question: "Can I translate into English?",
        answer: "Not yet. The tool translates from English into 10 other languages.",
      },
      {
        question: "Is my document private?",
        answer:
          "The text is sent to an outside translation service, so avoid private or confidential files. The PDF itself is not stored by SterlingSend.",
      },
      {
        question: "Can I use it for official documents?",
        answer:
          "No. Visa, court and similar applications often ask for a certified translation, so check what they need.",
      },
    ],
  },
};
