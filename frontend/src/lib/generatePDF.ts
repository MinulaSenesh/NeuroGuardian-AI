import jsPDF from "jspdf";
import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";

interface PDFData {
  name: string;
  email: string;
  occupation: string;
  sleepTarget: number;
  wellnessScore: number;
  burnoutRisk: string;
  focusRisk: string;
  aiExplanation: string;
  avgMood: number;
  avgEnergy: number;
  avgStress: number;
  moodEntries: number;
  journals: any[];
  moods: any[];
  stressLogs: any[];
  habits: any[];
  generatedAt: string;
}

const getIconBase64 = (): Promise<string> => {
  return new Promise((resolve) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="64" height="64"><rect x="0" y="0" width="32" height="32" rx="8" fill="#4A8B8B"/><g transform="translate(4, 4)" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/></g></svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve(""); 
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
};

export async function generateWellnessReport(data: PDFData) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const W = 210;
  const margin = 20;
  let y = 0;

  // ── COLORS ──────────────────────────────────────────────
  const teal      = [42, 110, 110] as [number,number,number];
  const tealLight = [74, 139, 139] as [number,number,number];
  const tealBg    = [232, 244, 244] as [number,number,number];
  const dark      = [30, 40, 40]   as [number,number,number];
  const muted     = [120, 150, 150] as [number,number,number];
  const white     = [255, 255, 255] as [number,number,number];
  const green     = [34, 197, 94]  as [number,number,number];
  const amber     = [245, 158, 11] as [number,number,number];
  const red       = [239, 68, 68]  as [number,number,number];

  const riskColor = (risk: string): [number,number,number] => {
    if (risk === "HIGH") return red;
    if (risk === "MEDIUM") return amber;
    return green;
  };

  const scoreColor = (score: number): [number,number,number] => {
    if (score >= 70) return green;
    if (score >= 50) return amber;
    return red;
  };

  // ── HEADER ───────────────────────────────────────────────
  doc.setFillColor(...teal);
  doc.rect(0, 0, W, 45, "F");

  // Logo rendering via SVG-to-Base64 Canvas Pipeline
  const iconBase64 = await getIconBase64();
  if (iconBase64) {
    doc.addImage(iconBase64, "PNG", margin, 14, 16, 16);
  } else {
    doc.setFillColor(...tealLight);
    doc.circle(margin + 8, 22, 8, "F");
    doc.setTextColor(...white);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("NG", margin + 4.5, 25.5);
  }

  // Title
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("NeuroGuardian AI", margin + 22, 20);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Personal Wellness Report", margin + 22, 28);

  // Date
  doc.setFontSize(8);
  doc.setTextColor(200, 230, 230);
  doc.text(`Generated: ${data.generatedAt}`, W - margin, 38, {align:"right"});

  y = 55;

  // ── USER INFO CARD ───────────────────────────────────────
  doc.setFillColor(...tealBg);
  doc.roundedRect(margin, y, W - margin*2, 28, 3, 3, "F");

  doc.setTextColor(...teal);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(data.name || "User", margin + 6, y + 10);

  doc.setTextColor(...muted);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`${data.occupation || "—"}  ·  ${data.email}`, margin + 6, y + 18);
  doc.text(`Sleep Target: ${data.sleepTarget}h/night`, margin + 6, y + 24);

  // Wellness score circle on right
  const cx = W - margin - 18;
  const cy = y + 14;
  doc.setFillColor(...scoreColor(data.wellnessScore));
  doc.circle(cx, cy, 12, "F");
  doc.setTextColor(...white);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(`${data.wellnessScore}`, cx, cy + 1.5, {align:"center"});
  doc.setFontSize(6);
  doc.text("SCORE", cx, cy + 6, {align:"center"});

  y += 36;

  // ── SECTION: RISK METRICS ───────────────────────────────
  doc.setTextColor(...dark);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Risk Assessment", margin, y);
  y += 6;

  const metrics = [
    {label:"Burnout Risk",  value:data.burnoutRisk,  color:riskColor(data.burnoutRisk)},
    {label:"Focus Risk",    value:data.focusRisk,    color:riskColor(data.focusRisk)},
    {label:"Wellness Score",value:`${data.wellnessScore}%`, color:scoreColor(data.wellnessScore)},
  ];

  const cardW = (W - margin*2 - 8) / 3;
  metrics.forEach((m, i) => {
    const x = margin + i * (cardW + 4);
    doc.setFillColor(245, 250, 250);
    doc.roundedRect(x, y, cardW, 22, 2, 2, "F");
    doc.setDrawColor(...m.color);
    doc.setLineWidth(0.8);
    doc.roundedRect(x, y, cardW, 22, 2, 2, "S");

    doc.setTextColor(...muted);
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.text(m.label.toUpperCase(), x + cardW/2, y + 7, {align:"center"});

    doc.setTextColor(...m.color);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(m.value, x + cardW/2, y + 17, {align:"center"});
  });

  y += 30;

  // ── SECTION: WELLNESS METRICS ────────────────────────────
  doc.setTextColor(...dark);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Wellness Metrics", margin, y);
  y += 6;

  const bars = [
    {label:"Average Mood",   value:data.avgMood,   max:5,  color:teal},
    {label:"Average Energy", value:data.avgEnergy, max:5,  color:tealLight},
    {label:"Stress Level",   value:data.avgStress, max:10, color:riskColor(data.burnoutRisk)},
  ];

  bars.forEach(bar => {
    doc.setFillColor(240, 248, 248);
    doc.roundedRect(margin, y, W - margin*2, 12, 2, 2, "F");

    const pct = Math.min(bar.value / bar.max, 1);
    const barW = (W - margin*2 - 50) * pct;
    doc.setFillColor(...bar.color);
    doc.roundedRect(margin + 45, y + 3.5, barW, 5, 1, 1, "F");

    doc.setTextColor(...muted);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text(bar.label, margin + 4, y + 8);

    doc.setTextColor(...dark);
    doc.setFont("helvetica", "bold");
    doc.text(`${bar.value.toFixed(1)} / ${bar.max}`, W - margin - 4, y + 8, {align:"right"});

    y += 15;
  });

  doc.setTextColor(...muted);
  doc.setFontSize(8);
  doc.text(`Total mood entries logged: ${data.moodEntries}`, margin, y);
  y += 10;

  // ── SECTION: AI INSIGHT ──────────────────────────────────
  doc.setFillColor(...teal);
  doc.roundedRect(margin, y, W - margin*2, 6, 2, 2, "F");
  doc.setTextColor(...white);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("AI Insight", margin + 4, y + 4.2);
  y += 10;

  doc.setFillColor(240, 248, 248);
  doc.roundedRect(margin, y, W - margin*2, 22, 2, 2, "F");
  doc.setTextColor(...dark);
  doc.setFontSize(9);
  doc.setFont("helvetica", "italic");

  const explanation = data.aiExplanation || "No AI analysis available yet.";
  const lines = doc.splitTextToSize(explanation, W - margin*2 - 8);
  doc.text(lines, margin + 4, y + 7);
  y += 26;

  // ── FOOTER PAGE 1 ────────────────────────────────────────
  drawFooter(doc, W);

  // ============================================================================
  // PAGE 2: TREND ANALYTICS & HABITS
  // ============================================================================
  doc.addPage();
  drawPageHeader(doc, "Trend Analytics & Habit Adherence", W, margin, teal, tealLight, white);
  y = 45;

  // ── SECTION: MOOD TREND CHART ─────────────────────────────
  doc.setTextColor(...dark);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("7-Day Emotional Trend (Native Chart)", margin, y);
  y += 8;

  doc.setFillColor(248, 250, 250);
  doc.roundedRect(margin, y, W - margin*2, 60, 3, 3, "F");

  if (data.moods && data.moods.length > 0) {
    const chartW = W - margin * 2 - 20;
    const chartH = 40;
    const chartX = margin + 10;
    const chartY = y + 10;
    const maxVal = 5;
    
    // Draw gridlines
    doc.setDrawColor(220, 230, 230);
    doc.setLineWidth(0.2);
    for (let i = 0; i <= 5; i++) {
        const lineY = chartY + chartH - (i / 5) * chartH;
        doc.line(chartX, lineY, chartX + chartW, lineY);
        doc.setTextColor(...muted);
        doc.setFontSize(6);
        doc.text(i.toString(), chartX - 4, lineY + 2);
    }
    
    // Draw Bars
    const recentMoods = [...data.moods].slice(0, 7).reverse();
    const barW = (chartW / 7) - 4;
    recentMoods.forEach((m:any, i:number) => {
        const bx = chartX + i * (chartW / 7) + 2;
        const bh = (m.score / maxVal) * chartH;
        const by = chartY + chartH - bh;
        
        doc.setFillColor(...scoreColor((m.score/5)*100));
        doc.rect(bx, by, barW, bh, "F");
        
        // Date label
        doc.setTextColor(...dark);
        doc.setFontSize(6);
        const dayStr = new Date(m.timestamp).toLocaleDateString("en-US", {weekday:"short"});
        doc.text(dayStr, bx + barW/2, chartY + chartH + 5, {align:"center"});
    });
  } else {
    doc.setTextColor(...muted);
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text("Not enough mood data to generate a trend chart.", margin + 10, y + 30);
  }
  y += 75;

  // ── SECTION: HABIT ADHERENCE ─────────────────────────────
  doc.setTextColor(...dark);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Daily Habit Adherence", margin, y);
  y += 8;

  if (data.habits && data.habits.length > 0) {
    data.habits.forEach((h:any) => {
      if (y > 260) {
        drawFooter(doc, W);
        doc.addPage();
        y = 30;
      }
      doc.setFillColor(245, 250, 250);
      doc.roundedRect(margin, y, W - margin*2, 14, 2, 2, "F");
      
      doc.setFillColor(...(h.doneToday ? green : muted));
      doc.circle(margin + 8, y + 7, 3, "F");
      
      doc.setTextColor(...dark);
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text(String(h.name || "Unnamed Habit"), margin + 14, y + 8);
      
      doc.setTextColor(...muted);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(`Current Streak: ${h.currentStreak || 0} days`, W - margin - 5, y + 8, {align:"right"});
      y += 18;
    });
  } else {
    doc.setTextColor(...muted);
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text("No active habits being tracked currently.", margin, y + 5);
    y += 15;
  }
  drawFooter(doc, W);

  // ============================================================================
  // PAGE 3: JOURNAL & REFLECTIONS
  // ============================================================================
  doc.addPage();
  drawPageHeader(doc, "Journal Entries & Reflections", W, margin, teal, tealLight, white);
  y = 45;

  if (data.journals && data.journals.length > 0) {
    const moodColors: Record<string, [number,number,number]> = {
      POSITIVE: green, HAPPY: green, GRATEFUL: green,
      NEGATIVE: red, SAD: red, ANXIOUS: red,
      STRESSED: amber, NEUTRAL: muted,
    };

    data.journals.slice(0, 8).forEach(j => {
      // Pagination check
      if (y > 240) {
        drawFooter(doc, W);
        doc.addPage();
        drawPageHeader(doc, "Journal Entries (Continued)", W, margin, teal, tealLight, white);
        y = 45;
      }
      
      const color = moodColors[j.moodTag] || muted;
      const date = new Date(j.timestamp).toLocaleDateString("en-US", {month:"short", day:"numeric", hour:"2-digit", minute:"2-digit"});
      
      doc.setFillColor(248, 252, 252);
      doc.roundedRect(margin, y, W - margin*2, 28, 2, 2, "F");
      doc.setFillColor(...color);
      doc.roundedRect(margin, y, 3, 28, 1, 1, "F");

      doc.setTextColor(...color);
      doc.setFontSize(7);
      doc.setFont("helvetica", "bold");
      doc.text(`${j.moodTag}  ·  ${date}`, margin + 7, y + 6);

      doc.setTextColor(...dark);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      
      // Wraps long journal text automatically
      const jLines = doc.splitTextToSize(String(j.content || "Empty Entry"), W - margin*2 - 12);
      doc.text(jLines.slice(0, 5), margin + 7, y + 12);
      y += 32;
    });
  } else {
    doc.setTextColor(...muted);
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text("No journal entries logged recently.", margin, y + 5);
  }

  drawFooter(doc, W);

  // ── SAVE ────────────────────────────────────────────────
  const fileName = `NeuroGuardian_Report_${data.name.replace(" ","_")}_${new Date().toISOString().split("T")[0]}.pdf`;
  
  if (Capacitor.isNativePlatform()) {
    try {
      const pdfBase64 = doc.output("datauristring") as string;
      const base64Data = pdfBase64.split(",")[1];
      
      const file = await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Cache,
      });
      
      await Share.share({
        title: "NeuroGuardian Wellness Report",
        text: "Here is your latest wellness report from NeuroGuardian AI.",
        url: file.uri,
        dialogTitle: "Save or Share Report",
      });
    } catch (e) {
      console.error("Failed to share PDF natively:", e);
      alert("Error generating native PDF report.");
    }
  } else {
    doc.save(fileName);
  }
}

// ── UTILITY FUNCTIONS ───────────────────────────────────────
function drawFooter(doc: any, W: number) {
  const footerY = 287;
  doc.setFillColor(42, 110, 110);
  doc.rect(0, footerY, W, 10, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.text("NeuroGuardian AI  ·  Your Privacy First Wellness Companion  ·  Data is private and encrypted", W/2, footerY + 6, {align:"center"});
}

function drawPageHeader(doc: any, title: string, W: number, margin: number, teal: any, tealLight: any, white: any) {
  doc.setFillColor(...teal);
  doc.rect(0, 0, W, 30, "F");
  doc.setFillColor(...tealLight);
  doc.circle(margin + 8, 15, 6, "F");
  doc.setTextColor(...white);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("NG", margin + 5.5, 17.5);
  doc.setFontSize(16);
  doc.text(title, margin + 20, 17);
}
