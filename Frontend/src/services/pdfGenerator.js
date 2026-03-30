import { jsPDF } from 'jspdf';

/**
 * Build a data object from a raw history record (handles both camelCase & snake_case keys)
 */
export function buildPDFData(h) {
  if (!h) return {};
  return {
    patientName: h.patientName || h.patient_name || 'Patient',
    date: h.date
      ? new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
      : new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
    finalScore: h.finalScore ?? h.final_score ?? 0,
    riskLevel: h.riskLevel || h.risk_level || 'Low',
    cognitiveScore: h.cognitiveScore ?? h.cognitive_score ?? 0,
    memoryScore: h.memoryScore ?? h.memory_score ?? 0,
    reactionScore: h.reactionScore ?? h.reaction_score ?? 0,
    patternScore: h.patternScore ?? h.pattern_score ?? 0,
    trailScore: h.trailScore ?? h.trail_score ?? 0,
    clockScore: h.clockScore ?? h.clock_score ?? 0,
    speechScore: h.speechScore ?? h.speech_score ?? 0,
    facialScore: h.facialScore ?? h.facial_score ?? 0,
    speechSkipped: h.speechSkipped || h.speech_skipped || false,
    facialSkipped: h.facialSkipped || h.facial_skipped || false,
  };
}

/**
 * Force-download a blob as a file
 */
function forceDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = fileName; // Ensure filename always has .pdf
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 250);
}

/**
 * Generate, Open and Download a professional Cogniscan assessment PDF.
 * This version ensures the PDF opens in a new tab automatically.
 */
