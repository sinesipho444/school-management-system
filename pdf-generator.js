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

/* ── shared banking details block ─────────────────────────────────────────
   Two-column layout: NEDBANK (left) | CAPITEC BANK (right)
   Matches the Mbowa College banking details footer image exactly.
──────────────────────────────────────────────────────────────────────────── */
function drawBankingDetails(doc, yPos, colors) {
  const margin = 50;
  const contentWidth = 495;
  const BLACK = "#000000";
  const GRAY = "#444444";
  const RED = "#cc0000";

  yPos += 20;

  // thin top rule
  doc
    .strokeColor("#aaaaaa")
    .lineWidth(0.8)
    .moveTo(margin, yPos)
    .lineTo(margin + contentWidth, yPos)
    .stroke();
  yPos += 14;

  // "College banking details" heading
  doc
    .fontSize(13)
    .fillColor(BLACK)
    .font("Helvetica")
    .text("College banking details", margin, yPos, {
      align: "center",
      width: contentWidth,
    });
  yPos += 16;

  // NB note
  doc
    .fontSize(8)
    .fillColor(GRAY)
    .font("Helvetica")
    .text(
      "NB: All deposit slips must be submitted to the college for recording",
      margin,
      yPos,
      { align: "center", width: contentWidth },
    );
  yPos += 22;

  // two-column setup
  const colW = contentWidth / 2 - 10;
  const leftX = margin;
  const rightX = margin + contentWidth / 2 + 10;
  const divX = margin + contentWidth / 2;

  // column headers (bold bank names)
  doc
    .fontSize(10)
    .fillColor(BLACK)
    .font("Helvetica-Bold")
    .text("NEDBANK", leftX, yPos, { width: colW, align: "right" });
  doc
    .fontSize(10)
    .fillColor(BLACK)
    .font("Helvetica-Bold")
    .text("CAPITEC BANK", rightX, yPos, { width: colW, align: "left" });
  yPos += 16;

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

  const rowsStartY = yPos;

  nedRows.forEach((row, i) => {
    const capFont = i === 1 ? "Helvetica-Bold" : "Helvetica";
    doc
      .fontSize(9)
      .fillColor(BLACK)
      .font("Helvetica")
      .text(row, leftX, yPos, { width: colW, align: "right" });
    doc
      .fontSize(9)
      .fillColor(BLACK)
      .font(capFont)
      .text(capRows[i], rightX, yPos, { width: colW, align: "left" });
    yPos += 14;
  });

  // centre vertical divider spanning the rows
  doc
    .strokeColor("#aaaaaa")
    .lineWidth(0.8)
    .moveTo(divX, rowsStartY - 18)
    .lineTo(divX, yPos + 4)
    .stroke();

  yPos += 14;

  // contact numbers
  doc
    .fontSize(10)
    .fillColor(BLACK)
    .font("Helvetica-Bold")
    .text("078 916 1916       011 333 6479", margin, yPos, {
      align: "center",
      width: contentWidth,
    });
  yPos += 15;

  // email
  doc
    .fontSize(9)
    .fillColor(GRAY)
    .font("Helvetica")
    .text("Email: admin@mbowacollege.co.za", margin, yPos, {
      align: "center",
      width: contentWidth,
    });
  yPos += 20;

  // thick red bottom rule
  doc
    .strokeColor(RED)
    .lineWidth(4)
    .moveTo(margin, yPos)
    .lineTo(margin + contentWidth, yPos)
    .stroke();

  yPos += 10;
  return yPos;
}

/**
 * Generate a professional fee statement PDF
 */
