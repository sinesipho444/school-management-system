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

function formatDateLong(date) {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${months[date.getMonth()]} ${String(date.getDate()).padStart(2, "0")}, ${date.getFullYear()}`;
}

function fmtR(amount) {
  return (
    "R" +
    Number(amount)
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  );
}

function fmtRSpaced(amount) {
  return (
    "R " +
    Number(amount)
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  );
}

function calcMonths(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  const s = new Date(startDate),
    e = new Date(endDate);
  if (e <= s) return 0;
  let m =
    (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
  if (e.getDate() < s.getDate()) m -= 1;
  return Math.max(m, 1);
}

async function generateQuotationPDF(data, outputPath, logoPath) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 40, bottom: 40, left: 50, right: 50 },
      });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      const NAVY = "#8db3e1";
      const BLACK = "#000000";
      const WHITE = "#ffffff";
      const LGRAY = "#f5f5f5";
      const BORDER = "#cccccc";
      const DARK_BLUE = "#153155";

      const PW = doc.page.width; // 595.28
      const ML = 50;
      const MR = 50;
      const CW = PW - ML - MR; // content width = 495.28
      let y = 40;

      /* ══════════════════════════════════════════════════════════════
         FULL-WIDTH HEADER IMAGE
         Replaces: logo + TVET bar + info row
      ══════════════════════════════════════════════════════════════ */
      const headerImagePath = path.join(
        __dirname,
        "renderer",
        "pdf-header.jpg",
      );

      if (fs.existsSync(headerImagePath)) {
        try {
          // Full width from left margin to right margin
          doc.image(headerImagePath, ML, y, { width: CW });

          // Move y down based on image aspect ratio
          // Adjust this value based on your actual image height
          // For a typical header, 100-120pt is common
          y += 110;
        } catch (e) {
          console.error("Could not load pdf-header.jpg:", e);
          // Fallback to simple text header
          doc
            .fontSize(18)
            .fillColor(NAVY)
            .font("Helvetica-Bold")
            .text("MBOWA COLLEGE", ML, y, { align: "center", width: CW });
          y += 40;
        }
      } else {
        // Fallback if image doesn't exist
        console.warn("pdf-header.jpg not found, using text header");
        doc
          .fontSize(18)
          .fillColor(NAVY)
          .font("Helvetica-Bold")
          .text("MBOWA COLLEGE", ML, y, { align: "center", width: CW });
        y += 40;
      }

      // Add spacing between header and date
      y += 20;

      /* ══════════════════════════════════════════════════════════════
         DATE
      ══════════════════════════════════════════════════════════════ */
      const now = new Date();
      doc
        .fontSize(13)
        .fillColor(BLACK)
        .font("Helvetica-Bold")
        .text("Date:", ML, y, { continued: true })
        .font("Helvetica")
        .text(`  ${formatDateLong(now)}`);
      y += 30;

      /* ══════════════════════════════════════════════════════════════
         BILL TO (left) + labels (right)
      ══════════════════════════════════════════════════════════════ */
      const billStartY = y;
      const RCX = ML + CW / 2 + 10;

      doc
        .fontSize(13)
        .fillColor(BLACK)
        .font("Helvetica-Bold")
        .text("Bill to:", ML, y);
      y += 16;

      const billName = (data.student.fullName || "—").toUpperCase();
      doc
        .fontSize(13)
        .font("Helvetica-Bold")
        .fillColor(BLACK)
        .text(billName, ML, y, { width: CW / 2 - 10 });
      y +=
        doc.heightOfString(billName, { width: CW / 2 - 10, fontSize: 13 }) + 4;

      if (data.student.number) {
        doc
          .fontSize(11)
          .font("Helvetica")
          .fillColor("#333")
          .text(`Student No: ${data.student.number}`, ML, y);
        y += 14;
      }
      if (data.student.email) {
        doc
          .fontSize(11)
          .font("Helvetica")
          .fillColor("#333")
          .text(data.student.email, ML, y);
        y += 14;
      }
      if (data.student.cell || data.student.telephone) {
        doc
          .fontSize(11)
          .font("Helvetica")
          .fillColor("#333")
          .text(data.student.cell || data.student.telephone, ML, y);
        y += 14;
      }

      const ulY = y + 4;
      doc
        .strokeColor(BLACK)
        .lineWidth(0.8)
        .moveTo(ML, ulY)
        .lineTo(ML + CW / 2 - 10, ulY)
        .stroke();

      let ry = billStartY + 16;
      ["Registration Number:", "Income Tax Number:", "VAT Number:"].forEach(
        (lbl) => {
          doc
            .fontSize(11)
            .fillColor(BLACK)
            .font("Helvetica-Bold")
            .text(lbl, RCX, ry, { width: 170 });
          ry += 20;
        },
      );

      y = Math.max(ulY, ry) + 28;

      /* ══════════════════════════════════════════════════════════════
         TRAINING FEES QUOTATION heading
      ══════════════════════════════════════════════════════════════ */
      doc
        .fontSize(13)
        .fillColor(BLACK)
        .font("Helvetica-Bold")
        .text("TRAINING FEES QUOTATION:", ML, y, {
          align: "center",
          width: CW,
        });
      y += 24;

      /* ══════════════════════════════════════════════════════════════
         FEE TABLE
      ══════════════════════════════════════════════════════════════ */
      const months = calcMonths(data.course.startDate, data.course.endDate);
      const monthlyFee = data.course.monthlyFee || 0;
      const totalMonthly = monthlyFee * months;
      const regFee = data.fees?.registrationFee || 0;
      const grandTotal = regFee + totalMonthly;

      const cNo = 38;
      const cItem = 172;
      const cUP = 95;
      const cQty = 80;
      const cTot = CW - cNo - cItem - cUP - cQty;
      const RH = 28;
      const TX = ML;

      // Header row
      doc.rect(TX, y, CW, RH).fill(NAVY);

      // Draw vertical borders for header (1px black)
      doc.strokeColor(BLACK).lineWidth(1);
      let borderX = TX + cNo;
      doc
        .moveTo(borderX, y)
        .lineTo(borderX, y + RH)
        .stroke();
      borderX += cItem;
      doc
        .moveTo(borderX, y)
        .lineTo(borderX, y + RH)
        .stroke();
      borderX += cUP;
      doc
        .moveTo(borderX, y)
        .lineTo(borderX, y + RH)
        .stroke();
      borderX += cQty;
      doc
        .moveTo(borderX, y)
        .lineTo(borderX, y + RH)
        .stroke();

      // Draw outer border for header (1px black)
      doc.strokeColor(BLACK).lineWidth(1).rect(TX, y, CW, RH).stroke();

      doc.fontSize(9).fillColor(BLACK).font("Helvetica-Bold");
      let cx = TX + 5;
      doc.text("No.", cx, y + 10, { width: cNo - 4, align: "center" });
      cx += cNo;
      doc.text("ITEM", cx, y + 10, { width: cItem - 4, align: "center" });
      cx += cItem;
      doc.text("UNIT PRICE", cx, y + 10, { width: cUP - 4, align: "center" });
      cx += cUP;
      doc.text("QUANTITY", cx, y + 10, { width: cQty - 4, align: "center" });
      cx += cQty;
      doc.text("TOTAL COST", cx, y + 10, { width: cTot - 4, align: "center" });
      y += RH;

      const tableRows = [
        {
          no: "1",
          item: "Registration Fee",
          unitPrice: fmtR(regFee),
          qty: "1",
          total: fmtRSpaced(regFee),
        },
        {
          no: "2",
          item: `Monthly Fee (${months} month${months !== 1 ? "s" : ""})`,
          unitPrice: fmtR(monthlyFee),
          qty: String(months),
          total: fmtRSpaced(totalMonthly),
        },
      ];

      tableRows.forEach((row, idx) => {
        const bg = idx % 2 === 0 ? WHITE : LGRAY;
        doc.rect(TX, y, CW, RH).fill(bg);

        // Draw vertical borders for data rows (1px black)
        doc.strokeColor(BLACK).lineWidth(1);
        let borderX = TX + cNo;
        doc
          .moveTo(borderX, y)
          .lineTo(borderX, y + RH)
          .stroke();
        borderX += cItem;
        doc
          .moveTo(borderX, y)
          .lineTo(borderX, y + RH)
          .stroke();
        borderX += cUP;
        doc
          .moveTo(borderX, y)
          .lineTo(borderX, y + RH)
          .stroke();
        borderX += cQty;
        doc
          .moveTo(borderX, y)
          .lineTo(borderX, y + RH)
          .stroke();

        // Only draw horizontal borders (top, left, right) for each row
        // Bottom border will only be drawn for the last row
        doc.strokeColor(BLACK).lineWidth(1);
        // Top border
        doc
          .moveTo(TX, y)
          .lineTo(TX + CW, y)
          .stroke();
        // Left border
        doc
          .moveTo(TX, y)
          .lineTo(TX, y + RH)
          .stroke();
        // Right border
        doc
          .moveTo(TX + CW, y)
          .lineTo(TX + CW, y + RH)
          .stroke();

        // Only draw bottom border for the last row
        if (idx === tableRows.length - 1) {
          doc
            .moveTo(TX, y + RH)
            .lineTo(TX + CW, y + RH)
            .stroke();
        }

        doc.fontSize(10).fillColor(BLACK).font("Helvetica");
        let rx = TX + 5;
        doc.text(row.no, rx, y + 9, { width: cNo - 4, align: "center" });
        rx += cNo;
        doc.text(row.item, rx, y + 9, { width: cItem - 4 });
        rx += cItem;
        doc.text(row.unitPrice, rx, y + 9, { width: cUP - 4, align: "center" });
        rx += cUP;
        doc.text(row.qty, rx, y + 9, { width: cQty - 4, align: "center" });
        rx += cQty;
        doc.text(row.total, rx, y + 9, { width: cTot - 6, align: "right" });
        y += RH;
      });

      // Tax row
      doc.rect(TX, y, CW, RH).fill(WHITE);

      // Calculate tax row layout to match total row
      const taxLabelX = TX + cNo + cItem;
      const taxLabelW = cUP + cQty;
      const taxValueX = taxLabelX + taxLabelW;
      const taxValueW = cTot;

      // Only draw vertical border between label and value sections (1px black)
      doc.strokeColor(BLACK).lineWidth(1);
      doc
        .moveTo(taxValueX, y)
        .lineTo(taxValueX, y + RH)
        .stroke();

      // Draw outer border (1px black)
      doc.strokeColor(BLACK).lineWidth(1).rect(TX, y, CW, RH).stroke();

      doc
        .fontSize(10)
        .fillColor(BLACK)
        .font("Helvetica")
        .text("Tax rate (s)", taxLabelX, y + 9, {
          width: taxLabelW - 6,
          align: "right",
        });
      doc.text("R0.00", taxValueX + 4, y + 9, {
        width: taxValueW - 6,
        align: "right",
      });
      y += RH;

      // Total row - UPDATED: Remove bg from label column, add DARK_BLUE bg to value column
      const totalLabelX = TX + cNo + cItem;
      const totalLabelW = cUP + cQty;
      const totalValueX = totalLabelX + totalLabelW;
      const totalValueW = cTot;

      // Draw white background for label section
      doc.rect(TX, y, totalLabelX - TX + totalLabelW, RH).fill(WHITE);

      // Draw dark blue background for value section
      doc.rect(totalValueX, y, totalValueW, RH).fill(DARK_BLUE);

      // Only draw vertical border between label and value sections (1px black)
      doc.strokeColor(BLACK).lineWidth(1);
      doc
        .moveTo(totalValueX, y)
        .lineTo(totalValueX, y + RH)
        .stroke();

      // Draw border around entire row (1px black)
      doc.strokeColor(BLACK).lineWidth(1).rect(TX, y, CW, RH).stroke();

      // Draw label text
      doc
        .fontSize(10)
        .fillColor(BLACK)
        .font("Helvetica-Bold")
        .text("Total amount payable:", totalLabelX, y + 9, {
          width: totalLabelW - 6,
          align: "right",
        });

      // Draw value text
      doc
        .fontSize(11)
        .fillColor(WHITE)
        .font("Helvetica-Bold")
        .text(fmtRSpaced(grandTotal), totalValueX + 4, y + 8, {
          width: totalValueW - 6,
          align: "right",
        });
      y += RH + 18;

      /* ══════════════════════════════════════════════════════════════
         STUDY PROGRAMME BOX
      ══════════════════════════════════════════════════════════════ */
      const PROG_H = 38;
      const PROG_LBL = 132;

      // Draw outer border (1px solid black)
      doc.strokeColor(BLACK).lineWidth(1).rect(TX, y, CW, PROG_H).stroke();

      // Draw vertical border between label and value (1px solid black)
      doc
        .strokeColor(BLACK)
        .lineWidth(1)
        .moveTo(TX + PROG_LBL, y)
        .lineTo(TX + PROG_LBL, y + PROG_H)
        .stroke();

      doc
        .fontSize(9)
        .fillColor(BLACK)
        .font("Helvetica-Bold")
        .text("STUDY PROGRAMME:", TX + 6, y + 13, { width: PROG_LBL - 10 });

      doc
        .fontSize(12)
        .fillColor(BLACK)
        .font("Helvetica-Bold")
        .text(
          (data.course.courseName || "—").toUpperCase(),
          TX + PROG_LBL + 10,
          y + 12,
          { width: CW - PROG_LBL - 14 },
        );
      y += PROG_H + 30;

      /* ══════════════════════════════════════════════════════════════
         BANKING DETAILS
      ══════════════════════════════════════════════════════════════ */
      const GRAY = "#444444";
      const RED = "#444444";

      y += 20;
      doc
        .strokeColor("#aaaaaa")
        .lineWidth(0.8)
        .moveTo(ML, y)
        .lineTo(ML + CW, y)
        .stroke();
      y += 14;

      doc
        .fontSize(13)
        .fillColor(BLACK)
        .font("Helvetica")
        .text("College banking details", ML, y, { align: "center", width: CW });
      y += 16;

      doc
        .fontSize(8)
        .fillColor(GRAY)
        .font("Helvetica")
        .text(
          "NB: All deposit slips must be submitted to the college for recording",
          ML,
          y,
          { align: "center", width: CW },
        );
      y += 22;

      const bColW = CW / 2 - 10;
      const bLeftX = ML;
      const bRightX = ML + CW / 2 + 10;
      const bDivX = ML + CW / 2;

      doc
        .fontSize(10)
        .fillColor(BLACK)
        .font("Helvetica-Bold")
        .text("NEDBANK", bLeftX, y, { width: bColW, align: "right" });
      doc
        .fontSize(10)
        .fillColor(BLACK)
        .font("Helvetica-Bold")
        .text("CAPITEC BANK", bRightX, y, { width: bColW, align: "left" });
      y += 16;

      const nedRows = [
        "Mbowa College",
        "Account No: 1169745628",
        "CURRENT ACCOUNT",
        "Ref: Student Surname and Name",
      ];
      const capRows = [
        "MBOWA COLLEGE",
        "Account No: 1052821537",
        "CAPITEC BUSINESS ACCOUNT",
        "Ref: Student Surname and Name",
      ];
      const bRowsStartY = y;

      nedRows.forEach((row, i) => {
        const capFont = i === 1 ? "Helvetica-Bold" : "Helvetica";
        doc
          .fontSize(9)
          .fillColor(BLACK)
          .font("Helvetica")
          .text(row, bLeftX, y, { width: bColW, align: "right" });
        doc
          .fontSize(9)
          .fillColor(BLACK)
          .font(capFont)
          .text(capRows[i], bRightX, y, { width: bColW, align: "left" });
        y += 14;
      });

      doc
        .strokeColor("#aaaaaa")
        .lineWidth(0.8)
        .moveTo(bDivX, bRowsStartY - 18)
        .lineTo(bDivX, y + 4)
        .stroke();
      y += 14;

      doc
        .fontSize(10)
        .fillColor(BLACK)
        .font("Helvetica-Bold")
        .text("078 916 1916       011 333 6479", ML, y, {
          align: "center",
          width: CW,
        });
      y += 15;

      doc
        .fontSize(9)
        .fillColor(GRAY)
        .font("Helvetica")
        .text("Email: admin@mbowacollege.co.za", ML, y, {
          align: "center",
          width: CW,
        });
      y += 20;

      doc
        .strokeColor(RED)
        .lineWidth(4)
        .moveTo(ML, y)
        .lineTo(ML + CW, y)
        .stroke();

      doc.end();
      await waitForStreamFinish(stream);
      resolve(outputPath);
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generateQuotationPDF };
