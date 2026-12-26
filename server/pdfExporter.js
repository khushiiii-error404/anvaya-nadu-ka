// ============================================================================
// ANVAYA NĀDU — STYLED ITINERARY & BUDGET PDF GENERATOR (PDFKIT)
// Visual identity matches Anvaya Nādu: Deep Navy (#05070B), Warm Sandstone
// (#F4EDE2 / #FCF9F4), Heritage Red (#D62828), Gold (#FFC928), Ink (#0f172a).
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import {
  DESTINATIONS,
  UNIVERSAL_EMERGENCY_HELPLINES,
  getEmergencyHelplinesForArea
} from '../catalog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const LOGO_PATH = path.join(
  ROOT_DIR,
  'public',
  'assets',
  'aistudio',
  'file_00000000ffd082118deb0b8000ab3c2a_540d7910.png'
);

const COLORS = {
  navy: '#05070B',
  ink: '#0f172a',
  body: '#334155',
  muted: '#64748b',
  linen: '#FCF9F4',
  sandstone: '#F4EDE2',
  sandstoneBorder: '#D8C9B4',
  hairline: '#E5DCCF',
  red: '#D62828',
  gold: '#FFC928',
  white: '#FFFFFF',
  okBg: '#ECFDF5',
  okText: '#065F46',
  warnBg: '#FEF2F2',
  warnText: '#991B1B'
};

const BUDGET_COLOR_MAP = {
  Transport: '#05070B',
  Stay: '#0f172a',
  Food: '#D62828',
  'Entry / activities': '#FFC928',
  'Local transport': '#475569',
  Buffer: '#94A3B8'
};

