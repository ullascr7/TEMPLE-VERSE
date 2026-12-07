import { GoogleGenAI, Type } from '@google/genai';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface RetrievedTempleContext {
  temple: {
    id: number;
    slug: string;
    canonicalNameEn: string;
    canonicalNameKn: string | null;
    state: string;
    district: string;
    locality: string | null;
    primaryDeityEn: string | null;
    religiousTradition: string | null;
    dynasty: string | null;
    architecturalStyle: string | null;
    styleEvidenceNote: string | null;
    constructionPeriod: string | null;
    patronBuilderEn: string | null;
    overviewEn: string;
    overviewKn: string | null;
    conservationStatus: string | null;
    isSampleData: boolean;
    claims: Array<{
      id: number;
      claimCategory: string;
      epistemicStatus: string;
      claimTextEn: string;
      claimTextKn: string | null;
      sources: Array<{
        id: number;
        title: string;
        authorOrInstitution: string;
        publicationYear: string | null;
        citationText: string;
        excerpt: string | null;
        pageOrReference: string | null;
      }>;
    }>;
    inscriptions: Array<{
      inscriptionNumber: string;
      titleEn: string;
      language: string;
      script: string;
      dateEstimate: string | null;
      sourceInstitution: string;
      summaryEn: string;
      translationExcerptEn: string | null;
    }>;
    architecturalFeatures: Array<{
      featureNameEn: string;
      category: string;
      descriptionEn: string;
      evidenceNote: string | null;
    }>;
    historicalEvents: Array<{
      dateLabel: string;
      titleEn: string;
      descriptionEn: string;
      dynasty: string | null;
    }>;
    traditions: Array<{
      traditionType: string;
      titleEn: string;
      descriptionEn: string;
      sourceNote: string | null;
    }>;
  } | null;
  catalog: Array<{
    id: number;
    slug: string;
    canonicalNameEn: string;
    canonicalNameKn: string | null;
    state: string;
    dynasty: string | null;
  }>;
}

export interface AssistantAnswerPayload {
  answer: string;
  evidenceVsTraditionNote: string;
  gapsOrUncertainty: string;
  citationsUsed: Array<{
    sourceId: number;
    title: string;
    citationText: string;
    referenceDetail: string;
  }>;
}

