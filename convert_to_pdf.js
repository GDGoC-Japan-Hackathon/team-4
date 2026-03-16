import puppeteer from 'puppeteer';
import PDFMerger from 'pdf-merger-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const browser = await puppeteer.launch();
  const pdfPaths = [];

  for (let i = 0; i <= 6; i++) {
    const htmlFile = `pitchdeck/${i}.html`;
    if (fs.existsSync(htmlFile)) {
      console.log(`Converting ${htmlFile}...`);
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 720 });
      await page.goto(`file://${path.resolve(htmlFile)}`, { waitUntil: 'networkidle2', timeout: 30000 });
      await delay(2000);
      const pdfPath = `pitchdeck_${i}.pdf`;
      await page.pdf({
        path: pdfPath,
        width: '1280px',
        height: '720px',
        margin: { top: '0', right: '0', bottom: '0', left: '0' },
        printBackground: true,
        preferCSSPageSize: false
      });
      pdfPaths.push(pdfPath);
      await page.close();
    }
  }

  await browser.close();

  // Merge PDFs
  if (pdfPaths.length > 0) {
    const merger = new PDFMerger();
    for (const pdf of pdfPaths) {
      await merger.add(pdf);
    }
    await merger.save('pitchdeck.pdf');
    console.log('✓ pitchdeck.pdf created successfully!');

    // Clean up temporary PDFs
    for (const pdf of pdfPaths) {
      fs.unlinkSync(pdf);
    }
  }
})();
