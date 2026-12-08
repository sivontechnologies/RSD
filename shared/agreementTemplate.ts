import type { AgreementTemplateDefinition } from './types';

/**
 * ============================================================================
 * RAWAT STUDIO DESIGN — MASTER CLIENT AGREEMENT TEMPLATE
 * (Interior Design, Architectural Layouts & Spatial Execution)
 * ============================================================================
 *
 * HOW TO EDIT THIS AGREEMENT:
 * 1. Modify the `title`, `subtitle`, `preamble`, `clauses`, or `acknowledgment`
 *    strings below using plain text.
 * 2. Supported dynamic placeholders anywhere in text:
 *      - {{client_name}}    -> Replaced with the Client's Full Name / Entity
 *      - {{agreement_date}} -> Replaced with the formatted Agreement Date
 * 3. Add, remove, or reorder items in the `clauses` array freely. Both the
 *    client web contract sheet and the print-ready PDF update automatically.
 * ============================================================================
 */
export const RAWAT_STUDIO_AGREEMENT_TEMPLATE: AgreementTemplateDefinition = {
  version: '2026.3',
  documentCodePrefix: 'RSD-AGR',
  studioName: 'Rawat Studio Design',
  studioTagline: 'INTERIOR DESIGN • ARCHITECTURAL PLANNING • 3D ELEVATIONS',
  title: 'Interior Design & Architectural Consultancy Agreement',
  subtitle: 'Master Spatial Layouts, 3D Visualization & Execution Terms',

  preamble:
    'This Interior Design & Architectural Consultancy Agreement (the "Agreement") is entered into as of {{agreement_date}} by and between Rawat Studio Design ("Studio") and {{client_name}} ("Client"). Both parties agree that the terms below shall govern all architectural floor plans, 2D working drawings, 3D interior and exterior visualizations, material specifications, and design consultancy commissioned under this engagement.',

  clauses: [
    {
      number: '01',
      heading: 'Scope of Interior Design & Architectural Planning',
      paragraphs: [
        'Rawat Studio Design agrees to prepare and deliver the agreed architectural floor layouts, technical working drawings, furniture placement plans, electrical and plumbing layouts, 3D visualizations, and bespoke interior design concepts for {{client_name}} in accordance with studio standards.',
        'Any structural modifications, additional areas, or fresh layout revisions requested by {{client_name}} after approval of a finalized design stage subsequent to {{agreement_date}} shall be treated as additional scope and billed accordingly.',
      ],
    },
    {
      number: '02',
      heading: 'Site Measurements, Client Inputs & Milestone Approvals',
      paragraphs: [
        '{{client_name}} agrees to provide accurate site access, plot dimensions, functional requirements, and timely approvals at each milestone (Concept Floor Plan -> 3D Elevation & Interior Views -> Technical Working Drawings).',
        'Each design phase includes two (2) structured revision rounds. Written or digital sign-off on spatial layouts by {{client_name}} locks floor dimensions before 3D modeling and working drawings commence.',
      ],
    },
    {
      number: '03',
      heading: 'Consultancy Fees, Stage Payments & Retainer',
      paragraphs: [
        'To initiate site study and preliminary concept drafting as of {{agreement_date}}, the advance booking retainer is non-refundable once studio allocation and design work have commenced.',
        'Stage-wise milestone payments shall be settled by {{client_name}} prior to the release of high-resolution CAD/PDF working drawings, 3D renders, and final execution documents.',
      ],
    },
    {
      number: '04',
      heading: 'Site Execution Responsibility & Technical Verification',
      paragraphs: [
        'All architectural drawings and interior specifications prepared by Rawat Studio Design are intended to be executed by qualified civil contractors, structural engineers, and skilled craftsmen on site.',
        'Unless turnkey execution is separately contracted, on-site civil quality, material procurement, statutory municipal approvals, and site safety remain the responsibility of {{client_name}} and their appointed contractors.',
      ],
    },
    {
      number: '05',
      heading: 'Design Copyright & Portfolio Documentation',
      paragraphs: [
        'All architectural drawings, CAD files, 3D models, and bespoke interior details remain the intellectual property of Rawat Studio Design and are licensed to {{client_name}} strictly for single-site execution of the commissioned project.',
        'Rawat Studio Design retains authorship credit and the right to photograph or showcase 3D renders, drawings, and completed spaces within Rawat Studio Design’s portfolio and publications.',
      ],
    },
    {
      number: '06',
      heading: 'Binding Electronic Execution',
      paragraphs: [
        'Rawat Studio Design’s total liability under this engagement shall not exceed the consultancy fees actually paid by {{client_name}} under this Agreement. By signing electronically below, {{client_name}} confirms full acceptance of these terms with the same legal validity as a physical signature.',
      ],
    },
  ],

  acknowledgment:
    'IN WITNESS WHEREOF, {{client_name}} acknowledges having reviewed and accepted all architectural planning and interior design terms of Rawat Studio Design effective as of {{agreement_date}}.',

  studioRepresentative: {
    name: 'Rawat Studio Design',
    role: 'Principal Interior & Architectural Designer',
  },
};