const DEST_IMAGE_MAP = new Map(
  DESTINATIONS.map((d) => {
    const clean = String(d.thumbnail || '').replace(/^\.\//, '');
    return [d.slug, path.basename(clean)];
  })
);

/**
 * Standard PDFKit fonts (Helvetica / Times-Roman) use WinAnsi encoding, so
 * replace symbols outside WinAnsi (₹, →, em/en dashes when safe, etc.) cleanly.
 */
function pdfText(value, fallback = '') {
  const raw = String(value ?? fallback);
  return raw
    .replace(/\u20B9/g, 'Rs. ')
    .replace(/\u2192/g, '->')
    .replace(/\u00B7/g, '|')
    .replace(/\u00D7/g, 'x')
    .replace(/\u2014|\u2013/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u0101/g, 'a')
    .replace(/\u0100/g, 'A')
    .replace(/\u2022/g, '|')
    .replace(/\s+/g, ' ')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    .trim();
}

function fmtInr(amount) {
  const num = Math.round(Number(amount) || 0);
  return `Rs. ${num.toLocaleString('en-IN')}`;
}

function resolveSafeDestinationImage(slug) {
  const fileName = DEST_IMAGE_MAP.get(String(slug || '').toLowerCase());
  if (!fileName || !/^[a-z0-9_-]+\.(jpg|jpeg|png)$/i.test(fileName)) return null;
  const full = path.join(ROOT_DIR, fileName);
  return fs.existsSync(full) ? full : null;
}

export function buildTripPdfFilename(plan) {
  const slug = String(plan?.request?.destinationSlug || 'karnataka-heritage')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .slice(0, 40) || 'karnataka-heritage';
  return `anvaya-nadu-${slug}-itinerary.pdf`;
}

export function generateTripPdfBuffer(payload = {}) {
  return new Promise((resolve, reject) => {
    try {
      const plan = payload.plan && typeof payload.plan === 'object' ? payload.plan : null;
      const draft = payload.budgetDraft && typeof payload.budgetDraft === 'object' ? payload.budgetDraft : null;

      const req = plan?.request && typeof plan.request === 'object' ? plan.request : {};
      const origin = pdfText(req.origin || 'Bengaluru');
      const destSlug = String(req.destinationSlug || 'hampi').toLowerCase();
      const destObj = DESTINATIONS.find((d) => d.slug === destSlug);
      const destName = pdfText(req.destinationName || destObj?.name || 'Karnataka Heritage');
      const daysCount = Math.max(1, Number(draft?.days || req.days || plan?.days?.length || 3));
      const travellers = Math.max(1, Number(draft?.travellers || req.travellers || 2));
      const pace = pdfText(req.pace || 'balanced');
      const isSenior = Boolean(plan?.seniorFriendly || req.seniorFriendly);
      const foodLabel = pdfText(req.foodPreferenceLabel || '');
      const tripTitle = pdfText(plan?.tripTitle || `${origin} to ${destName} Heritage Journey`);
      const trailName = pdfText(plan?.trailName || 'Karnataka Heritage Trail');
      const summary = pdfText(plan?.summary || '');
      const routeRationale = pdfText(plan?.routeRationale || '');
      const bestTimeNote = pdfText(plan?.bestTimeNote || '');
      const disclaimer = pdfText(
        plan?.disclaimer ||
        'Budget figures are illustrative planning estimates, not live booking quotes. Verify current transport, stay, and ASI entry fees before travel.'
      );

      const budgetItems = Array.isArray(draft?.items) && draft.items.length > 0
        ? draft.items
        : Array.isArray(plan?.budget?.items)
          ? plan.budget.items
          : [];
      const totalInr = budgetItems.reduce((s, i) => s + Math.max(0, Math.round(Number(i?.amountInr) || 0)), 0);
      const targetInr = Math.max(0, Math.round(Number(draft?.targetBudgetInr || plan?.budget?.targetBudgetInr || req.budgetInr || totalInr)));
      const deltaInr = targetInr - totalInr;
      const withinBudget = totalInr <= targetInr;

      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 36, bottom: 24, left: 42, right: 42 },
        bufferPages: true,
        info: {
          Title: tripTitle,
          Author: 'Anvaya Nadu',
          Subject: 'Karnataka Heritage Travel Itinerary & Budget Summary'
        }
      });

      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageW = doc.page.width;
      const pageH = doc.page.height;
      const marginX = 42;
      const contentW = pageW - marginX * 2;
      const bottomLimit = pageH - 46;

      const paintPageCanvas = () => {
        doc.save();
        doc.rect(0, 0, pageW, pageH).fill(COLORS.linen);
        doc.restore();
      };

      const ensureSpace = (neededHeight) => {
        if (doc.y + neededHeight > bottomLimit) {
          doc.addPage();
          paintPageCanvas();
          doc.y = 44;
        }
      };

      const drawSectionHeading = (kicker, title, minAfter = 0) => {
        ensureSpace(50 + minAfter);
        const startY = doc.y + 4;
        doc.font('Helvetica-Bold').fontSize(8).fillColor(COLORS.red)
          .text(pdfText(kicker), marginX, startY, { width: contentW, characterSpacing: 0.9 });
        const titleY = doc.y + 2;
        doc.font('Times-Bold').fontSize(14).fillColor(COLORS.ink)
          .text(pdfText(title), marginX, titleY, { width: contentW });
        const lineY = doc.y + 4;
        doc.save();
        doc.moveTo(marginX, lineY).lineTo(marginX + contentW, lineY)
          .lineWidth(0.75).strokeColor(COLORS.sandstoneBorder).stroke();
        doc.restore();
        doc.y = lineY + 8;
      };

      // ----------------------------------------------------------------------
      // PAGE 1: DEEP NAVY ANVAYA NADU MASTHEAD & HERO
      // ----------------------------------------------------------------------
      paintPageCanvas();

      const heroImgPath = resolveSafeDestinationImage(destSlug);
      const heroTextW = heroImgPath ? contentW - 178 : contentW;
      const trailLine = `${trailName}${isSenior ? '  |  Senior Citizen Mode' : ''}`;
      doc.font('Helvetica-Bold').fontSize(8);
      const trailH = doc.heightOfString(trailLine, { width: heroTextW });
      doc.font('Times-Bold').fontSize(19.5);
      const titleH = doc.heightOfString(tripTitle, { width: heroTextW, lineGap: 2 });
      const headerH = Math.max(148, Math.ceil(70 + trailH + 6 + titleH + 22));

      doc.save();
      doc.rect(0, 0, pageW, headerH).fill(COLORS.navy);
      // Gold hairline rule beneath header matching site-footer & header motif
      doc.rect(0, headerH - 3, pageW, 3).fill(COLORS.gold);
      doc.restore();

      let titleX = marginX;
      if (fs.existsSync(LOGO_PATH)) {
        try {
          doc.image(LOGO_PATH, marginX, 24, { width: 32, height: 32, fit: [32, 32] });
          titleX = marginX + 42;
        } catch {
          titleX = marginX;
        }
      }

      doc.font('Times-Bold').fontSize(14).fillColor(COLORS.white)
        .text('Anvaya Nadu', titleX, 25, { width: 220 });
      doc.font('Helvetica').fontSize(8.5).fillColor('#CBD5E1')
        .text('Karnataka Living Heritage  |  Travel Itinerary', titleX, 43, { width: 300 });

      if (heroImgPath) {
        try {
          const imgY = Math.round((headerH - 96) / 2);
          doc.save();
          doc.roundedRect(pageW - marginX - 160, imgY, 160, 96, 6).clip();
          doc.image(heroImgPath, pageW - marginX - 160, imgY, { width: 160, height: 96, cover: [160, 96] });
          doc.restore();
          doc.save();
          doc.roundedRect(pageW - marginX - 160, imgY, 160, 96, 6)
            .lineWidth(1).strokeColor('#334155').stroke();
          doc.restore();
        } catch {
          // Ignore image decode issues cleanly
        }
      }

      doc.font('Helvetica-Bold').fontSize(8).fillColor(COLORS.gold)
        .text(trailLine, marginX, 70, { width: heroTextW });
      doc.font('Times-Bold').fontSize(19.5).fillColor(COLORS.white)
        .text(tripTitle, marginX, 70 + trailH + 6, { width: heroTextW, lineGap: 2 });

      doc.y = headerH + 16;

      // Key Trip Metadata Strip (Warm Sandstone Box)
      const cols = [
        { label: 'ROUTE', value: `${origin} -> ${destName}`, weight: 1.45 },
        { label: 'DURATION', value: `${daysCount} Day${daysCount === 1 ? '' : 's'}`, weight: 0.9 },
        { label: 'GROUP', value: `${travellers} Traveller${travellers === 1 ? '' : 's'}`, weight: 0.95 },
        { label: 'PACE', value: pace.charAt(0).toUpperCase() + pace.slice(1), weight: 0.85 },
        { label: 'EST. TOTAL', value: fmtInr(totalInr), weight: 1.0 }
      ];
      const totalWeight = cols.reduce((s, c) => s + c.weight, 0);
      const colWidths = cols.map((c) => (c.weight / totalWeight) * contentW);

      let maxValH = 12;
      cols.forEach((col, i) => {
        doc.font('Helvetica-Bold').fontSize(9.2);
        const vh = doc.heightOfString(pdfText(col.value), { width: colWidths[i] - 16, lineGap: 1 });
        if (vh > maxValH) maxValH = vh;
      });
      const metaBoxH = Math.max(54, Math.ceil(26 + maxValH + 12));
      const metaY = doc.y;

      doc.save();
      doc.roundedRect(marginX, metaY, contentW, metaBoxH, 6)
        .fillAndStroke(COLORS.sandstone, COLORS.sandstoneBorder);
      doc.restore();

      let colStartX = marginX;
      cols.forEach((col, i) => {
        const cw = colWidths[i];
        const cx = colStartX + 9;
        if (i > 0) {
          doc.save();
          doc.moveTo(colStartX, metaY + 10)
            .lineTo(colStartX, metaY + metaBoxH - 10)
            .lineWidth(0.5).strokeColor(COLORS.sandstoneBorder).stroke();
          doc.restore();
        }
        doc.font('Helvetica-Bold').fontSize(6.8).fillColor(COLORS.muted)
          .text(col.label, cx, metaY + 11, { width: cw - 16, lineBreak: false });
        doc.font('Helvetica-Bold').fontSize(9.2).fillColor(COLORS.ink)
          .text(pdfText(col.value), cx, metaY + 24, { width: cw - 16, lineGap: 1 });
        colStartX += cw;
      });

      doc.y = metaY + metaBoxH + 16;

      // Summary & Timing Notes
      if (summary || bestTimeNote || foodLabel) {
        const lines = [];
        if (summary) lines.push({ text: summary, bold: false });
        if (bestTimeNote) lines.push({ text: `Best Timing: ${bestTimeNote}`, bold: true });
        if (foodLabel && foodLabel.toLowerCase() !== 'no specific preference') {
          lines.push({ text: `Food Preference: ${foodLabel}${req.foodNotes ? ` (${pdfText(req.foodNotes)})` : ''}`, bold: true });
        }
        let estH = 22;
        lines.forEach((l) => {
          doc.font(l.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(9.2);
          estH += doc.heightOfString(l.text, { width: contentW - 28, lineGap: 2 }) + 6;
        });
        ensureSpace(estH + 8);
        const boxY = doc.y;
        doc.save();
        doc.roundedRect(marginX, boxY, contentW, estH, 6)
          .fillAndStroke(COLORS.white, COLORS.hairline);
        doc.restore();
        let ty = boxY + 12;
        lines.forEach((l) => {
          doc.font(l.bold ? 'Helvetica-Bold' : 'Helvetica')
            .fontSize(9.2)
            .fillColor(l.bold ? COLORS.ink : COLORS.body)
            .text(l.text, marginX + 14, ty, { width: contentW - 28, lineGap: 2 });
          ty = doc.y + 5;
        });
        doc.y = boxY + estH + 12;
      }

      // ----------------------------------------------------------------------
      // ROUTE CORRIDOR
      // ----------------------------------------------------------------------
      const corridor = Array.isArray(plan?.routeCorridor) ? plan.routeCorridor : [];
      if (corridor.length > 0) {
        drawSectionHeading('ORDERED ROUTE', 'Personalized Route Corridor');

        // Compact route sequence chain bar (Origin -> Stop 1 -> Stop 2 -> ...)
        const chainStops = [origin, ...corridor.map((s, idx) => pdfText(s?.stopName || `Stop ${idx + 1}`))];
        const chainText = chainStops.join('  ->  ');
        doc.font('Helvetica-Bold').fontSize(8.4);
        const chainH = doc.heightOfString(chainText, { width: contentW - 24, lineGap: 2 });
        const chainBoxH = chainH + 16;
        ensureSpace(chainBoxH + 10);
        const chainY = doc.y;
        doc.save();
        doc.roundedRect(marginX, chainY, contentW, chainBoxH, 5)
          .fillAndStroke(COLORS.sandstone, COLORS.sandstoneBorder);
        doc.restore();
        doc.font('Helvetica-Bold').fontSize(8.4).fillColor(COLORS.ink)
          .text(chainText, marginX + 12, chainY + 8, { width: contentW - 24, lineGap: 2 });
        doc.y = chainY + chainBoxH + 10;

        if (routeRationale) {
          doc.font('Helvetica-Oblique').fontSize(8.8).fillColor(COLORS.body);
          const ratH = doc.heightOfString(routeRationale, { width: contentW, lineGap: 2 });
          ensureSpace(ratH + 10);
          const ratY = doc.y;
          doc.text(routeRationale, marginX, ratY, { width: contentW, lineGap: 2 });
          doc.y = ratY + ratH + 10;
        }

        const titleColW = contentW - 168;
        const metaColX = marginX + contentW - 128;
        const metaColW = 128;
        const textX = marginX + 32;
        const whyColW = contentW - 36;

        corridor.forEach((stop, idx) => {
          const stopTitle = pdfText(stop?.stopName || `Stop ${idx + 1}`);
          const stopRole = pdfText(stop?.role || 'Stop');
          const stopHrs = Number(stop?.estimatedHours) || 0;
          const stopMeta = stopHrs > 0 ? `${stopRole}  |  ~${stopHrs}h` : stopRole;
          const stopWhy = pdfText(stop?.whySelected || '');

          doc.font('Helvetica-Bold').fontSize(9.8);
          const titleH = doc.heightOfString(stopTitle, { width: titleColW, lineGap: 1 });
          doc.font('Helvetica').fontSize(8.4);
          const whyH = stopWhy ? doc.heightOfString(stopWhy, { width: whyColW, lineGap: 1.5 }) : 0;
          const contentH = titleH + (whyH ? 3 + whyH : 0);
          const rowH = Math.max(30, contentH + 14);

          ensureSpace(rowH + 4);
          const ry = doc.y;
          const circleCX = marginX + 11;
          const circleCY = ry + 11;

          // Subtle connector line running downward to the next stop badge
          if (idx < corridor.length - 1) {
            doc.save();
            doc.moveTo(circleCX, circleCY + 10)
              .lineTo(circleCX, ry + rowH + 10)
              .lineWidth(1).strokeColor(COLORS.sandstoneBorder).stroke();
            doc.restore();
          }

          doc.save();
          doc.circle(circleCX, circleCY, 9.5).fill(idx === 0 || idx === corridor.length - 1 ? COLORS.red : COLORS.navy);
          doc.restore();
          doc.font('Helvetica-Bold').fontSize(8.2).fillColor(COLORS.white)
            .text(String(idx + 1), marginX + 1.5, circleCY - 3.6, { width: 19, align: 'center', lineBreak: false });

          doc.font('Helvetica-Bold').fontSize(9.8).fillColor(COLORS.ink)
            .text(stopTitle, textX, ry + 2, { width: titleColW, lineGap: 1 });
          doc.font('Helvetica').fontSize(7.8).fillColor(COLORS.muted)
            .text(stopMeta, metaColX, ry + 3.5, { width: metaColW, align: 'right', lineBreak: false });
          if (stopWhy) {
            doc.font('Helvetica').fontSize(8.4).fillColor(COLORS.body)
              .text(stopWhy, textX, ry + 2 + titleH + 3, { width: whyColW, lineGap: 1.5 });
          }

          doc.y = ry + rowH;
          if (idx < corridor.length - 1) {
            doc.save();
            doc.moveTo(textX, doc.y - 4).lineTo(marginX + contentW, doc.y - 4)
              .lineWidth(0.5).strokeColor(COLORS.hairline).stroke();
            doc.restore();
          }
        });
        doc.y += 10;
      }

      // ----------------------------------------------------------------------
      // DAY-BY-DAY ITINERARY
      // ----------------------------------------------------------------------
      const days = Array.isArray(plan?.days) ? plan.days : [];
      if (days.length > 0) {
        drawSectionHeading('ITINERARY', 'Day-by-Day Heritage Plan', 130);

        days.forEach((day, dIdx) => {
          const dayTitle = `Day ${day?.dayNumber || dIdx + 1}: ${pdfText(day?.title || '')}`;
          const baseLoc = pdfText(day?.baseLocation || '');
          const transit = pdfText(day?.travelTimeNote || '');
          const lighting = pdfText(day?.lightingTip || '');

          ensureSpace(85);
          const headY = doc.y;
          doc.save();
          doc.roundedRect(marginX, headY, contentW, 30, 5).fill(COLORS.navy);
          doc.restore();

          doc.font('Times-Bold').fontSize(12).fillColor(COLORS.white)
            .text(dayTitle, marginX + 12, headY + 8, { width: contentW - 165 });
          if (baseLoc) {
            doc.font('Helvetica-Bold').fontSize(8).fillColor(COLORS.gold)
              .text(`Base: ${baseLoc}`, marginX + contentW - 152, headY + 11, { width: 140, align: 'right' });
          }
          doc.y = headY + 36;

          if (transit || lighting) {
            const notes = [];
            if (transit) notes.push(`Transit: ${transit}`);
            if (lighting) notes.push(`Timing: ${lighting}`);
            const noteStr = notes.join('   |   ');
            doc.font('Helvetica').fontSize(8.2).fillColor(COLORS.muted)
              .text(noteStr, marginX + 6, doc.y, { width: contentW - 12, lineGap: 1.5 });
            doc.y += 8;
          }

          const stops = Array.isArray(day?.stops) ? day.stops : [];
          stops.forEach((st) => {
            const place = pdfText(st?.place || '');
            const timeWindow = pdfText(st?.timeWindow || '');
            const mins = Number(st?.estimatedMinutes) || 0;
            const activity = pdfText(st?.activity || '');
            const why = pdfText(st?.whySelected || '');
            const entry = pdfText(st?.entryNote || '');
            const food = pdfText(st?.foodTip || '');
            const seniorNote = isSenior ? pdfText(st?.seniorFacilityNote || '') : '';

            const bodyW = contentW - 108;
            doc.font('Times-Bold').fontSize(10.5);
            const placeH = place ? doc.heightOfString(place, { width: bodyW, lineGap: 1 }) : 14;

            doc.font('Helvetica').fontSize(8.5);
            const actH = activity ? doc.heightOfString(activity, { width: bodyW, lineGap: 1.5 }) : 0;

            doc.font('Helvetica').fontSize(8);
            const whyH = why ? doc.heightOfString(`Why: ${why}`, { width: bodyW, lineGap: 1 }) : 0;
            const entryH = entry ? doc.heightOfString(`Entry: ${entry}`, { width: bodyW, lineGap: 1 }) : 0;
            const foodH = food ? doc.heightOfString(`Food: ${food}`, { width: bodyW, lineGap: 1 }) : 0;
            const seniorH = seniorNote ? doc.heightOfString(`Senior Care: ${seniorNote}`, { width: bodyW, lineGap: 1 }) : 0;

            let textH = placeH;
            if (actH) textH += 3 + actH;
            if (whyH) textH += 3 + whyH;
            if (entryH) textH += 3 + entryH;
            if (foodH) textH += 3 + foodH;
            if (seniorH) textH += 3 + seniorH;

            const cardH = Math.max(52, textH + 18);
            ensureSpace(cardH + 8);
            const sy = doc.y;

            doc.save();
            doc.roundedRect(marginX, sy, contentW, cardH, 5)
              .fillAndStroke(COLORS.white, COLORS.hairline);
            doc.restore();

            doc.font('Helvetica-Bold').fontSize(8.3).fillColor(COLORS.red)
              .text(timeWindow || 'Flexible', marginX + 10, sy + 10, { width: 78 });
            if (mins > 0) {
              doc.font('Helvetica').fontSize(7.5).fillColor(COLORS.muted)
                .text(`~${mins} min`, marginX + 10, sy + 23, { width: 78 });
            }

            doc.save();
            doc.moveTo(marginX + 90, sy + 8).lineTo(marginX + 90, sy + cardH - 8)
              .lineWidth(0.5).strokeColor(COLORS.hairline).stroke();
            doc.restore();

            let cy = sy + 9;
            doc.font('Times-Bold').fontSize(10.5).fillColor(COLORS.ink)
              .text(place, marginX + 100, cy, { width: bodyW, lineGap: 1 });
            cy = doc.y + 3;

            if (activity) {
              doc.font('Helvetica').fontSize(8.5).fillColor(COLORS.body)
                .text(activity, marginX + 100, cy, { width: bodyW, lineGap: 1.5 });
              cy = doc.y + 3;
            }
            if (why) {
              doc.font('Helvetica').fontSize(8).fillColor(COLORS.muted)
                .text(`Why: ${why}`, marginX + 100, cy, { width: bodyW, lineGap: 1 });
              cy = doc.y + 3;
            }
            if (entry) {
              doc.font('Helvetica').fontSize(8).fillColor(COLORS.body)
                .text(`Entry: ${entry}`, marginX + 100, cy, { width: bodyW, lineGap: 1 });
              cy = doc.y + 3;
            }
            if (food) {
              doc.font('Helvetica').fontSize(8).fillColor(COLORS.body)
                .text(`Food: ${food}`, marginX + 100, cy, { width: bodyW, lineGap: 1 });
              cy = doc.y + 3;
            }
            if (seniorNote) {
              doc.font('Helvetica-Bold').fontSize(8).fillColor('#065F46')
                .text(`Senior Care: ${seniorNote}`, marginX + 100, cy, { width: bodyW, lineGap: 1 });
              cy = doc.y + 3;
            }

            doc.y = Math.max(sy + cardH, cy + 5) + 6;
          });
          doc.y += 8;
        });
      }

      // ----------------------------------------------------------------------
      // BUDGET BREAKDOWN + PROPORTIONAL BAR CHART
      // ----------------------------------------------------------------------
      if (budgetItems.length > 0) {
        const estTableH = 14 + 12 + 22 + budgetItems.reduce((s, it) => s + (pdfText(it?.note || '') ? 34 : 24), 0) + 46;
        drawSectionHeading('ILLUSTRATIVE ESTIMATE', '6-Category INR Budget Breakdown', Math.min(estTableH, 290));
        ensureSpace(70);

        const badgeStr = withinBudget
          ? `${fmtInr(Math.abs(deltaInr))} under target (${fmtInr(targetInr)})`
          : `${fmtInr(Math.abs(deltaInr))} over target (${fmtInr(targetInr)})`;

        // Stacked Proportional Bar
        const barY = doc.y;
        const barH = 14;
        const safeTotal = Math.max(1, totalInr);
        let curX = marginX;
        doc.save();
        doc.roundedRect(marginX, barY, contentW, barH, 4).clip();
        budgetItems.forEach((item) => {
          const amt = Math.max(0, Math.round(Number(item?.amountInr) || 0));
          const segW = (amt / safeTotal) * contentW;
          if (segW > 0.5) {
            doc.rect(curX, barY, segW + 0.5, barH)
              .fill(BUDGET_COLOR_MAP[item?.category] || COLORS.ink);
            curX += segW;
          }
        });
        doc.restore();
        doc.y = barY + barH + 12;

        // Table Header
        const thY = doc.y;
        const bCatX = marginX + 20;
        const bCatW = 212;
        const bTotX = marginX + 240;
        const bTotW = 94;
        const bPpX = marginX + 342;
        const bPpW = 94;
        const bShareX = marginX + 444;
        const bShareW = contentW - 454;

        doc.save();
        doc.rect(marginX, thY, contentW, 22).fill(COLORS.sandstone);
        doc.restore();
        doc.font('Helvetica-Bold').fontSize(7.6).fillColor(COLORS.ink)
          .text('CATEGORY', bCatX, thY + 7, { width: bCatW, lineBreak: false })
          .text('GROUP TOTAL', bTotX, thY + 7, { width: bTotW, align: 'right', lineBreak: false })
          .text('PER PERSON', bPpX, thY + 7, { width: bPpW, align: 'right', lineBreak: false })
          .text('SHARE', bShareX, thY + 7, { width: bShareW, align: 'right', lineBreak: false });
        doc.y = thY + 22;

        budgetItems.forEach((item) => {
          const amt = Math.max(0, Math.round(Number(item?.amountInr) || 0));
          const pp = Math.round(amt / travellers);
          const pct = `${Math.round((amt / safeTotal) * 100)}%`;
          const note = pdfText(item?.note || '');
          const rowH = note ? 30 : 22;
          ensureSpace(rowH);
          const ry = doc.y;
          doc.save();
          doc.rect(marginX, ry, contentW, rowH).fill(COLORS.white);
          doc.circle(marginX + 10, ry + 10, 3.5).fill(BUDGET_COLOR_MAP[item?.category] || COLORS.ink);
          doc.moveTo(marginX, ry + rowH).lineTo(marginX + contentW, ry + rowH)
            .lineWidth(0.5).strokeColor(COLORS.hairline).stroke();
          doc.restore();

          doc.font('Helvetica-Bold').fontSize(8.8).fillColor(COLORS.ink)
            .text(pdfText(item?.category || 'Item'), bCatX, ry + 5, { width: bCatW, lineBreak: false, ellipsis: true });
          if (note) {
            doc.font('Helvetica').fontSize(7.2).fillColor(COLORS.muted)
              .text(note, bCatX, ry + 16.5, { width: bCatW, lineBreak: false, ellipsis: true });
          }
          doc.font('Helvetica-Bold').fontSize(8.8).fillColor(COLORS.ink)
            .text(fmtInr(amt), bTotX, ry + 6, { width: bTotW, align: 'right', lineBreak: false });
          doc.font('Helvetica').fontSize(8.3).fillColor(COLORS.body)
            .text(fmtInr(pp), bPpX, ry + 6, { width: bPpW, align: 'right', lineBreak: false });
          doc.font('Helvetica').fontSize(8.3).fillColor(COLORS.muted)
            .text(pct, bShareX, ry + 6, { width: bShareW, align: 'right', lineBreak: false });
          doc.y = ry + rowH;
        });

        // Total Summary Band
        ensureSpace(34);
        const totY = doc.y;
        doc.save();
        doc.rect(marginX, totY, contentW, 28).fill(COLORS.navy);
        doc.restore();
        doc.font('Helvetica-Bold').fontSize(8.6).fillColor(COLORS.white)
          .text(`Estimated Total  |  ${badgeStr}`, marginX + 12, totY + 9.5, { width: 222, lineBreak: false, ellipsis: true });
        doc.font('Helvetica-Bold').fontSize(9.8).fillColor(COLORS.gold)
          .text(fmtInr(totalInr), bTotX, totY + 8.5, { width: bTotW, align: 'right', lineBreak: false });
        doc.font('Helvetica').fontSize(8.2).fillColor('#E2E8F0')
          .text(`${fmtInr(Math.round(totalInr / travellers))} / person`, bPpX, totY + 9.5, { width: bPpW + 8 + bShareW, align: 'right', lineBreak: false });
        doc.y = totY + 34;

        doc.font('Helvetica-Oblique').fontSize(7.6).fillColor(COLORS.muted)
          .text(disclaimer, marginX, doc.y, { width: contentW, lineGap: 1.5 });
        doc.y += 7;
      }

      // ----------------------------------------------------------------------
      // COST & PACING TIPS
      // ----------------------------------------------------------------------
      const tips = Array.isArray(plan?.optimizationTips) ? plan.optimizationTips.filter(Boolean) : [];
      if (tips.length > 0) {
        drawSectionHeading('PRACTICAL ADVICE', 'Cost & Pacing Tips');
        tips.forEach((tip) => {
          const t = pdfText(tip);
          doc.font('Helvetica').fontSize(8.5);
          const h = doc.heightOfString(t, { width: contentW - 18, lineGap: 1.2 });
          ensureSpace(h + 6);
          const tipY = doc.y;
          doc.font('Helvetica-Bold').fontSize(8.5).fillColor(COLORS.red)
            .text('-', marginX + 2, tipY);
          doc.font('Helvetica').fontSize(8.5).fillColor(COLORS.body)
            .text(t, marginX + 14, tipY, { width: contentW - 18, lineGap: 1.2 });
          doc.y = Math.max(doc.y, tipY + h) + 3.5;
        });
        doc.y += 4;
      }

      // ----------------------------------------------------------------------
      // EMERGENCY HELPLINES
      // ----------------------------------------------------------------------
      const areaHelplines = Array.isArray(plan?.areaHelplines) && plan.areaHelplines.length > 0
        ? plan.areaHelplines
        : [getEmergencyHelplinesForArea(destSlug)].filter(Boolean);

      drawSectionHeading('SAFETY & ASSISTANCE', 'Emergency Helplines', 100);

      // 24x7 National & Karnataka Helplines — crisp 2-column grid sandstone card
      const uniRows = Math.ceil(UNIVERSAL_EMERGENCY_HELPLINES.length / 2);
      const uniRowH = 18;
      const uniHeaderH = 21;
      const uniCardH = uniHeaderH + uniRows * uniRowH + 6;
      ensureSpace(uniCardH + 10);

      const uniY = doc.y;
      doc.save();
      doc.roundedRect(marginX, uniY, contentW, uniCardH, 6)
        .fillAndStroke(COLORS.sandstone, COLORS.sandstoneBorder);
      doc.restore();

      doc.font('Helvetica-Bold').fontSize(7.8).fillColor(COLORS.ink)
        .text('24x7 NATIONAL & KARNATAKA HELPLINES', marginX + 12, uniY + 6.5, {
          width: contentW - 24,
          characterSpacing: 0.6,
          lineBreak: false
        });
      doc.save();
      doc.moveTo(marginX + 12, uniY + uniHeaderH - 2)
        .lineTo(marginX + contentW - 12, uniY + uniHeaderH - 2)
        .lineWidth(0.5).strokeColor(COLORS.sandstoneBorder).stroke();
      doc.restore();

      const gridColW = (contentW - 36) / 2;
      UNIVERSAL_EMERGENCY_HELPLINES.forEach((item, idx) => {
        const colIdx = idx % 2;
        const rowIdx = Math.floor(idx / 2);
        const cx = marginX + 12 + colIdx * (gridColW + 12);
        const ry = uniY + uniHeaderH + 3 + rowIdx * uniRowH;
        if (colIdx === 1) {
          doc.save();
          doc.moveTo(cx - 6, ry).lineTo(cx - 6, ry + 12)
            .lineWidth(0.5).strokeColor(COLORS.sandstoneBorder).stroke();
          doc.restore();
        }
        const labelText = pdfText(item.label || '');
        const numText = pdfText(item.number || '');
        doc.font('Helvetica').fontSize(7.5).fillColor(COLORS.body)
          .text(labelText, cx, ry + 1.5, { width: gridColW - 76, lineBreak: false, ellipsis: true });
        doc.font('Helvetica-Bold').fontSize(8.2).fillColor(COLORS.red)
          .text(numText, cx + gridColW - 74, ry + 1, { width: 74, align: 'right', lineBreak: false });
      });

      doc.y = uniY + uniCardH + 9;

      // District / Area-Specific Helpline Cards (deduplicate identical district number sets)
      const seenHelplineSigs = new Set();
      const uniqueAreaHelplines = [];
      for (const area of areaHelplines) {
        const entries = Array.isArray(area?.districtNumbers)
          ? area.districtNumbers.filter((n) => n && (n.label || n.number))
          : [];
        if (entries.length === 0) continue;
        const sig = entries.map((n) => `${pdfText(n.label)}:${pdfText(n.number)}`).join('|');
        if (seenHelplineSigs.has(sig)) continue;
        seenHelplineSigs.add(sig);
        uniqueAreaHelplines.push({ area, entries });
        if (uniqueAreaHelplines.length >= 3) break;
      }

      uniqueAreaHelplines.forEach(({ area, entries }) => {
        const areaHeaderH = 20;
        const rowHeights = entries.map((n) => {
          doc.font('Helvetica').fontSize(8);
          const lh = doc.heightOfString(pdfText(n.label || 'Local Helpline'), { width: contentW - 140, lineGap: 1 });
          return Math.max(17, Math.ceil(lh + 7));
        });
        const cardH = areaHeaderH + rowHeights.reduce((a, b) => a + b, 0) + 3;
        ensureSpace(cardH + 8);

        const ay = doc.y;
        doc.save();
        doc.roundedRect(marginX, ay, contentW, cardH, 6)
          .fillAndStroke(COLORS.white, COLORS.hairline);
        doc.roundedRect(marginX, ay, contentW, areaHeaderH, 6).fill(COLORS.navy);
        doc.rect(marginX, ay + areaHeaderH - 6, contentW, 6).fill(COLORS.navy);
        doc.restore();

        doc.font('Helvetica-Bold').fontSize(8.2).fillColor(COLORS.white)
          .text(pdfText(area.areaName || destName), marginX + 12, ay + 5.5, {
            width: contentW - 24,
            lineBreak: false,
            ellipsis: true
          });

        let rowY = ay + areaHeaderH + 1.5;
        entries.forEach((n, idx) => {
          const rh = rowHeights[idx];
          if (idx > 0) {
            doc.save();
            doc.moveTo(marginX + 12, rowY)
              .lineTo(marginX + contentW - 12, rowY)
              .lineWidth(0.5).strokeColor(COLORS.hairline).stroke();
            doc.restore();
          }
          doc.font('Helvetica').fontSize(8).fillColor(COLORS.body)
            .text(pdfText(n.label || 'Local Helpline'), marginX + 12, rowY + 3.5, {
              width: contentW - 140,
              lineGap: 1
            });
          doc.font('Helvetica-Bold').fontSize(8.3).fillColor(COLORS.ink)
            .text(pdfText(n.number || ''), marginX + contentW - 122, rowY + 3.5, {
              width: 110,
              align: 'right',
              lineBreak: false
            });
          rowY += rh;
        });

        doc.y = ay + cardH + 7;
      });

      // ----------------------------------------------------------------------
      // RUNNING FOOTER ON EVERY PAGE
      // ----------------------------------------------------------------------
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i += 1) {
        doc.switchToPage(i);
        const prevBottomMargin = doc.page.margins.bottom;
        doc.page.margins.bottom = 0;
        doc.save();
        doc.moveTo(marginX, pageH - 34).lineTo(pageW - marginX, pageH - 34)
          .lineWidth(0.5).strokeColor(COLORS.sandstoneBorder).stroke();
        doc.restore();
        doc.font('Helvetica').fontSize(7.5).fillColor(COLORS.muted)
          .text('Anvaya Nadu  |  Karnataka Living Heritage Digital Archive', marginX, pageH - 26, {
            width: contentW - 80,
            lineBreak: false
          });
        doc.font('Helvetica-Bold').fontSize(7.5).fillColor(COLORS.muted)
          .text(`Page ${i + 1} of ${range.count}`, pageW - marginX - 75, pageH - 26, {
            width: 75,
            align: 'right',
            lineBreak: false
          });
        doc.page.margins.bottom = prevBottomMargin;
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