async function generateFeeStatementPDF(data, outputPath, logoPath) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
      });

      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      const colors = {
        primary: "#ea580c",
        navy: "#1e3a8a",
        gray: "#6b7280",
        darkGray: "#111827",
        red: "#dc2626",
        green: "#16a34a",
        lightGray: "#f3f4f6",
        borderGray: "#e5e7eb",
      };

      let yPos = 50;

      if (logoPath && fs.existsSync(logoPath)) {
        try {
          doc.image(logoPath, (doc.page.width - 150) / 2, yPos, { width: 150 });
          yPos += 80;
        } catch (e) {
          console.error("Could not load logo:", e);
          yPos += 20;
        }
      } else {
        yPos += 20;
      }

      doc
        .fontSize(20)
        .fillColor(colors.primary)
        .font("Helvetica-Bold")
        .text("SKILLS DEVELOPMENT PROVIDER", 50, yPos, { align: "center" });
      yPos += 30;

      doc
        .fontSize(12)
        .fillColor(colors.gray)
        .font("Helvetica")
        .text("Fee Statement", { align: "center" });
      yPos += 20;

      const now = new Date();
      const dateStr = now.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      doc
        .fontSize(9)
        .fillColor(colors.gray)
        .text(`Generated: ${dateStr}`, { align: "center" });
      yPos += 40;

      const studentInfo = [
        ["Student Number:", data.student.number || "—"],
        ["Student Name:", data.student.name || "—"],
        ["Course:", data.student.course || "—"],
        [
          "Course Period:",
          `${formatDate(data.course.startDate)} to ${formatDate(data.course.endDate)}`,
        ],
        [
          "Duration:",
          `${data.course.duration} month${data.course.duration !== 1 ? "s" : ""}`,
        ],
        ["Monthly Fee:", formatCurrency(data.course.monthlyFee || 0)],
      ];

      studentInfo.forEach(([label, value]) => {
        doc.rect(50, yPos, 150, 25).fill(colors.lightGray);
        doc
          .fontSize(10)
          .fillColor(colors.darkGray)
          .font("Helvetica-Bold")
          .text(label, 55, yPos + 8, { width: 140 });
        doc
          .fontSize(10)
          .fillColor(colors.darkGray)
          .font("Helvetica")
          .text(value, 210, yPos + 8, { width: 335 });
        doc
          .strokeColor(colors.borderGray)
          .lineWidth(0.5)
          .rect(50, yPos, 495, 25)
          .stroke();
        yPos += 25;
      });

      yPos += 30;

      doc.rect(50, yPos, 4, 20).fill(colors.primary);
      doc
        .fontSize(14)
        .fillColor(colors.darkGray)
        .font("Helvetica-Bold")
        .text("Fee Summary", 60, yPos);
      yPos += 30;

      doc.rect(50, yPos, 495, 30).fill(colors.navy);
      doc
        .fontSize(10)
        .fillColor("#ffffff")
        .font("Helvetica-Bold")
        .text("Fee Type", 60, yPos + 10)
        .text("Amount", 450, yPos + 10, { width: 85, align: "right" });
      yPos += 30;

      const summaryRows = [
        ["Total Monthly Fee", data.fees.totalMonthlyFee || 0],
        ["Monthly Paid", data.fees.monthlyPaid || 0],
        ["Monthly Outstanding", data.fees.monthlyRemaining || 0],
      ];

      summaryRows.forEach(([label, amount], index) => {
        if (index === 2) {
          doc.rect(50, yPos, 495, 30).fill(amount > 0 ? "#fee2e2" : "#d1fae5");
        }
        doc
          .fontSize(10)
          .fillColor(colors.darkGray)
          .font("Helvetica")
          .text(label, 60, yPos + 10);
        const textColor =
          index === 2
            ? amount > 0
              ? colors.red
              : colors.green
            : colors.darkGray;
        doc
          .fillColor(textColor)
          .font("Helvetica-Bold")
          .text(formatCurrency(amount), 450, yPos + 10, {
            width: 85,
            align: "right",
          });
        doc
          .strokeColor(colors.borderGray)
          .lineWidth(0.5)
          .rect(50, yPos, 495, 30)
          .stroke();
        yPos += 30;
      });

      if (
        data.fees.totalRegistration > 0 ||
        data.fees.totalAdministration > 0
      ) {
        yPos += 5;
        if (data.fees.totalRegistration > 0) {
          doc
            .fontSize(10)
            .fillColor(colors.darkGray)
            .font("Helvetica")
            .text("Registration Fees Paid", 60, yPos + 10);
          doc
            .font("Helvetica-Bold")
            .text(formatCurrency(data.fees.totalRegistration), 450, yPos + 10, {
              width: 85,
              align: "right",
            });
          doc
            .strokeColor(colors.borderGray)
            .lineWidth(0.5)
            .rect(50, yPos, 495, 30)
            .stroke();
          yPos += 30;
        }
        if (data.fees.totalAdministration > 0) {
          doc
            .fontSize(10)
            .fillColor(colors.darkGray)
            .font("Helvetica")
            .text("Administration Fees Paid", 60, yPos + 10);
          doc
            .font("Helvetica-Bold")
            .text(
              formatCurrency(data.fees.totalAdministration),
              450,
              yPos + 10,
              { width: 85, align: "right" },
            );
          doc
            .strokeColor(colors.borderGray)
            .lineWidth(0.5)
            .rect(50, yPos, 495, 30)
            .stroke();
          yPos += 30;
        }
      }

      yPos += 30;

      if (data.payments.monthly?.length > 0) {
        yPos = addPaymentHistoryTable(
          doc,
          "Monthly Fee Payment History",
          data.payments.monthly,
          yPos,
          colors,
        );
      }
      if (data.payments.registration?.length > 0) {
        if (yPos > 650) {
          doc.addPage();
          yPos = 50;
        }
        yPos = addPaymentHistoryTable(
          doc,
          "Registration Fee Payment History",
          data.payments.registration,
          yPos,
          colors,
        );
      }
      if (data.payments.administration?.length > 0) {
        if (yPos > 650) {
          doc.addPage();
          yPos = 50;
        }
        yPos = addPaymentHistoryTable(
          doc,
          "Administration Fee Payment History",
          data.payments.administration,
          yPos,
          colors,
        );
      }

      if (yPos > 620) {
        doc.addPage();
        yPos = 50;
      }
      drawBankingDetails(doc, yPos, colors);

      doc.end();
      await waitForStreamFinish(stream);
      resolve(outputPath);
    } catch (error) {
      reject(error);
    }
  });
}

