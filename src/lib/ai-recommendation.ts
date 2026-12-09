import type { AdRecord } from "./sop-types";

export type DeckContextMode = "workflow" | "tracker" | "living-file";

export interface GuardrailCheck {
  id: string;
  label: string;
  ruleRef: string;
  status: "pass" | "attention" | "mandatory";
  detail: string;
}

export interface KnowledgeCardItem {
  id: string;
  code: string;
  title: string;
  summary: string;
}

export interface AiRecommendationResult {
  headline: string;
  confidenceLabel: string;
  recommendation: string;
  nextBestAction: string;
  guardrails: GuardrailCheck[];
  knowledgeDeck: KnowledgeCardItem[];
}

export const DGCA_KNOWLEDGE_DECK: KnowledgeCardItem[] = [
  {
    id: "k-casr39",
    code: "CASR Part 39 · PM 50/2014",
    title: "Mandatory Legal Force of Airworthiness Directives",
    summary:
      "Under CASR 39.7, no person may operate an aviation product to which an AD applies except in accordance with its requirements. An AD takes absolute legal precedence over optional manufacturer Service Bulletins (SB).",
  },
  {
    id: "k-si3901",
    code: "SI 39-01 · KP 468/2014",
    title: "Issuance & Foreign AD Adoption Procedure",
    summary:
      "Governs DKPPU operational workflows from State of Design AD collection (FAA, EASA, ANAC, CAAC, TCCA), technical evaluation on Form 39-01, to DGCA AD issuance via Form 39-02 and IMSIS tracking.",
  },
  {
    id: "k-pk",
    code: "State of Registry (PK)",
    title: "Indonesian Fleet Population Verification",
    summary:
      "DKPPU must verify whether affected aircraft or engine types are listed on the Indonesian Civil Aircraft Register (PK). If fleet population is 0, the AD may be closed in IMSIS without adoption.",
  },
  {
    id: "k-amoc",
    code: "CASR 39.19 · AMOC & Ferry",
    title: "Alternative Method of Compliance",
    summary:
      "AOC/AMO operators may request an AMOC or Special Flight Permit if they demonstrate an equivalent level of safety approved by the Director General of Civil Aviation.",
  },
];

