import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import {
  RAWAT_STUDIO_BRAND,
  renderAgreementDocument,
} from '@rawat-studio/shared';
import { env } from '../config/env';

export interface GenerateSignedPdfInput {
  referenceNumber: string;
  clientName: string;
  agreementDate: string;
  signatureDataUrl: string;
  signedAt: string;
  signerIp: string;
  signerUserAgent: string;
}

export interface GeneratedPdfResult {
  pdfFilename: string;
  pdfFullPath: string;
  documentHash: string;
}

const COLORS = {
  obsidian: '#111827',
  charcoal: '#1F2937',
  slate: '#6B7280',
  muted: '#9CA3AF',
  champagne: '#B89655',
  border: '#E5E2DC',
  ivoryBg: '#FAF9F6',
  auditBg: '#F6F5F1',
};

function extractSignatureBuffer(dataUrl: string): Buffer {
  const base64Part = dataUrl.replace(/^data:image\/png;base64,/, '');
  return Buffer.from(base64Part, 'base64');
}

export async function generateSignedAgreementPdf(
  input: GenerateSignedPdfInput
): Promise<GeneratedPdfResult> {
  fs.mkdirSync(env.pdfStorageDir, { recursive: true });

  const rendered = renderAgreementDocument(
    {
      client_name: input.clientName,
      agreement_date: input.agreementDate,
    },
    input.referenceNumber
  );

  const signatureBuffer = extractSignatureBuffer(input.signatureDataUrl);

  const hashPayload = JSON.stringify({
    referenceNumber: input.referenceNumber,
    clientName: rendered.clientName,
    agreementDate: rendered.rawDate,
    templateVersion: rendered.version,
    signedAt: input.signedAt,
    signerIp: input.signerIp,
    signatureSha256: crypto
      .createHash('sha256')
      .update(signatureBuffer)
      .digest('hex'),
  });
  const documentHash = crypto
    .createHash('sha256')
    .update(hashPayload)
    .digest('hex');

  const safeRef = input.referenceNumber.replace(/[^a-zA-Z0-9_-]/g, '_');
  const pdfFilename = `${safeRef}.pdf`;
  const pdfFullPath = path.join(env.pdfStorageDir, pdfFilename);

  await new Promise<void>((resolve, reject) => {
    const BOTTOM_MARGIN = 60;
    const TOP_MARGIN = 54;
    const SIDE_MARGIN = 52;

    const doc = new PDFDocument({
      size: 'A4',
      margins: {
        top: TOP_MARGIN,
        bottom: BOTTOM_MARGIN,
        left: SIDE_MARGIN,
        right: SIDE_MARGIN,
      },
      bufferPages: true,
      info: {
        Title: `${RAWAT_STUDIO_BRAND.name} — ${rendered.title} (${input.referenceNumber})`,
        Author: RAWAT_STUDIO_BRAND.name,
        Subject: `Executed Client Agreement for ${rendered.clientName}`,
        Creator: 'Rawat Studio Digital Agreement Engine',
      },
    });

    const writeStream = fs.createWriteStream(pdfFullPath);
    doc.pipe(writeStream);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const contentWidth = pageWidth - SIDE_MARGIN * 2;
    const leftX = SIDE_MARGIN;
    const rightX = pageWidth - SIDE_MARGIN;
    const usableBottomY = pageHeight - BOTTOM_MARGIN;

    // Top Architectural Champagne Accent Rule
    doc
      .moveTo(leftX, 38)
      .lineTo(rightX, 38)
      .lineWidth(1.5)
      .strokeColor(COLORS.champagne)
      .stroke();

    // Masthead: RAWAT STUDIO + Reference Badge
    doc
      .font('Times-Bold')
      .fontSize(16)
      .fillColor(COLORS.obsidian)
      .text(RAWAT_STUDIO_BRAND.name.toUpperCase(), leftX, 50, {
        characterSpacing: 2.5,
        lineBreak: false,
      });

    doc
      .font('Helvetica')
      .fontSize(7)
      .fillColor(COLORS.slate)
      .text(rendered.studioTagline, leftX, 70, {
        characterSpacing: 1.2,
        lineBreak: false,
      });

    doc
      .font('Helvetica-Bold')
      .fontSize(8)
      .fillColor(COLORS.champagne)
      .text('EXECUTED & LOCKED', leftX, 52, {
        width: contentWidth,
        align: 'right',
        characterSpacing: 1.1,
      });

    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor(COLORS.slate)
      .text(`REF: ${rendered.referenceNumber}`, leftX, 66, {
        width: contentWidth,
        align: 'right',
      });

    // Hairline divider
    doc
      .moveTo(leftX, 88)
      .lineTo(rightX, 88)
      .lineWidth(0.75)
      .strokeColor(COLORS.border)
      .stroke();

    // Document Title & Subtitle
    doc
      .font('Times-Roman')
      .fontSize(18.5)
      .fillColor(COLORS.obsidian)
      .text(rendered.title, leftX, 102, {
        width: contentWidth,
      });

    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor(COLORS.slate)
      .text(rendered.subtitle, leftX, doc.y + 3, {
        width: contentWidth,
      });

    // Metadata Box
    const metaTop = doc.y + 14;
    const metaHeight = 58;
    doc
      .roundedRect(leftX, metaTop, contentWidth, metaHeight, 2)
      .fillAndStroke(COLORS.ivoryBg, COLORS.border);

    const col1X = leftX + 14;
    const col2X = leftX + contentWidth / 2 + 12;

    doc
      .moveTo(leftX + contentWidth / 2, metaTop + 10)
      .lineTo(leftX + contentWidth / 2, metaTop + metaHeight - 10)
      .lineWidth(0.5)
      .strokeColor(COLORS.border)
      .stroke();

    doc
      .font('Helvetica')
      .fontSize(7)
      .fillColor(COLORS.slate)
      .text('CLIENT / COMMISSIONING PARTY', col1X, metaTop + 12, {
        characterSpacing: 1,
      });

    doc
      .font('Times-Bold')
      .fontSize(12)
      .fillColor(COLORS.obsidian)
      .text(rendered.clientName, col1X, metaTop + 25, {
        width: contentWidth / 2 - 28,
        ellipsis: true,
      });

    doc
      .font('Helvetica')
      .fontSize(7)
      .fillColor(COLORS.slate)
      .text('EFFECTIVE AGREEMENT DATE', col2X, metaTop + 12, {
        characterSpacing: 1,
      });

    doc
      .font('Times-Bold')
      .fontSize(12)
      .fillColor(COLORS.obsidian)
      .text(rendered.formattedDate, col2X, metaTop + 25, {
        width: contentWidth / 2 - 28,
      });

    doc.y = metaTop + metaHeight + 16;

    // Preamble
    doc
      .font('Times-Roman')
      .fontSize(10)
      .fillColor(COLORS.charcoal)
      .text(rendered.preamble, leftX, doc.y, {
        width: contentWidth,
        align: 'justify',
        lineGap: 2.6,
      });

    doc.moveDown(0.8);

    // Numbered Clauses — tightly measured so no orphan headings or extra blank pages occur
    for (const clause of rendered.clauses) {
      const headingHeight = 28;
      const firstParaHeight = doc.heightOfString(clause.paragraphs[0] || '', {
        width: contentWidth,
        lineGap: 2.4,
      });

      if (doc.y + headingHeight + firstParaHeight > usableBottomY) {
        doc.addPage();
        doc.y = TOP_MARGIN + 8;
      }

      doc
        .font('Helvetica-Bold')
        .fontSize(8)
        .fillColor(COLORS.champagne)
        .text(`CLAUSE ${clause.number}`, leftX, doc.y, {
          characterSpacing: 1.1,
        });

      doc
        .font('Times-Bold')
        .fontSize(11.5)
        .fillColor(COLORS.obsidian)
        .text(clause.heading, leftX, doc.y + 1, {
          width: contentWidth,
        });

      doc.y += 3;

      for (const paragraph of clause.paragraphs) {
        const pHeight = doc.heightOfString(paragraph, {
          width: contentWidth,
          lineGap: 2.4,
        });
        if (doc.y + pHeight > usableBottomY) {
          doc.addPage();
          doc.y = TOP_MARGIN + 8;
        }

        doc
          .font('Times-Roman')
          .fontSize(10)
          .fillColor(COLORS.charcoal)
          .text(paragraph, leftX, doc.y, {
            width: contentWidth,
            align: 'justify',
            lineGap: 2.4,
          });
        doc.y += 6;
      }

      doc.y += 5;
    }

    // Total height required for Acknowledgment + Signature Block + Audit Certificate (~225pt)
    const executionBlockRequiredHeight = 230;
    if (doc.y + executionBlockRequiredHeight > usableBottomY) {
      doc.addPage();
      doc.y = TOP_MARGIN + 8;
    }

    // Hairline before Acknowledgment
    doc
      .moveTo(leftX, doc.y + 4)
      .lineTo(rightX, doc.y + 4)
      .lineWidth(0.75)
      .strokeColor(COLORS.border)
      .stroke();

    doc.y += 12;

    doc
      .font('Times-Italic')
      .fontSize(10)
      .fillColor(COLORS.obsidian)
      .text(rendered.acknowledgment, leftX, doc.y, {
        width: contentWidth,
        lineGap: 2.2,
      });

    // Two-column Signature Block
    const sigTop = doc.y + 16;
    const colWidth = (contentWidth - 32) / 2;
    const rightColX = leftX + colWidth + 32;

    // Left: Studio Block
    doc
      .font('Helvetica')
      .fontSize(7)
      .fillColor(COLORS.slate)
      .text('FOR & ON BEHALF OF STUDIO', leftX, sigTop, {
        characterSpacing: 1,
        lineBreak: false,
      });

    doc
      .font('Times-Italic')
      .fontSize(17)
      .fillColor(COLORS.obsidian)
      .text(RAWAT_STUDIO_BRAND.name, leftX, sigTop + 22, {
        lineBreak: false,
      });

    doc
      .moveTo(leftX, sigTop + 58)
      .lineTo(leftX + colWidth, sigTop + 58)
      .lineWidth(0.75)
      .strokeColor(COLORS.obsidian)
      .stroke();

    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .fillColor(COLORS.obsidian)
      .text(rendered.studioRepresentative.name, leftX, sigTop + 64, {
        lineBreak: false,
      });

    doc
      .font('Helvetica')
      .fontSize(7.5)
      .fillColor(COLORS.slate)
      .text(
        `${rendered.studioRepresentative.role} • ${rendered.formattedDate}`,
        leftX,
        sigTop + 76,
        { width: colWidth, lineBreak: false }
      );

    // Right: Client Digital Signature Block
    doc
      .font('Helvetica')
      .fontSize(7)
      .fillColor(COLORS.slate)
      .text('ACCEPTED & EXECUTED BY CLIENT', rightColX, sigTop, {
        characterSpacing: 1,
        lineBreak: false,
      });

    try {
      doc.image(signatureBuffer, rightColX + 4, sigTop + 10, {
        fit: [colWidth - 8, 44],
        align: 'center',
        valign: 'center',
      });
    } catch {
      doc
        .font('Times-Italic')
        .fontSize(14)
        .fillColor(COLORS.obsidian)
        .text(rendered.clientName, rightColX, sigTop + 26, {
          lineBreak: false,
        });
    }

    doc
      .moveTo(rightColX, sigTop + 58)
      .lineTo(rightColX + colWidth, sigTop + 58)
      .lineWidth(0.75)
      .strokeColor(COLORS.obsidian)
      .stroke();

    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .fillColor(COLORS.obsidian)
      .text(rendered.clientName, rightColX, sigTop + 64, {
        width: colWidth,
        ellipsis: true,
        lineBreak: false,
      });

    const formattedSignedTimestamp = new Date(input.signedAt)
      .toISOString()
      .replace('T', ' ')
      .replace(/\.\d+Z$/, ' UTC');

    doc
      .font('Helvetica')
      .fontSize(7.5)
      .fillColor(COLORS.slate)
      .text(`Signed: ${formattedSignedTimestamp}`, rightColX, sigTop + 76, {
        lineBreak: false,
      });

    // Digital Audit Verification Certificate Box
    const auditTop = sigTop + 98;
    const auditHeight = 68;

    doc
      .roundedRect(leftX, auditTop, contentWidth, auditHeight, 2)
      .fillAndStroke(COLORS.auditBg, COLORS.border);

    doc
      .font('Helvetica-Bold')
      .fontSize(7)
      .fillColor(COLORS.obsidian)
      .text(
        'RAWAT STUDIO — DIGITAL EXECUTION & AUDIT CERTIFICATE',
        leftX + 12,
        auditTop + 9,
        { characterSpacing: 1, lineBreak: false }
      );

    const truncatedUa =
      input.signerUserAgent.length > 95
        ? `${input.signerUserAgent.slice(0, 92)}...`
        : input.signerUserAgent;

    doc
      .font('Helvetica')
      .fontSize(7)
      .fillColor(COLORS.slate)
      .text(
        `Timestamp (UTC): ${formattedSignedTimestamp}   |   Client IP: ${input.signerIp}   |   Template: v${rendered.version}`,
        leftX + 12,
        auditTop + 23,
        { width: contentWidth - 24, lineBreak: false }
      )
      .text(`User-Agent: ${truncatedUa}`, leftX + 12, auditTop + 36, {
        width: contentWidth - 24,
        lineBreak: false,
      })
      .text(`SHA-256 Digest: ${documentHash}`, leftX + 12, auditTop + 49, {
        width: contentWidth - 24,
        lineBreak: false,
      });

    // CRITICAL: Snapshot exact content page count BEFORE stamping headers/footers,
    // and temporarily zero top/bottom margins while stamping so PDFKit NEVER spawns extra pages!
    const pageRange = doc.bufferedPageRange();
    const totalContentPages = pageRange.count;

    for (let i = 0; i < totalContentPages; i++) {
      doc.switchToPage(pageRange.start + i);

      const prevTopMargin = doc.page.margins.top;
      const prevBottomMargin = doc.page.margins.bottom;
      doc.page.margins.top = 0;
      doc.page.margins.bottom = 0;

      if (i > 0) {
        doc
          .font('Helvetica')
          .fontSize(7)
          .fillColor(COLORS.muted)
          .text(
            `${RAWAT_STUDIO_BRAND.name.toUpperCase()} — ${rendered.title}`,
            leftX,
            26,
            { lineBreak: false }
          )
          .text(`REF: ${rendered.referenceNumber}`, leftX, 26, {
            width: contentWidth,
            align: 'right',
            lineBreak: false,
          });

        doc
          .moveTo(leftX, 38)
          .lineTo(rightX, 38)
          .lineWidth(0.5)
          .strokeColor(COLORS.border)
          .stroke();
      }

      const footerY = pageHeight - 34;
      doc
        .moveTo(leftX, footerY - 7)
        .lineTo(rightX, footerY - 7)
        .lineWidth(0.5)
        .strokeColor(COLORS.border)
        .stroke();

      doc
        .font('Helvetica')
        .fontSize(7)
        .fillColor(COLORS.muted)
        .text(RAWAT_STUDIO_BRAND.footerLine, leftX, footerY, {
          lineBreak: false,
        })
        .text(`Page ${i + 1} of ${totalContentPages}`, leftX, footerY, {
          width: contentWidth,
          align: 'right',
          lineBreak: false,
        });

      doc.page.margins.top = prevTopMargin;
      doc.page.margins.bottom = prevBottomMargin;
    }

    doc.end();

    writeStream.on('finish', () => resolve());
    writeStream.on('error', (err) => reject(err));
  });

  return {
    pdfFilename,
    pdfFullPath,
    documentHash,
  };
}
