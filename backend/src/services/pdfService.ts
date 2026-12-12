import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import {
  RAWAT_STUDIO_BRAND,
  renderAgreementDocument,
  type AgreementType,
} from '@rawat-studio/shared';
import { env } from '../config/env';

export interface GenerateSignedPdfInput {
  referenceNumber: string;
  agreementType?: AgreementType;
  clientName: string;
  contractValue?: string;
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

/**
 * PDFKit built-in Standard 14 fonts (Times/Helvetica) use WinAnsiEncoding,
 * which lacks the Unicode ₹ glyph (U+20B9). Convert ₹ -> "Rs. " for crisp PDF text.
 */
function pdfSafeText(text: string): string {
  return text.replace(/₹\s*/g, 'Rs. ');
}

export async function generateSignedAgreementPdf(
  input: GenerateSignedPdfInput
): Promise<GeneratedPdfResult> {
  fs.mkdirSync(env.pdfStorageDir, { recursive: true });

  const agreementType: AgreementType =
    input.agreementType === 'contractor' ? 'contractor' : 'client';

  const rendered = renderAgreementDocument(
    {
      client_name: input.clientName,
      agreement_date: input.agreementDate,
      contract_value: input.contractValue || 'As Mutually Agreed',
    },
    input.referenceNumber,
    agreementType
  );

  const signatureBuffer = extractSignatureBuffer(input.signatureDataUrl);

  const hashPayload = JSON.stringify({
    referenceNumber: input.referenceNumber,
    agreementType,
    clientName: rendered.clientName,
    contractValue: rendered.contractValue,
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
    const BOTTOM_MARGIN = 58;
    const TOP_MARGIN = 52;
    const SIDE_MARGIN = 50;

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
        Subject: `Executed Agreement for ${rendered.clientName}`,
        Creator: 'Rawat Studio Design Agreement Engine',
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

    // Top Champagne Accent Rule
    doc
      .moveTo(leftX, 36)
      .lineTo(rightX, 36)
      .lineWidth(1.5)
      .strokeColor(COLORS.champagne)
      .stroke();

    // Masthead
    doc
      .font('Times-Bold')
      .fontSize(15.5)
      .fillColor(COLORS.obsidian)
      .text(RAWAT_STUDIO_BRAND.name.toUpperCase(), leftX, 48, {
        characterSpacing: 2.2,
        lineBreak: false,
      });

    doc
      .font('Helvetica')
      .fontSize(7)
      .fillColor(COLORS.slate)
      .text(rendered.studioTagline, leftX, 68, {
        characterSpacing: 1.1,
        lineBreak: false,
      });

    doc
      .font('Helvetica-Bold')
      .fontSize(8)
      .fillColor(COLORS.champagne)
      .text(
        agreementType === 'contractor'
          ? 'CONTRACTOR WORK ORDER • LOCKED'
          : 'CLIENT AGREEMENT • LOCKED',
        leftX,
        50,
        {
          width: contentWidth,
          align: 'right',
          characterSpacing: 0.9,
        }
      );

    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor(COLORS.slate)
      .text(`REF: ${rendered.referenceNumber}`, leftX, 64, {
        width: contentWidth,
        align: 'right',
      });

    // Hairline divider
    doc
      .moveTo(leftX, 85)
      .lineTo(rightX, 85)
      .lineWidth(0.75)
      .strokeColor(COLORS.border)
      .stroke();

    // Document Title & Subtitle
    doc
      .font('Times-Roman')
      .fontSize(18)
      .fillColor(COLORS.obsidian)
      .text(pdfSafeText(rendered.title), leftX, 98, {
        width: contentWidth,
      });

    doc
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor(COLORS.slate)
      .text(pdfSafeText(rendered.subtitle), leftX, doc.y + 3, {
        width: contentWidth,
      });

    // 3-Column Metadata Box: Party Name | Contract Value | Effective Date
    const metaTop = doc.y + 13;
    const metaHeight = 56;
    doc
      .roundedRect(leftX, metaTop, contentWidth, metaHeight, 2)
      .fillAndStroke(COLORS.ivoryBg, COLORS.border);

    const col1Width = contentWidth * 0.42;
    const col2Width = contentWidth * 0.31;
    const col3Width = contentWidth * 0.27;

    const div1X = leftX + col1Width;
    const div2X = div1X + col2Width;

    doc
      .moveTo(div1X, metaTop + 10)
      .lineTo(div1X, metaTop + metaHeight - 10)
      .lineWidth(0.5)
      .strokeColor(COLORS.border)
      .stroke();

    doc
      .moveTo(div2X, metaTop + 10)
      .lineTo(div2X, metaTop + metaHeight - 10)
      .lineWidth(0.5)
      .strokeColor(COLORS.border)
      .stroke();

    // Column 1: Client or Contractor Name
    doc
      .font('Helvetica')
      .fontSize(6.5)
      .fillColor(COLORS.slate)
      .text(rendered.partyRoleLabel, leftX + 12, metaTop + 12, {
        characterSpacing: 0.8,
        width: col1Width - 20,
        lineBreak: false,
      });

    doc
      .font('Times-Bold')
      .fontSize(11.5)
      .fillColor(COLORS.obsidian)
      .text(pdfSafeText(rendered.clientName), leftX + 12, metaTop + 25, {
        width: col1Width - 20,
        ellipsis: true,
        lineBreak: false,
      });

    // Column 2: Contract Value
    doc
      .font('Helvetica')
      .fontSize(6.5)
      .fillColor(COLORS.slate)
      .text('AGREED CONTRACT VALUE', div1X + 12, metaTop + 12, {
        characterSpacing: 0.8,
        width: col2Width - 20,
        lineBreak: false,
      });

    doc
      .font('Times-Bold')
      .fontSize(11.5)
      .fillColor(COLORS.obsidian)
      .text(pdfSafeText(rendered.contractValue), div1X + 12, metaTop + 25, {
        width: col2Width - 20,
        ellipsis: true,
        lineBreak: false,
      });

    // Column 3: Effective Date
    doc
      .font('Helvetica')
      .fontSize(6.5)
      .fillColor(COLORS.slate)
      .text('EFFECTIVE DATE', div2X + 12, metaTop + 12, {
        characterSpacing: 0.8,
        width: col3Width - 20,
        lineBreak: false,
      });

    doc
      .font('Times-Bold')
      .fontSize(11)
      .fillColor(COLORS.obsidian)
      .text(rendered.formattedDate, div2X + 12, metaTop + 25, {
        width: col3Width - 20,
        ellipsis: true,
        lineBreak: false,
      });

    doc.y = metaTop + metaHeight + 14;

    // Preamble
    doc
      .font('Times-Roman')
      .fontSize(10)
      .fillColor(COLORS.charcoal)
      .text(pdfSafeText(rendered.preamble), leftX, doc.y, {
        width: contentWidth,
        align: 'justify',
        lineGap: 2.4,
      });

    doc.moveDown(0.7);

    // Numbered Clauses
    for (const clause of rendered.clauses) {
      const headingHeight = 26;
      const firstPara = pdfSafeText(clause.paragraphs[0] || '');
      const firstParaHeight = doc.heightOfString(firstPara, {
        width: contentWidth,
        lineGap: 2.3,
      });

      if (doc.y + headingHeight + firstParaHeight > usableBottomY) {
        doc.addPage();
        doc.y = TOP_MARGIN + 8;
      }

      doc
        .font('Helvetica-Bold')
        .fontSize(7.5)
        .fillColor(COLORS.champagne)
        .text(`CLAUSE ${clause.number}`, leftX, doc.y, {
          characterSpacing: 1.1,
        });

      doc
        .font('Times-Bold')
        .fontSize(11)
        .fillColor(COLORS.obsidian)
        .text(pdfSafeText(clause.heading), leftX, doc.y + 1, {
          width: contentWidth,
        });

      doc.y += 3;

      for (const rawParagraph of clause.paragraphs) {
        const paragraph = pdfSafeText(rawParagraph);
        const pHeight = doc.heightOfString(paragraph, {
          width: contentWidth,
          lineGap: 2.3,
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
            lineGap: 2.3,
          });
        doc.y += 5;
      }

      doc.y += 4;
    }

    const executionBlockRequiredHeight = 220;
    if (doc.y + executionBlockRequiredHeight > usableBottomY) {
      doc.addPage();
      doc.y = TOP_MARGIN + 8;
    }

    doc
      .moveTo(leftX, doc.y + 4)
      .lineTo(rightX, doc.y + 4)
      .lineWidth(0.75)
      .strokeColor(COLORS.border)
      .stroke();

    doc.y += 11;

    doc
      .font('Times-Italic')
      .fontSize(9.8)
      .fillColor(COLORS.obsidian)
      .text(pdfSafeText(rendered.acknowledgment), leftX, doc.y, {
        width: contentWidth,
        lineGap: 2,
      });

    // Two-column Signature Block
    const sigTop = doc.y + 14;
    const colWidth = (contentWidth - 32) / 2;
    const rightColX = leftX + colWidth + 32;

    // Left: Studio Owner Signature Block (Ar. Ankit Rawat)
    doc
      .font('Helvetica')
      .fontSize(6.8)
      .fillColor(COLORS.slate)
      .text(
        `FOR & ON BEHALF OF ${RAWAT_STUDIO_BRAND.name.toUpperCase()}`,
        leftX,
        sigTop,
        {
          characterSpacing: 0.7,
          lineBreak: false,
        }
      );

    // Handwritten-style fountain-pen autograph + flourish stroke for Ar. Ankit Rawat
    doc.save();
    doc.rotate(-2.5, { origin: [leftX + 12, sigTop + 34] });
    doc
      .font('Times-BoldItalic')
      .fontSize(18.5)
      .fillColor('#0F172A')
      .text('Ankit Rawat', leftX + 8, sigTop + 19, {
        characterSpacing: 0.4,
        lineBreak: false,
      });
    doc
      .moveTo(leftX + 6, sigTop + 43)
      .bezierCurveTo(
        leftX + 44,
        sigTop + 37,
        leftX + 88,
        sigTop + 45,
        leftX + 126,
        sigTop + 38
      )
      .lineWidth(0.95)
      .lineCap('round')
      .strokeColor('#1E293B')
      .stroke();
    doc.restore();

    doc
      .moveTo(leftX, sigTop + 55)
      .lineTo(leftX + colWidth, sigTop + 55)
      .lineWidth(0.75)
      .strokeColor(COLORS.obsidian)
      .stroke();

    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .fillColor(COLORS.obsidian)
      .text(rendered.studioRepresentative.name, leftX, sigTop + 61, {
        lineBreak: false,
      });

    doc
      .font('Helvetica')
      .fontSize(7.5)
      .fillColor(COLORS.slate)
      .text(
        `${rendered.studioRepresentative.role} • ${rendered.formattedDate}`,
        leftX,
        sigTop + 73,
        { width: colWidth, lineBreak: false }
      );

    // Right: Client or Contractor Digital Signature Block
    doc
      .font('Helvetica')
      .fontSize(7)
      .fillColor(COLORS.slate)
      .text(rendered.signatureRoleLabel, rightColX, sigTop, {
        characterSpacing: 0.9,
        lineBreak: false,
      });

    try {
      doc.image(signatureBuffer, rightColX + 4, sigTop + 9, {
        fit: [colWidth - 8, 43],
        align: 'center',
        valign: 'center',
      });
    } catch {
      doc
        .font('Times-Italic')
        .fontSize(14)
        .fillColor(COLORS.obsidian)
        .text(pdfSafeText(rendered.clientName), rightColX, sigTop + 24, {
          lineBreak: false,
        });
    }

    doc
      .moveTo(rightColX, sigTop + 55)
      .lineTo(rightColX + colWidth, sigTop + 55)
      .lineWidth(0.75)
      .strokeColor(COLORS.obsidian)
      .stroke();

    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .fillColor(COLORS.obsidian)
      .text(pdfSafeText(rendered.clientName), rightColX, sigTop + 61, {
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
      .text(`Signed: ${formattedSignedTimestamp}`, rightColX, sigTop + 73, {
        lineBreak: false,
      });

    // Audit Certificate Box
    const auditTop = sigTop + 93;
    const auditHeight = 66;

    doc
      .roundedRect(leftX, auditTop, contentWidth, auditHeight, 2)
      .fillAndStroke(COLORS.auditBg, COLORS.border);

    doc
      .font('Helvetica-Bold')
      .fontSize(7)
      .fillColor(COLORS.obsidian)
      .text(
        'RAWAT STUDIO DESIGN — DIGITAL EXECUTION & AUDIT CERTIFICATE',
        leftX + 12,
        auditTop + 9,
        { characterSpacing: 0.9, lineBreak: false }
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
        `Timestamp (UTC): ${formattedSignedTimestamp}   |   Signer IP: ${input.signerIp}   |   Value: ${pdfSafeText(rendered.contractValue)}`,
        leftX + 12,
        auditTop + 22,
        { width: contentWidth - 24, lineBreak: false }
      )
      .text(`User-Agent: ${truncatedUa}`, leftX + 12, auditTop + 35, {
        width: contentWidth - 24,
        lineBreak: false,
      })
      .text(`SHA-256 Digest: ${documentHash}`, leftX + 12, auditTop + 48, {
        width: contentWidth - 24,
        lineBreak: false,
      });

    // Stamp exact content pages without ever spawning extra trailing pages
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
            `${RAWAT_STUDIO_BRAND.name.toUpperCase()} — ${pdfSafeText(rendered.title)}`,
            leftX,
            24,
            { lineBreak: false }
          )
          .text(`REF: ${rendered.referenceNumber}`, leftX, 24, {
            width: contentWidth,
            align: 'right',
            lineBreak: false,
          });

        doc
          .moveTo(leftX, 36)
          .lineTo(rightX, 36)
          .lineWidth(0.5)
          .strokeColor(COLORS.border)
          .stroke();
      }

      const footerY = pageHeight - 32;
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