export function generateAssessmentPDF(input) {
  try {
    // Normalize input
    const data =
      input && ('finalScore' in input || 'final_score' in input)
        ? buildPDFData(input)
        : input || {};

    const {
      patientName = 'Patient',
      date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      finalScore = 0,
      riskLevel = 'Low',
      cognitiveScore = 0,
      memoryScore = 0,
      reactionScore = 0,
      patternScore = 0,
      trailScore = 0,
      clockScore = 0,
      speechScore = 0,
      facialScore = 0,
      speechSkipped = false,
      facialSkipped = false,
    } = data;

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 18;
    const contentW = pageW - margin * 2;
    let y = 20;

    /* ── helpers ── */
    const newPageIfNeeded = (needed = 20) => {
      if (y + needed > pageH - 18) {
        doc.addPage();
        y = 20;
      }
    };

    const centerText = (text, yPos, size = 12, style = 'normal') => {
      doc.setFontSize(size);
      doc.setFont('helvetica', style);
      doc.text(String(text), pageW / 2, yPos, { align: 'center' });
    };

    const drawLine = (yPos) => {
      doc.setDrawColor(200, 190, 170);
      doc.setLineWidth(0.4);
      doc.line(margin, yPos, pageW - margin, yPos);
    };

    const getGrade = (s) => {
      if (s >= 90) return 'A+';
      if (s >= 80) return 'A';
      if (s >= 70) return 'B';
      if (s >= 60) return 'C';
      if (s >= 50) return 'D';
      return 'F';
    };

    const getStatus = (s) => (s >= 80 ? 'Normal' : s >= 50 ? 'Monitor' : 'Concern');
    const riskColor = riskLevel === 'Low' ? [46, 125, 50] : riskLevel === 'Medium' ? [230, 81, 0] : [198, 40, 40];

    /* ── HEADER ── */
    doc.setFillColor(91, 58, 41);
    doc.rect(0, 0, pageW, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('courier', 'bold');
    doc.text('COGNISCAN', margin, 13);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('Cognitive Assessment Report', margin, 25);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('AI-Powered Early Cognitive Decline Detection', margin, 33);
    doc.setFontSize(8);
    doc.text(String(date), pageW - margin, 13, { align: 'right' });
    doc.text(`Patient: ${patientName}`, pageW - margin, 22, { align: 'right' });
    doc.setTextColor(62, 39, 35);
    y = 52;

    /* ── SUMMARY BOXES ── */
    const boxW = (contentW - 16) / 3;
    [
      { label: 'Final Score', value: `${finalScore}/100`, col: riskColor },
      { label: 'Risk Level', value: String(riskLevel), col: riskColor },
      { label: 'Grade', value: getGrade(finalScore), col: [91, 58, 41] },
    ].forEach((box, i) => {
      const x = margin + i * (boxW + 8);
      doc.setFillColor(245, 240, 232);
      doc.roundedRect(x, y, boxW, 26, 3, 3, 'F');
      doc.setFontSize(15);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...box.col);
      doc.text(String(box.value), x + boxW / 2, y + 13, { align: 'center' });
      doc.setTextColor(141, 110, 99);
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.text(box.label.toUpperCase(), x + boxW / 2, y + 21, { align: 'center' });
    });
    doc.setTextColor(62, 39, 35);
    y += 34;

    /* ── COGNITIVE TASK TABLE ── */
    newPageIfNeeded(70);
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text('Cognitive Task Performance', margin, y);
    y += 3;
    drawLine(y);
    y += 7;

    const cols = [margin, margin + 52, margin + 92, margin + 117, margin + 142];
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(141, 110, 99);
    ['TASK', 'DOMAIN', 'SCORE', 'GRADE', 'STATUS'].forEach((h, i) => doc.text(h, cols[i], y));
    y += 3;
    drawLine(y);
    y += 6;

    [
      { name: 'Memory Recall', domain: 'Short-term memory', score: memoryScore },
      { name: 'Reaction Time', domain: 'Processing speed', score: reactionScore },
      { name: 'Pattern Recognition', domain: 'Logical reasoning', score: patternScore },
      { name: 'Trail Making', domain: 'Sequential processing', score: trailScore },
      { name: 'Clock Drawing', domain: 'Visuospatial ability', score: clockScore },
    ].forEach((t) => {
      const sc = t.score || 0;
      const sCol = sc >= 80 ? [46, 125, 50] : sc >= 50 ? [230, 81, 0] : [198, 40, 40];
      doc.setTextColor(62, 39, 35);
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.text(t.name, cols[0], y);
      doc.setTextColor(141, 110, 99);
      doc.setFontSize(7.5);
      doc.text(t.domain, cols[1], y);
      doc.setTextColor(...sCol);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(String(sc), cols[2], y);
      doc.text(getGrade(sc), cols[3], y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text(getStatus(sc), cols[4], y);
      const bx = cols[2] + 16, bw = 22;
      doc.setFillColor(237, 232, 221);
      doc.roundedRect(bx, y - 3, bw, 2.5, 1, 1, 'F');
      doc.setFillColor(...sCol);
      doc.roundedRect(bx, y - 3, Math.max(bw * (sc / 100), 0.5), 2.5, 1, 1, 'F');
      y += 9;
    });
    y += 4;

    /* ── MULTIMODAL ANALYSIS ── */
    newPageIfNeeded(50);
    doc.setTextColor(62, 39, 35);
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text('Multimodal Analysis', margin, y);
    y += 3;
    drawLine(y);
    y += 8;

    const modW = (contentW - 12) / 3;
    [
      { label: 'Cognitive', score: cognitiveScore, weight: '40%', color: [91, 58, 41], skipped: false },
      { label: 'Speech', score: speechScore || 0, weight: '35%', color: [21, 101, 192], skipped: speechSkipped },
      { label: 'Facial', score: facialScore || 0, weight: '25%', color: [123, 31, 162], skipped: facialSkipped },
    ].forEach((m, i) => {
      const x = margin + i * (modW + 6);
      doc.setFillColor(245, 240, 232);
      doc.roundedRect(x, y, modW, 26, 3, 3, 'F');
      doc.setFillColor(...(m.skipped ? [200, 190, 170] : m.color));
      doc.rect(x, y + 2, 2.5, 22, 'F');
      doc.setTextColor(...(m.skipped ? [141, 110, 99] : m.color));
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text(m.skipped ? '--' : String(m.score), x + modW / 2, y + 13, { align: 'center' });
      doc.setTextColor(141, 110, 99);
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.text(m.skipped ? 'Skipped' : `${m.label} (${m.weight})`, x + modW / 2, y + 21, { align: 'center' });
    });
    y += 34;

    /* ── RECOMMENDATIONS ── */
    newPageIfNeeded(50);
    doc.setTextColor(62, 39, 35);
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text('Clinical Recommendations', margin, y);
    y += 3;
    drawLine(y);
    y += 7;

    const recs =
      riskLevel === 'Low'
        ? [
            'Cognitive function within normal range. Continue monthly screenings.',
            'Maintain physical activity, social engagement, and brain-stimulating activities.',
          ]
        : riskLevel === 'Medium'
        ? [
            'Mild cognitive indicators detected. Schedule neurological consultation within 2 weeks.',
            'Repeat assessment in 2 weeks to track trajectory.',
            'Review current medications with physician.',
          ]
        : [
            'Significant cognitive decline indicators. Immediate neurological evaluation recommended.',
            'Consider MRI/CT brain imaging and comprehensive neuropsychological testing.',
            'Inform caregiver and family members. Assign daily assistance if needed.',
            'Discuss cholinesterase inhibitor therapy with neurologist.',
          ];

    const recBg = riskLevel === 'Low' ? [232, 245, 233] : riskLevel === 'Medium' ? [255, 243, 224] : [255, 235, 238];
    recs.forEach((rec) => {
      const lines = doc.splitTextToSize(String(rec), contentW - 12);
      const rH = lines.length * 5 + 6;
      newPageIfNeeded(rH + 4);
      doc.setFillColor(...recBg);
      doc.roundedRect(margin, y - 3, contentW, rH, 2, 2, 'F');
      doc.setTextColor(93, 64, 55);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text(lines, margin + 7, y + 2);
      y += rH + 4;
    });
    y += 10;

    /* ── FOOTER & DISCLAIMER ── */
    newPageIfNeeded(20);
    drawLine(y);
    y += 7;
    doc.setTextColor(141, 110, 99);
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'italic');
    centerText('This is an AI screening tool and not a medical diagnosis. Consult a doctor for evaluation.', y, 6.5, 'italic');
    
    // Save/Download with Auto-Open
    const fileName = `Cogniscan_Report_${patientName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
    
    // Create Blob and Open in New Tab (Auto-Open)
    const pdfBlob = doc.output('blob');
    const blobUrl = URL.createObjectURL(pdfBlob);
    window.open(blobUrl, '_blank');
    
    // Also trigger the actual download with filename
    forceDownload(pdfBlob, fileName);

    return true;
  } catch (err) {
    console.error('PDF generation failed:', err);
    alert('Failed to generate PDF. Please try again.');
    return false;
  }
}