export function generateAiRecommendation(
  record: AdRecord,
  context: DeckContextMode
): AiRecommendationResult {
  const isClosed = record.status === "Closed";
  const isPublished = record.status === "Published";
  const isUrgent = Boolean(record.isUrgent);

  let headline = "";
  let recommendation = "";
  let nextBestAction = "";

  if (context === "living-file") {
    if (isPublished && record.form3902) {
      headline = `Living File Completeness Audit: ${record.form3902.dgcaAdNumber}`;
      recommendation = `Document ${record.form3902.dgcaAdNumber} cites ${record.foreignAdNumber} (${record.authority}), CASR Part 39 legal basis, and Director signature. Ensure the DGCA portal link remains active for AOC/AMO operators.`;
      nextBestAction =
        "Verify compliance deadline clarity prior to operator distribution.";
    } else if (isClosed) {
      headline = `Form 39-01 Closure Archive (${record.foreignAdNumber})`;
      recommendation = `Dossier closed at Step 5 per SI 39-01 due to zero affected PK-registered fleet. Retain Form 39-01 as ICAO USOAP audit evidence.`;
      nextBestAction =
        "Archive closure rationale in IMSIS column and retain Form 39-01.";
    } else {
      headline = `Document Compliance Preview (${record.foreignAdNumber})`;
      recommendation = `Dossier is currently at Step ${record.currentStep} (${record.status}). Complete workflow stages through Director signature before publishing to the official Living File.`;
      nextBestAction =
        "Continue execution in SOP Workflow until Form 39-02 is signed.";
    }
  } else if (isClosed) {
    headline = `Verified Non-Adoption Decision (${record.foreignAdNumber})`;
    recommendation = `IMSIS ticket closure complies with SI 39-01 as no ${record.aircraftOrProduct} aircraft are listed on the Indonesian PK register.`;
    nextBestAction =
      "No Form 39-02 required. Monitor if future PK registrations occur.";
  } else if (isPublished) {
    headline = `Adoption Cycle Complete · ${record.form3902?.dgcaAdNumber ?? record.foreignAdNumber}`;
    recommendation = `AD is published on the DGCA portal, logged in the Living File, and notified to Specialist and PM. Operators must comply per CASR 39.7.`;
    nextBestAction =
      "Monitor AOC/AMO operator compliance reports per Form 39-02 schedule.";
  } else {
    switch (record.currentStep) {
      case 1:
        headline = `Pre-Registration Foreign AD (${record.authority})`;
        recommendation = `AI detected ${record.foreignAdNumber} from ${record.authority} for ${record.aircraftOrProduct}. Forward to Admin for IMSIS registration to track the ${record.foreignEffectiveDate} effective date.`;
        nextBestAction = "Send to Admin for Input to IMSIS (Step 2).";
        break;
      case 2:
        headline = `Initial Ticket Validation: ${record.imsisTicket}`;
        recommendation = `IMSIS ticket created with Received status. Initiate tiered disposition from Director to PM so the ${record.discipline} Specialist can be assigned.`;
        nextBestAction = "Start Tiered Disposition from Director (Step 3).";
        break;
      case 3:
        headline = `Expedite Tiered Disposition (${record.discipline})`;
        recommendation = isUrgent
          ? `Marked HIGH SAFETY PRIORITY. Complete all 4 disposition tiers within 24 hours so Form 39-01 technical evaluation begins promptly.`
          : `Complete the 4-tier disposition chain (Director -> Deputy Director -> E&ET Coordinator -> PM) to unlock Form 39-01 for the ${record.discipline} Specialist.`;
        nextBestAction = "Approve next disposition tier until received by PM.";
        break;
      case 4:
        headline = `Form 39-01 Technical Evaluation Guide (${record.discipline})`;
        recommendation = `Focus Form 39-01 review on: (1) affected PK fleet count, (2) referenced Service Bulletin alignment, and (3) whether ${record.authority} compliance windows are achievable for national operators.`;
        nextBestAction =
          "Complete Form 39-01 and submit to Step 5 for verification.";
        break;
      case 5:
        headline = `SI 39-01 Decision Gate: Adopt or Close?`;
        recommendation = `Verify PK fleet population on Form 39-01. If > 0 aircraft are registered, select Adopted (Yes). If 0 aircraft, select Not Adopted and record rationale in IMSIS.`;
        nextBestAction =
          "Select Yes branch (Step 6) or No branch (close IMSIS ticket).";
        break;
      case 6:
        headline = `Adoption Determination by Program Manager`;
        recommendation = `Specialist review confirms the AD is eligible for adoption. PM may approve adoption so Admin can draft the DGCA AD text (Form 39-02).`;
        nextBestAction = "Confirm Adoption and route to Admin (Step 7).";
        break;
      case 7:
        headline = `DGCA AD Drafting (Form 39-02)`;
        recommendation = `Ensure Form 39-02 cites the source AD (${record.foreignAdNumber}), effective date, and explicit compliance window per CASR 39.7.`;
        nextBestAction =
          "Finalize Form 39-02 and submit to Director (Step 8).";
        break;
      case 8:
      default:
        headline = `Ready for Signature & Final Publication`;
        recommendation = `Once Form 39-02 is signed by the Director, publish to the DGCA portal, update the Living File, and upload to IMSIS (executor confirmation pending per draft SOP).`;
        nextBestAction =
          "Complete signature / publication to IMSIS (Step 9).";
        break;
    }
  }

  const guardrails: GuardrailCheck[] = [
    {
      id: "g-casr",
      label: "CASR 39.7 Mandatory Compliance",
      ruleRef: "PM 50/2014",
      status: isUrgent ? "mandatory" : "pass",
      detail: isUrgent
        ? "High priority: AD is legally mandatory and supersedes manufacturer Service Bulletins."
        : "Legal basis grounded in CASR Part 39 (PM 50/2014).",
    },
    {
      id: "g-pk",
      label: "PK Fleet Population Check",
      ruleRef: "SI 39-01",
      status: record.form3901 ? "pass" : "attention",
      detail: record.form3901
        ? `Recorded: ${record.form3901.affectedFleetIndonesia}`
        : "Not yet verified on Form 39-01 (Step 4).",
    },
    {
      id: "g-hitl",
      label: "Human-in-the-Loop Authority",
      ruleRef: "DKPPU SOP",
      status: "mandatory",
      detail:
        "AI provides advisory guidance only; adoption decisions and Form 39-02 signatures require authorized DKPPU officials.",
    },
  ];

  return {
    headline,
    confidenceLabel: "DKPPU Regulation Validated",
    recommendation,
    nextBestAction,
    guardrails,
    knowledgeDeck: DGCA_KNOWLEDGE_DECK,
  };
}