function addPaymentHistoryTable(doc, title, payments, yPos, colors) {
  if (yPos > 650) {
    doc.addPage();
    yPos = 50;
  }

  doc.rect(50, yPos, 4, 20).fill(colors.primary);
  doc
    .fontSize(14)
    .fillColor(colors.darkGray)
    .font("Helvetica-Bold")
    .text(title, 60, yPos);
  yPos += 30;

  doc.rect(50, yPos, 495, 25).fill(colors.navy);
  doc
    .fontSize(9)
    .fillColor("#ffffff")
    .font("Helvetica-Bold")
    .text("Date", 60, yPos + 8, { width: 120 })
    .text("Reference", 190, yPos + 8, { width: 240 })
    .text("Amount", 450, yPos + 8, { width: 85, align: "right" });
  yPos += 25;

  payments.forEach((payment) => {
    if (yPos > 750) {
      doc.addPage();
      yPos = 50;
      doc.rect(50, yPos, 495, 25).fill(colors.navy);
      doc
        .fontSize(9)
        .fillColor("#ffffff")
        .font("Helvetica-Bold")
        .text("Date", 60, yPos + 8, { width: 120 })
        .text("Reference", 190, yPos + 8, { width: 240 })
        .text("Amount", 450, yPos + 8, { width: 85, align: "right" });
      yPos += 25;
    }
    doc
      .fontSize(9)
      .fillColor(colors.darkGray)
      .font("Helvetica")
      .text(formatDate(payment.date), 60, yPos + 8, { width: 120 })
      .text(payment.reference || "—", 190, yPos + 8, { width: 240 })
      .font("Helvetica-Bold")
      .text(formatCurrency(payment.amount), 450, yPos + 8, {
        width: 85,
        align: "right",
      });
    doc
      .strokeColor(colors.borderGray)
      .lineWidth(0.5)
      .rect(50, yPos, 495, 25)
      .stroke();
    yPos += 25;
  });

  const total = payments.reduce((sum, p) => sum + p.amount, 0);
  doc.rect(50, yPos, 495, 25).fill(colors.lightGray);
  doc
    .fontSize(9)
    .fillColor(colors.darkGray)
    .font("Helvetica-Bold")
    .text("Total:", 190, yPos + 8, { width: 240 })
    .text(formatCurrency(total), 450, yPos + 8, { width: 85, align: "right" });
  doc
    .strokeColor(colors.borderGray)
    .lineWidth(0.5)
    .rect(50, yPos, 495, 25)
    .stroke();
  yPos += 40;
  return yPos;
}

/**
 * Generate students list PDF
 */
