import type {
  AgreementTemplateDefinition,
  AgreementType,
} from './types';

/**
 * ============================================================================
 * RAWAT STUDIO DESIGN — CONCISE MASTER AGREEMENT TEMPLATES
 * 1. CLIENT_AGREEMENT_TEMPLATE     -> For Property Owners / Design Clients
 * 2. CONTRACTOR_AGREEMENT_TEMPLATE -> For Contractors / Site Execution Vendors
 * ============================================================================
 *
 * Supported dynamic placeholders anywhere in text:
 *   - {{client_name}}    -> Client Name OR Contractor / Vendor Name
 *   - {{contract_value}} -> Formatted Contract / Project Value (e.g., ₹4,50,000)
 *   - {{agreement_date}} -> Formatted Effective Date
 * ============================================================================
 */

export const CLIENT_AGREEMENT_TEMPLATE: AgreementTemplateDefinition = {
  type: 'client',
  version: '2026.4',
  documentCodePrefix: 'RSD-CLT',
  studioName: 'Rawat Studio Design',
  studioTagline: 'INTERIOR DESIGN • ARCHITECTURAL PLANNING • BESPOKE SPACES',
  title: 'Client Design & Consultancy Agreement',
  subtitle: 'Project Scope, Commercial Value & Execution Terms',
  partyRoleLabel: 'CLIENT / PROPERTY OWNER',
  signatureRoleLabel: 'ACCEPTED & SIGNED BY CLIENT',

  preamble:
    'This Agreement is entered into on {{agreement_date}} between Rawat Studio Design ("Studio") and {{client_name}} ("Client") for a total agreed project value of {{contract_value}}, subject to the terms set forth below.',

  clauses: [
    {
      number: '01',
      heading: 'Scope of Services',
      paragraphs: [
        'Rawat Studio Design shall deliver spatial planning, architectural layouts, visual concepts, technical execution drawings, and material selections tailored to the project requirements of {{client_name}}.',
        'Any structural additions or post-approval scope changes requested after {{agreement_date}} shall be billed separately upon mutual confirmation.',
      ],
    },
    {
      number: '02',
      heading: 'Approvals & Revisions',
      paragraphs: [
        '{{client_name}} agrees to provide accurate site access, functional inputs, and timely stage sign-offs. Each milestone includes up to two (2) structured revision rounds before final drawings are locked for site execution.',
      ],
    },
    {
      number: '03',
      heading: 'Contract Value & Payment Schedule',
      paragraphs: [
        'The total agreed consultancy/project fee is {{contract_value}}. The initial booking advance is non-refundable once studio work commences, and milestone installments must be cleared prior to the release of final execution deliverables.',
      ],
    },
    {
      number: '04',
      heading: 'Site Execution & Responsibilities',
      paragraphs: [
        'Unless turnkey execution is explicitly included within {{contract_value}}, on-site civil workmanship, vendor procurement, statutory municipal approvals, and site safety remain the responsibility of {{client_name}} and their appointed contractors.',
      ],
    },
    {
      number: '05',
      heading: 'Intellectual Property & Binding Execution',
      paragraphs: [
        'All designs and drawings remain the intellectual property of Rawat Studio Design, licensed strictly for single-site execution of this project, with studio portfolio rights reserved. Total studio liability shall not exceed the fees paid, and electronic signature below carries full legal force.',
      ],
    },
  ],

  acknowledgment:
    'IN WITNESS WHEREOF, {{client_name}} confirms acceptance of all terms and the agreed value of {{contract_value}} effective {{agreement_date}}.',

  studioRepresentative: {
    name: 'Ar. Ankit Rawat',
    role: 'Founder & Principal Architect',
  },
};

export const CONTRACTOR_AGREEMENT_TEMPLATE: AgreementTemplateDefinition = {
  type: 'contractor',
  version: '2026.4',
  documentCodePrefix: 'RSD-CTR',
  studioName: 'Rawat Studio Design',
  studioTagline: 'SITE EXECUTION • WORK ORDER • QUALITY & TIMELINE CONTRACT',
  title: 'Contractor Work Order & Execution Agreement',
  subtitle: 'Site Scope, Contract Value, Quality Standards & Payment Terms',
  partyRoleLabel: 'CONTRACTOR / EXECUTING PARTY',
  signatureRoleLabel: 'ACCEPTED & SIGNED BY CONTRACTOR',

  preamble:
    'This Contractor Execution Agreement is executed on {{agreement_date}} between Rawat Studio Design ("Studio") and {{client_name}} ("Contractor") for an agreed contract value of {{contract_value}}, governing all assigned site execution work.',

  clauses: [
    {
      number: '01',
      heading: 'Assigned Work & Specification Compliance',
      paragraphs: [
        '{{client_name}} undertakes to execute the assigned site work strictly in accordance with Rawat Studio Design’s approved drawings, dimensions, material brands, and finish benchmarks. No deviation or substitution is permitted without prior approval from the Studio.',
      ],
    },
    {
      number: '02',
      heading: 'Contract Value & Stage-Wise Billing',
      paragraphs: [
        'The total settled contract amount is {{contract_value}}. Payments shall be released strictly against verified physical site progress and joint measurement certification by Rawat Studio Design. No extra claim beyond {{contract_value}} shall be entertained without a prior written variation order.',
      ],
    },
    {
      number: '03',
      heading: 'Workmanship Quality, Rectification & Wastage',
      paragraphs: [
        '{{client_name}} shall deploy skilled labor and proper tools at site. Any defective finish, wrong alignment, or material damage caused by negligence shall be dismantled and rectified by {{client_name}} at their own cost without delaying handover.',
      ],
    },
    {
      number: '04',
      heading: 'Timeline, Workforce Discipline & Site Safety',
      paragraphs: [
        'Timely completion is mandatory. {{client_name}} is solely responsible for daily labor supervision, site cleanliness, worker safety gear, and compliance with building regulations, holding Rawat Studio Design and the property owner harmless against any labor or site accident claims.',
      ],
    },
    {
      number: '05',
      heading: 'Retention, Handover & Electronic Acceptance',
      paragraphs: [
        'Final settlement of {{contract_value}} is subject to complete snag rectification, site cleaning, and final inspection approval by Rawat Studio Design. Should {{client_name}} abandon or unreasonably delay work, the Studio reserves the right to reassign remaining tasks at the Contractor’s risk and cost. Digital signature below constitutes a legally binding commitment.',
      ],
    },
  ],

  acknowledgment:
    'IN WITNESS WHEREOF, {{client_name}} accepts this Work Order for {{contract_value}} and agrees to execute all work as per Rawat Studio Design standards effective {{agreement_date}}.',

  studioRepresentative: {
    name: 'Ar. Ankit Rawat',
    role: 'Founder & Principal Architect',
  },
};

export const RAWAT_STUDIO_AGREEMENT_TEMPLATE = CLIENT_AGREEMENT_TEMPLATE;

export function getAgreementTemplateByType(
  type: AgreementType = 'client'
): AgreementTemplateDefinition {
  return type === 'contractor'
    ? CONTRACTOR_AGREEMENT_TEMPLATE
    : CLIENT_AGREEMENT_TEMPLATE;
}
