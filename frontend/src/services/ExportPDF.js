import jsPDF from "jspdf";

/**
 * Generates and downloads a styled water bill PDF.
 * @param {object} billDetails - The bill data object from state
 * @param {Array}  waterRates  - The tariff rates array from state
 */
export function exportBillPDF(billDetails, waterRates = []) {
  try {
    if (!billDetails) {
      console.error("Bill details are missing");
      alert("Cannot generate PDF: Missing bill details");
      return;
    }

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const W = 210; // page width  (A4)
    const MARGIN = 18;
    const COL = W - MARGIN * 2;

    console.log("Generating PDF with bill details:", billDetails);

    const monthLabel = new Date(
      new Date().getFullYear(),
      (billDetails.month || 1) - 1,
    ).toLocaleString("en-US", { month: "long", year: "numeric" });

    const generatedOn = new Date().toLocaleString("en-LK", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const hex2rgb = (hex) => {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return [r, g, b];
    };

    const setFill = (hex) => doc.setFillColor(...hex2rgb(hex));
    const setColor = (hex) => doc.setTextColor(...hex2rgb(hex));
    const setDraw = (hex) => doc.setDrawColor(...hex2rgb(hex));

    let y = 0;

    // Header
    setFill("#00377F");
    doc.rect(0, 0, W, 42, "F");

    // Accent strip
    setFill("#2695EB");
    doc.rect(0, 42, W, 3, "F");

    setColor("#E6FAFF");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("BILLING SUMMARY", MARGIN, 13);

    setColor("#FFFFFF");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Water Bill Estimation", MARGIN, 27);

    setColor("#E6FAFF");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(`Generated on ${generatedOn}`, MARGIN, 36);

    y = 58;

    // Meter strip
    setFill("#F1F2FC");
    doc.roundedRect(MARGIN, y, COL, 22, 3, 3, "F");

    setColor("#2695EB");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.text("METER", MARGIN + 6, y + 8);
    doc.text("BILLING PERIOD", MARGIN + 80, y + 8);
    doc.text("METER ID", MARGIN + 140, y + 8);

    setColor("#1C1C1C");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(billDetails.meterName || "—", MARGIN + 6, y + 17);
    doc.text(monthLabel, MARGIN + 80, y + 17);

    setColor("#00377F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(billDetails.meterName || "—", MARGIN + 140, y + 17);

    y += 30;

    // Stat cards
    const tileW = (COL - 9) / 4;
    const tiles = [
      {
        label: "STARTING UNITS",
        value: billDetails.startingUnits?.toFixed(2) ?? "—",
        unit: "m³",
      },
      {
        label: "ENDING UNITS",
        value: billDetails.endingUnits?.toFixed(2) ?? "—",
        unit: "m³",
      },
      {
        label: "TOTAL CONSUMED",
        value: billDetails.totalUnits?.toFixed(2) ?? "—",
        unit: "m³",
      },
      {
        label: "SERVICE CHARGE",
        value:
          billDetails.serviceCharge !== undefined
            ? `Rs. ${billDetails.serviceCharge.toFixed(2)}`
            : "—",
        unit: "fixed",
      },
    ];

    tiles.forEach((tile, i) => {
      const tx = MARGIN + i * (tileW + 3);
      setFill("#FFFFFF");
      setDraw("#E6FAFF");
      doc.setLineWidth(0.3);
      doc.roundedRect(tx, y, tileW, 26, 2, 2, "FD");

      setColor("#2695EB");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.text(tile.label, tx + 4, y + 8);

      setColor("#1C1C1C");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(tile.value, tx + 4, y + 18);

      setColor("#2695EB");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text(tile.unit, tx + 4, y + 23);
    });

    y += 34;

    // Chargers
    setColor("#1C1C1C");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Charge Breakdown", MARGIN, y);
    y += 7;

    // Table header
    setFill("#00377F");
    doc.rect(MARGIN, y, COL, 8, "F");
    setColor("#E6FAFF");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.text("DESCRIPTION", MARGIN + 4, y + 5.2);
    doc.text("UNITS", MARGIN + 95, y + 5.2);
    doc.text("RATE (Rs/m³)", MARGIN + 120, y + 5.2);
    doc.text("AMOUNT (Rs)", MARGIN + 152, y + 5.2);
    y += 8;

    // Build rows from waterRates if available, else show totals only
    const rows = [];
    if (waterRates.length > 0 && billDetails.totalUnits) {
      const total = billDetails.totalUnits;
      waterRates.forEach((rate) => {
        const min = parseFloat(rate.minUnit);
        const max = parseFloat(rate.maxUnit);
        if (total <= min) return;
        const units = (Math.min(total, max) - min).toFixed(2);
        const charge = (parseFloat(units) * parseFloat(rate.rate)).toFixed(2);
        rows.push({
          desc: `Tier: ${rate.minUnit} – ${rate.maxUnit} m³`,
          units,
          rate: parseFloat(rate.rate).toFixed(2),
          amount: charge,
        });
      });
    }

    rows.push({
      desc: "Service charge (fixed)",
      units: "—",
      rate: "—",
      amount: billDetails.serviceCharge?.toFixed(2) ?? "—",
    });

    rows.forEach((row, i) => {
      const rowY = y + i * 9;
      setFill(i % 2 === 0 ? "#FFFFFF" : "#F1F2FC");
      doc.rect(MARGIN, rowY, COL, 9, "F");

      setColor("#1C1C1C");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.text(row.desc, MARGIN + 4, rowY + 6);

      setColor("#00377F");
      doc.setFont("helvetica", "normal");
      doc.text(String(row.units), MARGIN + 95, rowY + 6);

      setColor("#1C1C1C");
      doc.text(String(row.rate), MARGIN + 120, rowY + 6);
      doc.text(String(row.amount), MARGIN + 152, rowY + 6);
    });

    y += rows.length * 9 + 2;

    // Divider
    setDraw("#E6FAFF");
    doc.setLineWidth(0.4);
    doc.line(MARGIN, y, MARGIN + COL, y);
    y += 6;

    setFill("#00377F");
    doc.roundedRect(MARGIN, y, COL, 16, 3, 3, "F");

    setColor("#E6FAFF");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("TOTAL DUE", MARGIN + 6, y + 10);

    setColor("#FFFFFF");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    const totalText = `Rs. ${Number(billDetails.totalAmount).toFixed(2)}`;
    const totalW = doc.getTextWidth(totalText);
    doc.text(totalText, MARGIN + COL - totalW - 6, y + 10.5);

    y += 24;

    // Footer
    const pageH = doc.internal.pageSize.getHeight();
    setFill("#F1F2FC");
    doc.rect(0, pageH - 14, W, 14, "F");

    setColor("#2695EB");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.text("AquaTrack", MARGIN, pageH - 6);

    setColor("#1C1C1C");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.text(
      "This is a system-generated bill summary. For queries contact your water authority.",
      MARGIN + 22,
      pageH - 6,
    );

    const pageNumText = "Page 1 of 1";
    setColor("#1C1C1C");
    doc.setFontSize(6.5);
    doc.text(
      pageNumText,
      W - MARGIN - doc.getTextWidth(pageNumText),
      pageH - 6,
    );

    const filename = `Bill_Estimation_${billDetails.meterName}_${monthLabel.replace(" ", "_")}.pdf`;

    // Try to save using the save method
    try {
      doc.save(filename);
      console.log("PDF downloaded successfully:", filename);
    } catch (saveError) {
      console.log("Save method failed, trying output method:", saveError);
      // Fallback: Use output and blob for manual download
      const blob = doc.output("blob");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      console.log("PDF downloaded using fallback method:", filename);
    }
  } catch (error) {
    console.error("Error generating PDF:", error);
    alert("Failed to generate PDF: " + error.message);
  }
}


const ExportPDF = {
  generatePDF: exportBillPDF,
  generateTariffReportPDF: (tariffRates = []) => {
    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const W = 210;
      const MARGIN = 16;
      const COL = W - MARGIN * 2;

      const hex2rgb = (hex) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return [r, g, b];
      };

      const setFill = (hex) => doc.setFillColor(...hex2rgb(hex));
      const setColor = (hex) => doc.setTextColor(...hex2rgb(hex));
      const setDraw = (hex) => doc.setDrawColor(...hex2rgb(hex));

      setFill("#00377F");
      doc.rect(0, 0, W, 26, "F");
      setFill("#2695EB");
      doc.rect(0, 26, W, 2.5, "F");

      setColor("#FFFFFF");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("Water Tariff Tier Report", MARGIN, 16);

      setColor("#E6FAFF");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(`Generated on ${new Date().toLocaleString("en-LK")}`, MARGIN, 23);

      let y = 36;
      setColor("#1C1C1C");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Tariff tiers", MARGIN, y);
      y += 6;

      setFill("#00377F");
      doc.rect(MARGIN, y, COL, 8, "F");
      setColor("#E6FAFF");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.text("MIN UNIT", MARGIN + 4, y + 5.3);
      doc.text("MAX UNIT", MARGIN + 44, y + 5.3);
      doc.text("RATE (Rs/m3)", MARGIN + 84, y + 5.3);
      doc.text("SERVICE CHARGE (Rs)", MARGIN + 130, y + 5.3);
      y += 8;

      const sortedRates = [...tariffRates].sort(
        (a, b) => Number(a.minUnit || 0) - Number(b.minUnit || 0),
      );

      sortedRates.forEach((row, index) => {
        const rowY = y + index * 9;
        setFill(index % 2 === 0 ? "#FFFFFF" : "#F1F2FC");
        doc.rect(MARGIN, rowY, COL, 9, "F");

        setColor("#1C1C1C");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.text(String(Number(row.minUnit ?? 0).toFixed(2)), MARGIN + 4, rowY + 6);
        doc.text(String(Number(row.maxUnit ?? 0).toFixed(2)), MARGIN + 44, rowY + 6);
        doc.text(String(Number(row.rate ?? 0).toFixed(2)), MARGIN + 84, rowY + 6);
        doc.text(String(Number(row.serviceCharge ?? 0).toFixed(2)), MARGIN + 130, rowY + 6);
      });

      if (sortedRates.length === 0) {
        setColor("#991B1B");
        doc.setFont("helvetica", "normal");
        doc.text("No tariff tiers available.", MARGIN + 4, y + 6);
      }

      y += Math.max(sortedRates.length, 1) * 9 + 10;
      setDraw("#E6FAFF");
      doc.setLineWidth(0.4);
      doc.line(MARGIN, y, MARGIN + COL, y);

      const fileName = `Tariff_Report_${new Date().toISOString().split("T")[0]}.pdf`;
      doc.save(fileName);
    } catch (error) {
      console.error("Error generating tariff report PDF:", error);
      alert("Failed to generate tariff report PDF");
    }
  },
};

export default ExportPDF;