export async function generateGroundedTempleAnswer(
  question: string,
  language: 'en' | 'kn',
  context: RetrievedTempleContext
): Promise<AssistantAnswerPayload> {
  const ai = getGeminiClient();

  const targetLanguageLabel = language === 'kn' ? 'Kannada (ಕನ್ನಡ)' : 'English';

  const evidencePacket = context.temple
    ? JSON.stringify(
        {
          temple: {
            nameEn: context.temple.canonicalNameEn,
            nameKn: context.temple.canonicalNameKn,
            location: `${context.temple.district}, ${context.temple.state}`,
            deity: context.temple.primaryDeityEn,
            tradition: context.temple.religiousTradition,
            dynasty: context.temple.dynasty,
            style: context.temple.architecturalStyle,
            styleEvidenceNote: context.temple.styleEvidenceNote,
            period: context.temple.constructionPeriod,
            patron: context.temple.patronBuilderEn,
            overviewEn: context.temple.overviewEn,
            conservationStatus: context.temple.conservationStatus,
            isSampleRecord: context.temple.isSampleData,
          },
          historicalClaims: context.temple.claims.map((c) => ({
            category: c.claimCategory,
            epistemicStatus: c.epistemicStatus,
            statement: c.claimTextEn,
            sources: c.sources.map((s) => ({
              sourceId: s.id,
              title: s.title,
              citationText: s.citationText,
              pageOrReference: s.pageOrReference ?? '',
              excerpt: s.excerpt ?? '',
            })),
          })),
          inscriptions: context.temple.inscriptions,
          architecturalFeatures: context.temple.architecturalFeatures,
          timelineEvents: context.temple.historicalEvents,
          traditionsAndLegends: context.temple.traditions,
        },
        null,
        2
      )
    : JSON.stringify(
        {
          note: 'No single temple matched the query directly. Available sample temples in TempleVerse database:',
          availableTemples: context.catalog,
        },
        null,
        2
      );

  const systemInstruction = `You are the scholarly archivist assistant for TempleVerse India.
STRICT GROUNDING RULES:
1. Answer ONLY using the provided DATABASE EVIDENCE PACKET. Do NOT rely on outside memory to invent dates, builders, dynasties, inscriptions, or citations.
2. Answer clearly in ${targetLanguageLabel}. Preserve proper historical and architectural terminology (such as vimana, shikhara, jagati, gopuram, sthalapurana).
3. Explicitly distinguish archaeological/epigraphic evidence (claims marked 'archaeological_evidence' or 'historical_record' and inscriptions) from religious tradition or oral folklore ('traditionsAndLegends' / 'traditional_account').
4. If evidence is marked 'disputed' or is absent from the provided packet, explicitly state what is uncertain or not documented in the current TempleVerse records.
5. Only list citations in 'citationsUsed' that appear verbatim in the evidence packet with their exact sourceId, title, and citationText.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `USER QUESTION: ${question}\n\nDATABASE EVIDENCE PACKET:\n${evidencePacket}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: `Clear, accurate answer in ${targetLanguageLabel} grounded strictly in the retrieved database evidence.`,
            },
            evidenceVsTraditionNote: {
              type: Type.STRING,
              description: `Short explanation in ${targetLanguageLabel} distinguishing epigraphic/archaeological evidence from religious tradition or legend.`,
            },
            gapsOrUncertainty: {
              type: Type.STRING,
              description: `Note in ${targetLanguageLabel} explaining any incomplete, disputed, or missing evidence in the current archive.`,
            },
            citationsUsed: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sourceId: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  citationText: { type: Type.STRING },
                  referenceDetail: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText) as Partial<AssistantAnswerPayload>;

    return {
      answer:
        parsed.answer ||
        (language === 'kn'
          ? 'ಲಭ್ಯವಿರುವ ದಾಖಲೆಗಳಲ್ಲಿ ಈ ಪ್ರಶ್ನೆಗೆ ಸ್ಪಷ್ಟ ಉತ್ತರ ಕಂಡುಬಂದಿಲ್ಲ.'
          : 'The currently retrieved archive records do not contain enough documented evidence to answer this question.'),
      evidenceVsTraditionNote: parsed.evidenceVsTraditionNote || '',
      gapsOrUncertainty: parsed.gapsOrUncertainty || '',
      citationsUsed: Array.isArray(parsed.citationsUsed) ? parsed.citationsUsed : [],
    };
  } catch (err) {
    console.warn('Gemini assistant fallback activated:', err instanceof Error ? err.message : err);
    if (!context.temple) {
      const sampleNames = context.catalog
        .slice(0, 8)
        .map((c) => (language === 'kn' && c.canonicalNameKn ? c.canonicalNameKn : c.canonicalNameEn))
        .join(', ');
      return {
        answer:
          language === 'kn'
            ? `ಈ ಪ್ರಶ್ನೆಗೆ ಸಂಬಂಧಿಸಿದಂತೆ ನಿರ್ದಿಷ್ಟ ದೇವಾಲಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಪ್ರಸ್ತುತ ಸಂಗ್ರಹದಲ್ಲಿರುವ ಕೆಲವು ದೇವಾಲಯಗಳು: ${sampleNames}.`
            : `Select a specific temple from the dropdown or mention its name to retrieve archived records. Featured entries in the catalog include: ${sampleNames}.`,
        evidenceVsTraditionNote:
          language === 'kn'
            ? 'ಪುರಾವೆ ಆಧಾರಿತ ದತ್ತಸಂಚಯದ ಉತ್ತರವನ್ನು ತೋರಿಸಲಾಗಿದೆ.'
            : 'Direct PostgreSQL catalog lookup returned (live AI synthesis temporarily busy).',
        gapsOrUncertainty:
          language === 'kn'
            ? 'ದಯವಿಟ್ಟು ನಿರ್ದಿಷ್ಟ ದೇವಾಲಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Choose a specific temple above for full epigraphic claims, inscriptions, and citations.',
        citationsUsed: [],
      };
    }

    const t = context.temple;
    const overview = language === 'kn' && t.overviewKn ? t.overviewKn : t.overviewEn;
    const topClaims = t.claims
      .slice(0, 3)
      .map((c) => `• ${language === 'kn' && c.claimTextKn ? c.claimTextKn : c.claimTextEn}`)
      .join('\n');
    const citations: AssistantAnswerPayload['citationsUsed'] = [];
    const seenSrc = new Set<number>();
    for (const c of t.claims) {
      for (const s of c.sources) {
        if (!seenSrc.has(s.id)) {
          seenSrc.add(s.id);
          citations.push({
            sourceId: s.id,
            title: s.title,
            citationText: s.citationText,
            referenceDetail: s.pageOrReference || '',
          });
        }
      }
    }

    const tradNote =
      t.traditions.length > 0
        ? t.traditions.map((tr) => `${tr.titleEn}: ${tr.descriptionEn}`).join(' ')
        : language === 'kn'
          ? 'ಈ ದಾಖಲೆಯಲ್ಲಿ ಶಾಸನ ಮತ್ತು ಸ್ಥಳಪುರಾಣ ಮಾಹಿತಿಯನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ.'
          : 'Epigraphic/archaeological claims are separated from devotional traditions in the profile.';

    return {
      answer: `${overview}${topClaims ? `\n\n${topClaims}` : ''}`,
      evidenceVsTraditionNote: tradNote,
      gapsOrUncertainty:
        language === 'kn'
          ? 'ಲೈವ್ AI ಸಂಯೋಜನೆ ತಾತ್ಕಾಲಿಕವಾಗಿ ವ್ಯಸ್ತವಾಗಿದ್ದ ಕಾರಣ TempleVerse ದತ್ತಸಂಚಯದ ನೇರ ಪರಿಶೀಲಿತ ದಾಖಲೆಗಳನ್ನು ತೋರಿಸಲಾಗಿದೆ.'
          : 'Direct PostgreSQL archival records shown because live AI synthesis reached its temporary quota.',
      citationsUsed: citations,
    };
  }
}

