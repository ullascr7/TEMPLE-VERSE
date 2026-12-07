export type Language = 'en' | 'kn';

export interface TempleImageRecord {
  id: number;
  templeId: number;
  imageUrl: string;
  captionEn: string;
  captionKn: string | null;
  isPrimary: boolean;
  originalSource: string;
  creator: string;
  licence: string;
  attribution: string;
  permissionStatus: string;
}

export interface TempleNameRecord {
  id: number;
  templeId: number;
  nameText: string;
  languageCode: string;
  scriptType: string;
  nameType: string;
  isPrimary: boolean;
}

export interface SourceRecord {
  id: number;
  title: string;
  authorOrInstitution: string;
  publicationYear: string | null;
  sourceType: string;
  url: string | null;
  citationText: string;
  reliabilityTier: string;
  excerpt?: string | null;
  pageOrReference?: string | null;
}

export interface HistoricalClaimRecord {
  id: number;
  templeId: number;
  claimCategory: string;
  epistemicStatus: 'archaeological_evidence' | 'historical_record' | 'disputed' | 'traditional_account' | string;
  claimTextEn: string;
  claimTextKn: string | null;
  verificationStatus: string;
  sources: SourceRecord[];
}

export interface InscriptionRecord {
  id: number;
  templeId: number;
  inscriptionNumber: string;
  titleEn: string;
  titleKn: string | null;
  language: string;
  script: string;
  dateEstimate: string | null;
  dynastyContext: string | null;
  sourceInstitution: string;
  summaryEn: string;
  summaryKn: string | null;
  translationExcerptEn: string | null;
  translationExcerptKn: string | null;
  source?: SourceRecord | null;
  verificationStatus: string;
}

export interface ArchitecturalFeatureRecord {
  id: number;
  templeId: number;
  featureNameEn: string;
  featureNameKn: string | null;
  category: string;
  descriptionEn: string;
  descriptionKn: string | null;
  evidenceNote: string | null;
  verificationStatus: string;
}

export interface HistoricalEventRecord {
  id: number;
  templeId: number;
  eventYearStart: number | null;
  eventYearEnd: number | null;
  dateLabel: string;
  titleEn: string;
  titleKn: string | null;
  descriptionEn: string;
  descriptionKn: string | null;
  dynasty: string | null;
  eventType: string;
}

export interface TempleTraditionRecord {
  id: number;
  templeId: number;
  traditionType: string;
  titleEn: string;
  titleKn: string | null;
  descriptionEn: string;
  descriptionKn: string | null;
  sourceNote: string | null;
}

export interface TempleSummary {
  id: number;
  slug: string;
  canonicalNameEn: string;
  canonicalNameKn: string | null;
  state: string;
  district: string;
  locality: string | null;
  latitude: number | null;
  longitude: number | null;
  coordinatesVerified: boolean;
  primaryDeityEn: string | null;
  primaryDeityKn: string | null;
  religiousTradition: string | null;
  dynasty: string | null;
  architecturalStyle: string | null;
  styleEvidenceNote: string | null;
  constructionPeriod: string | null;
  centuryStart: number | null;
  centuryEnd: number | null;
  patronBuilderEn: string | null;
  patronBuilderKn: string | null;
  overviewEn: string;
  overviewKn: string | null;
  conservationStatus: string | null;
  unescoSite: boolean;
  verificationStatus: string;
  isPublished: boolean;
  isSampleData: boolean;
  primaryImage: TempleImageRecord | null;
  alternateNames: TempleNameRecord[];
  claimCount: number;
  inscriptionCount: number;
}

export interface DisambiguationGroup {
  sharedNameEn: string;
  sharedNameKn: string | null;
  candidates: Array<{
    id: number;
    slug: string;
    canonicalNameEn: string;
    canonicalNameKn: string | null;
    district: string;
    state: string;
    dynasty: string | null;
    constructionPeriod: string | null;
  }>;
}

export interface TempleDetail extends Omit<TempleSummary, 'primaryImage' | 'alternateNames' | 'claimCount' | 'inscriptionCount'> {
  names: TempleNameRecord[];
  claims: HistoricalClaimRecord[];
  inscriptions: InscriptionRecord[];
  architecturalFeatures: ArchitecturalFeatureRecord[];
  historicalEvents: HistoricalEventRecord[];
  images: TempleImageRecord[];
  traditions: TempleTraditionRecord[];
  references: SourceRecord[];
  relatedTemples: Array<{
    id: number;
    slug: string;
    canonicalNameEn: string;
    canonicalNameKn: string | null;
    state: string;
    district: string;
    dynasty: string | null;
    architecturalStyle: string | null;
  }>;
}

export interface FilterFacets {
  states: string[];
  districtsByState: Record<string, string[]>;
  dynasties: string[];
  styles: string[];
  traditions: string[];
}

export interface AssistantCitation {
  sourceId: number;
  title: string;
  citationText: string;
  referenceDetail: string;
}

export interface AssistantResponse {
  answer: string;
  evidenceVsTraditionNote: string;
  gapsOrUncertainty: string;
  citationsUsed: AssistantCitation[];
  matchedTemple: {
    id: number;
    slug: string;
    canonicalNameEn: string;
    canonicalNameKn: string | null;
    isSampleData: boolean;
  } | null;
}

export interface AdminReviewRecord {
  review: {
    id: number;
    templeId: number | null;
    reviewType: string;
    targetEntity: string;
    proposedPayload: unknown;
    notes: string;
    submittedByEmail: string | null;
    reviewerUid: string | null;
    status: 'pending' | 'approved' | 'rejected' | string;
    createdAt: string;
    reviewedAt: string | null;
  };
  templeNameEn: string | null;
  templeSlug: string | null;
}