async function generateStudentsListPDF(students, outputPath, logoPath) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
      });

      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      const colors = {
        primary: "#ea580c",
        navy: "#1e3a8a",
        gray: "#6b7280",
        darkGray: "#111827",
        lightGray: "#f3f4f6",
        borderGray: "#e5e7eb",
      };

      let yPos = 50;

      if (logoPath && fs.existsSync(logoPath)) {
        try {
          doc.image(logoPath, (doc.page.width - 150) / 2, yPos, { width: 150 });
          yPos += 80;
        } catch (e) {
          console.error("Could not load logo:", e);
          yPos += 20;
        }
      } else {
        yPos += 20;
      }

      doc
        .fontSize(20)
        .fillColor(colors.primary)
        .font("Helvetica-Bold")
        .text("SKILLS DEVELOPMENT PROVIDER", 50, yPos, { align: "center" });
      yPos += 30;

      doc
        .fontSize(14)
        .fillColor(colors.darkGray)
        .font("Helvetica-Bold")
        .text("Active Students List", { align: "center" });
      yPos += 20;

      const now = new Date();
      const dateStr = now.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      doc
        .fontSize(9)
        .fillColor(colors.gray)
        .text(`Generated: ${dateStr}`, { align: "center" });
      yPos += 10;
      doc
        .fontSize(10)
        .fillColor(colors.gray)
        .text(`Total Students: ${students.length}`, { align: "center" });
      yPos += 30;

      doc.rect(50, yPos, 4, 20).fill(colors.primary);
      doc
        .fontSize(14)
        .fillColor(colors.darkGray)
        .font("Helvetica-Bold")
        .text("Student Records", 60, yPos);
      yPos += 30;

      const tableWidth = 495;
      const colWidths = [80, 100, 100, 130, 85, 100];

      const drawTableHeader = () => {
        doc.rect(50, yPos, tableWidth, 25).fill(colors.navy);
        let xPos = 55;
        doc
          .fontSize(9)
          .fillColor("#ffffff")
          .font("Helvetica-Bold")
          .text("Student No", xPos, yPos + 8, {
            width: colWidths[0],
            align: "left",
          });
        xPos += colWidths[0];
        doc.text("Surname", xPos, yPos + 8, {
          width: colWidths[1],
          align: "left",
        });
        xPos += colWidths[1];
        doc.text("First Name", xPos, yPos + 8, {
          width: colWidths[2],
          align: "left",
        });
        xPos += colWidths[2];
        doc.text("Email", xPos, yPos + 8, {
          width: colWidths[3],
          align: "left",
          ellipsis: true,
        });
        xPos += colWidths[3];
        doc.text("Cell", xPos, yPos + 8, {
          width: colWidths[4],
          align: "left",
        });
        xPos += colWidths[4];
        doc.text("DOB", xPos, yPos + 8, {
          width: colWidths[5],
          align: "right",
        });
        yPos += 25;
      };

      drawTableHeader();

      students.forEach((student, index) => {
        if (yPos > 730) {
          doc.addPage();
          yPos = 50;
          drawTableHeader();
        }

        if (index % 2 === 0) {
          doc.rect(50, yPos, tableWidth, 25).fill(colors.lightGray);
        }

        let xPos = 55;
        doc
          .fontSize(9)
          .fillColor(colors.darkGray)
          .font("Helvetica")
          .text(student.student_number || "—", xPos, yPos + 8, {
            width: colWidths[0],
            align: "left",
          });
        xPos += colWidths[0];
        doc.text(student.surname || "—", xPos, yPos + 8, {
          width: colWidths[1],
          align: "left",
        });
        xPos += colWidths[1];
        doc.text(student.name || "—", xPos, yPos + 8, {
          width: colWidths[2],
          align: "left",
        });
        xPos += colWidths[2];
        doc.text(student.email || "—", xPos, yPos + 8, {
          width: colWidths[3],
          align: "left",
          ellipsis: true,
        });
        xPos += colWidths[3];
        doc.text(student.cell || "—", xPos, yPos + 8, {
          width: colWidths[4],
          align: "left",
        });
        xPos += colWidths[4];
        doc.text(formatDate(student.dob) || "—", xPos, yPos + 8, {
          width: colWidths[5],
          align: "right",
        });
        doc
          .strokeColor(colors.borderGray)
          .lineWidth(0.5)
          .rect(50, yPos, tableWidth, 25)
          .stroke();
        yPos += 25;
      });

      if (yPos > 620) {
        doc.addPage();
        yPos = 50;
      }
      drawBankingDetails(doc, yPos, colors);

      doc.end();
      await waitForStreamFinish(stream);
      resolve(outputPath);
    } catch (error) {
      reject(error);
    }
  });
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  try {
    const date = new Date(dateStr);
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

function formatCurrency(amount) {
  return `R ${Number(amount)
    .toFixed(2)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

module.exports = {
  generateFeeStatementPDF,
  generateStudentsListPDF,
};
