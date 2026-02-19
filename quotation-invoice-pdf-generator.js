const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");

function waitForStreamFinish(stream) {
  return new Promise((resolve, reject) => {
    stream.on("finish", () => setTimeout(resolve, 100));
    stream.on("error", reject);
    setTimeout(() => reject(new Error("PDF write timeout")), 20000);
  });
}

/* "2023 January 16" format matching sample */
function formatInvoiceDate(date) {
  const months = ["January","February","March","April","May","June",
    "July","August","September","October","November","December"];
  return `${date.getFullYear()} ${months[date.getMonth()]} ${String(date.getDate()).padStart(2,"0")}`;
}

/* "R 500.00" — with space */
function fmtR(amount) {
  const n = Number(amount) || 0;
  return "R " + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/* "R1 000.00" — no space after R */
function fmtRCompact(amount) {
  const n = Number(amount) || 0;
  const parts = n.toFixed(2).split(".");
  const whole = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return "R" + whole + "." + parts[1];
}

async function generateQuotationInvoicePDF(data, outputPath, logoPath) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 40, bottom: 40, left: 50, right: 50 },
      });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      const NAVY       = "#8db3e1";   // light blue header
      const DARK_BLUE  = "#153155";   // dark blue for total
      const BLACK      = "#000000";
      const WHITE      = "#ffffff";
      const LGRAY      = "#f5f5f5";

      const PW = doc.page.width;  // 595.28
      const ML = 50;
      const MR = 50;
      const CW = PW - ML - MR;    // 495.28
      let y = 40;

      /* ══════════════════════════════════════════════════════════════
         FULL-WIDTH HEADER IMAGE (matching PDF 1)
      ══════════════════════════════════════════════════════════════ */
      const headerImagePath = path.join(__dirname, "renderer", "pdf-header.jpg");
      
      if (fs.existsSync(headerImagePath)) {
        try {
          doc.image(headerImagePath, ML, y, { width: CW });
          y += 110;
        } catch (e) {
          console.error("Could not load pdf-header.jpg:", e);
          doc.fontSize(18).fillColor(BLACK).font("Helvetica-Bold")
            .text("MBOWA COLLEGE", ML, y, { align: "center", width: CW });
          y += 40;
        }
      } else {
        console.warn("pdf-header.jpg not found");
        doc.fontSize(18).fillColor(BLACK).font("Helvetica-Bold")
          .text("MBOWA COLLEGE", ML, y, { align: "center", width: CW });
        y += 40;
      }

      // Spacing between header and content
      y += 20;

      /* ══════════════════════════════════════════════════════════════
         INVOICE DATE
      ══════════════════════════════════════════════════════════════ */
      doc.fontSize(13).fillColor(BLACK).font("Helvetica")
        .text(`Invoice date: ${formatInvoiceDate(new Date())}`, ML, y);
      y += 30;

      /* ══════════════════════════════════════════════════════════════
         BILL TO
      ══════════════════════════════════════════════════════════════ */
      doc.fontSize(13).fillColor(BLACK).font("Helvetica")
        .text("BILL TO:", ML, y);
      y += 22;

      const billName = [data.billTo.title, data.billTo.name].filter(Boolean).join(" ");
      doc.fontSize(13).font("Helvetica").fillColor(BLACK).text(billName, ML, y);
      y += 17;

      if ((data.billTo.address1 || "").trim()) {
        doc.fontSize(13).font("Helvetica").fillColor(BLACK)
          .text(data.billTo.address1.trim(), ML, y);
        y += 17;
      }
      if ((data.billTo.address2 || "").trim()) {
        doc.fontSize(13).font("Helvetica").fillColor(BLACK)
          .text(data.billTo.address2.trim(), ML, y);
        y += 17;
      }
      y += 18;

      /* ══════════════════════════════════════════════════════════════
         PROGRAMME / COURSE
      ══════════════════════════════════════════════════════════════ */
      doc.fontSize(13).fillColor(BLACK).font("Helvetica-Bold")
        .text(`PROGRAME / COURSE: ${(data.programme || "").toUpperCase()}`, ML, y);
      y += 30;

      /* ══════════════════════════════════════════════════════════════
         "Quote details:" label
      ══════════════════════════════════════════════════════════════ */
      doc.fontSize(13).fillColor(BLACK).font("Helvetica")
        .text("Quote details:", ML, y);
      y += 14;

      /* ══════════════════════════════════════════════════════════════
         QUOTE TABLE (matching PDF 1 exactly)
      ══════════════════════════════════════════════════════════════ */
      const cNo  = 42;
      const cItm = 175;
      const cUP  = 88;
      const cQty = 88;
      const cTot = CW - cNo - cItm - cUP - cQty;
      const RH   = 28;
      const TX   = ML;

      // ── Header row ── (light blue background, black borders)
      doc.rect(TX, y, CW, RH).fill(NAVY);

      // Draw vertical borders for header (1px black)
      doc.strokeColor(BLACK).lineWidth(1);
      let borderX = TX + cNo;
      doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();
      borderX += cItm;
      doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();
      borderX += cUP;
      doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();
      borderX += cQty;
      doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();

      // Outer border for header
      doc.strokeColor(BLACK).lineWidth(1).rect(TX, y, CW, RH).stroke();

      // Header text
      doc.fontSize(10).fillColor(BLACK).font("Helvetica-Bold");
      let cx = TX;
      doc.text("NO",         cx + 2, y + 9, { width: cNo  - 4, align: "center" }); cx += cNo;
      doc.text("ITEM",       cx + 4, y + 9, { width: cItm - 8, align: "center" }); cx += cItm;
      doc.text("Unit Price", cx + 2, y + 9, { width: cUP  - 4, align: "center" }); cx += cUP;
      doc.text("Quantity",   cx + 2, y + 9, { width: cQty - 4, align: "center" }); cx += cQty;
      doc.text("Total Cost", cx + 2, y + 9, { width: cTot - 4, align: "center" });
      y += RH;

      // ── Data rows ──
      const fees = data.fees || {};
      const rows = [
        {
          no: "1",
          item: "Registration fees",
          unitPrice: fmtR(fees.registrationFee),
          qty: "1",
          total: fmtR(fees.registrationFee),
        },
        {
          no: "2",
          item: "Deposit fees",
          unitPrice: fmtRCompact(fees.depositFee),
          qty: "1",
          total: fmtRCompact(fees.depositFee),
        },
        {
          no: "3",
          item: "Monthly fees",
          unitPrice: fmtR(fees.monthlyFee),
          qty: `* ${fees.numberOfMonths} Months`,
          total: fmtR(fees.monthlyTotal),
        },
      ];

      rows.forEach((row, idx) => {
        const bg = idx % 2 === 0 ? WHITE : LGRAY;
        doc.rect(TX, y, CW, RH).fill(bg);

        // Draw vertical borders (1px black)
        doc.strokeColor(BLACK).lineWidth(1);
        let borderX = TX + cNo;
        doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();
        borderX += cItm;
        doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();
        borderX += cUP;
        doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();
        borderX += cQty;
        doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();

        // Horizontal borders (top, left, right)
        doc.strokeColor(BLACK).lineWidth(1);
        doc.moveTo(TX, y).lineTo(TX + CW, y).stroke();      // top
        doc.moveTo(TX, y).lineTo(TX, y + RH).stroke();      // left
        doc.moveTo(TX + CW, y).lineTo(TX + CW, y + RH).stroke(); // right

        // Bottom border only for last row
        if (idx === rows.length - 1) {
          doc.moveTo(TX, y + RH).lineTo(TX + CW, y + RH).stroke();
        }

        // Row text
        doc.fontSize(10).fillColor(BLACK).font("Helvetica");
        let rx = TX;
        doc.text(row.no,        rx + 2, y + 9, { width: cNo  - 4, align: "center" }); rx += cNo;
        doc.text(row.item,      rx + 4, y + 9, { width: cItm - 8 });                  rx += cItm;
        doc.text(row.unitPrice, rx + 2, y + 9, { width: cUP  - 4, align: "center" }); rx += cUP;
        doc.text(row.qty,       rx + 2, y + 9, { width: cQty - 4, align: "center" }); rx += cQty;
        doc.text(row.total,     rx + 2, y + 9, { width: cTot - 6, align: "right"  });
        y += RH;
      });

      // ── Blank row ──
      doc.rect(TX, y, CW, RH).fill(WHITE);

      // Vertical borders
      doc.strokeColor(BLACK).lineWidth(1);
      borderX = TX + cNo;
      doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();
      borderX += cItm;
      doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();
      borderX += cUP;
      doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();
      borderX += cQty;
      doc.moveTo(borderX, y).lineTo(borderX, y + RH).stroke();

      // Outer border
      doc.strokeColor(BLACK).lineWidth(1).rect(TX, y, CW, RH).stroke();
      y += RH;

      // ── Total row ── (dark blue background in value column)
      const totalRH = 30;
      const totalLabelX = TX + cNo + cItm;
      const totalLabelW = cUP + cQty;
      const totalValueX = totalLabelX + totalLabelW;
      const totalValueW = cTot;

      // White background for label section
      doc.rect(TX, y, totalLabelX - TX + totalLabelW, totalRH).fill(WHITE);

      // Dark blue background for value section
      doc.rect(totalValueX, y, totalValueW, totalRH).fill(DARK_BLUE);

      // Vertical border between label and value
      doc.strokeColor(BLACK).lineWidth(1)
        .moveTo(totalValueX, y).lineTo(totalValueX, y + totalRH).stroke();

      // Outer border
      doc.strokeColor(BLACK).lineWidth(1).rect(TX, y, CW, totalRH).stroke();

      // Label text
      doc.fontSize(10).fillColor(BLACK).font("Helvetica-Bold")
        .text("Total fees payable", totalLabelX, y + 10, {
          width: totalLabelW - 6, align: "right"
        });

      // Value text (white on dark blue)
      doc.fontSize(11).fillColor(WHITE).font("Helvetica-Bold")
        .text(fmtR(fees.grandTotal), totalValueX + 4, y + 9, {
          width: totalValueW - 6, align: "right"
        });
      y += totalRH + 32;

      /* ══════════════════════════════════════════════════════════════
         BANKING DETAILS (matching PDF 1)
      ══════════════════════════════════════════════════════════════ */
      doc.fontSize(11).fillColor(BLACK).font("Helvetica-Oblique")
        .text("Payments should be made to the following account:", ML, y);
      y += 22;

      const bankLines = [
        { label: "Bank:",           value: "Nedbank SA" },
        { label: "Accountholder:",  value: "Mbowa College Pty" },
        { label: "Account Number:", value: "1169745628" },
        { label: "Reference:",      value: "Learner full names" },
      ];

      bankLines.forEach(({ label, value }) => {
        doc.fontSize(11).fillColor(BLACK).font("Helvetica")
          .text(label, ML, y, { continued: true })
          .text(" " + value, { font: "Helvetica" });
        y += 17;
      });

      y += 10;
      // Thick bottom rule (matching PDF 1)
      doc.strokeColor(BLACK).lineWidth(2)
        .moveTo(ML, y).lineTo(ML + CW, y).stroke();

      doc.end();
      await waitForStreamFinish(stream);
      resolve(outputPath);
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generateQuotationInvoicePDF };