export interface ExtractedDraftPayload {
  claims: Array<{
    claimCategory: string;
    epistemicStatus: string;
    claimTextEn: string;
    claimTextKn: string;
  }>;
  inscriptions: Array<{
    inscriptionNumber: string;
    titleEn: string;
    language: string;
    script: string;
    dateEstimate: string;
    summaryEn: string;
  }>;
  architecturalFeatures: Array<{
    featureNameEn: string;
    category: string;
    descriptionEn: string;
  }>;
  kannadaOverviewDraft: string;
  cautionNotes: string;
}

export async function extractStructuredTempleData(
  sourceText: string,
  templeNameHint?: string
): Promise<ExtractedDraftPayload> {
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Extract structured historical claims, inscriptions, architectural features, and a draft Kannada summary ONLY from the provided archival excerpt${templeNameHint ? ` regarding ${templeNameHint}` : ''}. Do NOT invent dates, inscriptions, or facts absent from the input text.\n\nSOURCE EXCERPT:\n${sourceText}`,
    config: {
      systemInstruction:
        'You are a museum epigraphy & heritage data-extraction assistant. Extract ONLY claims explicitly supported by the user-provided source text. Mark uncertain or oral claims as traditional_account or disputed. All Kannada translations are drafts awaiting human scholarly review.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          claims: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                claimCategory: { type: Type.STRING },
                epistemicStatus: { type: Type.STRING },
                claimTextEn: { type: Type.STRING },
                claimTextKn: { type: Type.STRING },
              },
            },
          },
          inscriptions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                inscriptionNumber: { type: Type.STRING },
                titleEn: { type: Type.STRING },
                language: { type: Type.STRING },
                script: { type: Type.STRING },
                dateEstimate: { type: Type.STRING },
                summaryEn: { type: Type.STRING },
              },
            },
          },
          architecturalFeatures: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                featureNameEn: { type: Type.STRING },
                category: { type: Type.STRING },
                descriptionEn: { type: Type.STRING },
              },
            },
          },
          kannadaOverviewDraft: { type: Type.STRING },
          cautionNotes: { type: Type.STRING },
        },
      },
    },
  });

  const rawText = (response.text ?? '{}').trim();
  const parsed = JSON.parse(rawText) as Partial<ExtractedDraftPayload>;
  return {
    claims: Array.isArray(parsed.claims) ? parsed.claims : [],
    inscriptions: Array.isArray(parsed.inscriptions) ? parsed.inscriptions : [],
    architecturalFeatures: Array.isArray(parsed.architecturalFeatures)
      ? parsed.architecturalFeatures
      : [],
    kannadaOverviewDraft: parsed.kannadaOverviewDraft || '',
    cautionNotes: parsed.cautionNotes || 'AI-extracted draft requiring human verification before publication.',
  };
}

export interface GroundedWebCitation {
  title: string;
  uri: string;
}

interface WikiDiscoveryData {
  title: string;
  extract: string;
  pageUrl: string;
  thumbnailUrl: string | null;
}

async function fetchWikipediaTempleFallback(query: string): Promise<WikiDiscoveryData | null> {
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      `${query} temple India`
    )}&format=json&origin=*`;
    const sRes = await fetch(searchUrl, {
      headers: { 'User-Agent': 'TempleVerseIndia/1.0' },
      signal: AbortSignal.timeout(4500),
    });
    if (!sRes.ok) return null;
    const sJson = (await sRes.json()) as {
      query?: { search?: Array<{ title?: string }> };
    };
    const topTitle = sJson.query?.search?.[0]?.title;
    if (!topTitle) return null;

    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      topTitle.replace(/ /g, '_')
    )}`;
    const sumRes = await fetch(summaryUrl, {
      headers: { 'User-Agent': 'TempleVerseIndia/1.0' },
      signal: AbortSignal.timeout(4500),
    });
    if (!sumRes.ok) return null;
    const sumJson = (await sumRes.json()) as {
      title?: string;
      extract?: string;
      thumbnail?: { source?: string };
      content_urls?: { desktop?: { page?: string } };
    };
    if (!sumJson.extract) return null;
    return {
      title: sumJson.title || topTitle,
      extract: sumJson.extract,
      pageUrl: sumJson.content_urls?.desktop?.page || '',
      thumbnailUrl: sumJson.thumbnail?.source || null,
    };
  } catch {
    return null;
  }
}

export async function discoverIndianTempleWithGrounding(
  query: string,
  language: 'en' | 'kn'
): Promise<{
  summary: string;
  citations: GroundedWebCitation[];
  thumbnailUrl: string | null;
}> {
  const langLabel = language === 'kn' ? 'Kannada (ಕನ್ನಡ)' : 'English';
  const wikiPromise = fetchWikipediaTempleFallback(query);

  let aiText = '';
  const citations: GroundedWebCitation[] = [];
  const seen = new Set<string>();

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Provide a concise, factual museum-style summary in ${langLabel} about the Indian temple matching: "${query}".
Include only verified facts found via search:
1. Location (town/district/state in India)
2. Dedicated deity / religious tradition
3. Documented dynasty, period, or architectural tradition (if verified; otherwise state it is unverified/unclear)
4. Clearly distinguish archaeological/epigraphic history from local oral tradition.
Do not invent inscriptions, dates, or citations.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    aiText = response.text?.trim() || '';
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    for (const chunk of chunks) {
      const uri = chunk?.web?.uri;
      const title = chunk?.web?.title;
      if (uri && !seen.has(uri)) {
        seen.add(uri);
        citations.push({
          uri,
          title: title || uri,
        });
      }
    }
  } catch (err) {
    console.warn('Gemini pan-India search fallback activated:', err instanceof Error ? err.message : err);
  }

  const wiki = await wikiPromise;
  if (wiki?.pageUrl && !seen.has(wiki.pageUrl)) {
    seen.add(wiki.pageUrl);
    citations.push({
      uri: wiki.pageUrl,
      title: `Wikipedia: ${wiki.title}`,
    });
  }

  if (aiText) {
    return {
      summary: aiText,
      citations,
      thumbnailUrl: wiki?.thumbnailUrl ?? null,
    };
  }

  if (wiki) {
    const prefix =
      language === 'kn'
        ? `[ಬಾಹ್ಯ ವಿಶ್ವಕೋಶ ಆಕರ: ${wiki.title} — ಮಾನವ ಪರಿಶೀಲನೆ ಬಾಕಿ]\n\n`
        : `[Encyclopedic Reference: ${wiki.title} — Unverified External Draft]\n\n`;
    return {
      summary: `${prefix}${wiki.extract}`,
      citations,
      thumbnailUrl: wiki.thumbnailUrl,
    };
  }

  return {
    summary:
      language === 'kn'
        ? 'ಈ ಹೆಸರಿನ ದೇವಾಲಯದ ಕುರಿತು ಬಾಹ್ಯ ಆಕರ ಮಾಹಿತಿ ಲಭ್ಯವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿರ್ವಾಹಕ ಪರಿಶೀಲನೆಗಾಗಿ ವಿನಂತಿಸಿ.'
        : 'External encyclopedic lookup did not find a confirmed entry for this query. Check OpenStreetMap places below or queue it for curatorial addition.',
    citations,
    thumbnailUrl: null,
  };
}

