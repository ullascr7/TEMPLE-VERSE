import React from 'react';
import { ArrowRight } from 'lucide-react';
import { AppRoute } from '../components/Header';
import { useLanguage } from '../context/LanguageContext';

interface ArchitectureExplorerPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const ArchitectureExplorerPage: React.FC<ArchitectureExplorerPageProps> = ({
  onNavigate,
}) => {
  const { bi } = useLanguage();

  const traditions = [
    {
      id: 'nagara',
      titleEn: 'Nagara Architecture',
      titleKn: 'ನಾಗರ ವಾಸ್ತುಶಿಲ್ಪ',
      regionEn: 'Northern, Central & Eastern India',
      summaryEn:
        'Characterised in architectural treatises (Shilpa Shastras) by a square sanctum (garbhagriha) projecting stepped offsets (rathas) and crowned by a curvilinear shikhara spire topped with a ribbed stone amalaka disc and kalasha finial.',
      summaryKn:
        'ಉತ್ತರ, ಮಧ್ಯ ಮತ್ತು ಪೂರ್ವ ಭಾರತದಲ್ಲಿ ಪ್ರಚಲಿತವಿರುವ ನಾಗರ ಶೈಲಿಯು ವಕ್ರರೇಖೆಯ ಶಿಖರ, ಆಮಲಕ ಮತ್ತು ಕಲಶದಿಂದ ಗುರುತಿಸಲ್ಪಡುತ್ತದೆ.',
      elements: ['Curvilinear Latina / Sekhari Shikhara', 'Amalaka & Kalasha crowning elements', 'Jagati raised plinth & axial mandapas'],
      filterQuery: 'Nagara',
      sampleExample: 'Kandariya Mahadeva (Khajuraho) & Konark Sun Temple',
    },
    {
      id: 'dravida',
      titleEn: 'Dravida Architecture',
      titleKn: 'ದ್ರಾವಿಡ ವಾಸ್ತುಶಿಲ್ಪ',
      regionEn: 'Southern India & Deccan (Karnataka / Tamil Nadu)',
      summaryEn:
        'Defined by a terraced pyramidal superstructure (vimana) composed of diminishing horizontal storeys (talas) adorned with miniature pavilion motifs (kutas and shalas), enclosed within walled prakara courtyards entered through monumental gopurams.',
      summaryKn:
        'ದಕ್ಷಿಣ ಭಾರತದ ದ್ರಾವಿಡ ಶೈಲಿಯು ಮೆಟ್ಟಿಲುಗಳಂತಹ ಅಂತಸ್ತುಗಳನ್ನು (ತಳಗಳು) ಹೊಂದಿರುವ ಪಿರಮಿಡ್ ಆಕಾರದ ವಿಮಾನ, ಪ್ರಾಕಾರ ಮತ್ತು ಗೋಪುರಗಳಿಂದ ಗುರುತಿಸಲ್ಪಡುತ್ತದೆ.',
      elements: ['Stepped Pyramidal Vimana', 'Octagonal or domical Shikhara crown', 'Walled Prakara & Gateway Gopurams'],
      filterQuery: 'Dravida',
      sampleExample: 'Brihadeeswarar (Thanjavur), Pattadakal & Hampi Virupaksha',
    },
    {
      id: 'vesara',
      titleEn: 'Vesara Architecture',
      titleKn: 'ವೇಸರ ವಾಸ್ತುಶಿಲ್ಪ',
      regionEn: 'Deccan & Karnataka (Chalukya–Hoysala Idioms)',
      summaryEn:
        'A regional synthesis documented across the Deccan combining northern vertical-ribbed proportions with southern stepped tiers. Under the Hoysalas of Karnataka, Vesara evolved stellate (star-shaped) plans, soapstone carving, and bell-shaped lathe-turned pillars.',
      summaryKn:
        'ನಾಗರ ಮತ್ತು ದ್ರಾವಿಡ ಶೈಲಿಗಳ ಸಮನ್ವಯವಾದ ವೇಸರ ಶೈಲಿಯು ಕರ್ನಾಟಕದ ಚಾಲುಕ್ಯ ಮತ್ತು ಹೊಯ್ಸಳ ದೇಗುಲಗಳಲ್ಲಿ ನಕ್ಷತ್ರಾಕಾರದ ಜಗತಿ ಹಾಗೂ ಬಳಪದ ಕಲ್ಲಿನ ಕೆತ್ತನೆಗಳಲ್ಲಿ ವಿಕಸನಗೊಂಡಿತು.',
      elements: ['Stellate (Star-shaped) Plan & Jagati', 'Chloritic Schist (Soapstone) Medium', 'Kuta-Stambha & Compressed Tiers'],
      filterQuery: 'Vesara',
      sampleExample: 'Chennakeshava (Belur) & Hoysaleswara (Halebidu)',
    },
    {
      id: 'rock-cut',
      titleEn: 'Rock-Cut & Monolithic Temples',
      titleKn: 'ಬಂಡೆ ಕೊರೆದ ಮತ್ತು ಏಕಶಿಲಾ ದೇವಾಲಯಗಳು',
      regionEn: 'Deccan Trap Basalt, Sandstone & Granite Escarpments',
      summaryEn:
        'Rather than assembling quarried blocks with mortar or dry joints, artisans excavated sanctuaries directly into living cliffs—progressing from interior cave halls (chaityas/mandapas) to free-standing monoliths carved downward from a hill crest.',
      summaryKn:
        'ಬೆಟ್ಟದ ಬಂಡೆಗಳನ್ನು ಕೊರೆದು ಗುಹಾಲಯಗಳನ್ನಾಗಿ ಅಥವಾ ಮೇಲಿನಿಂದ ಕೆಳಕ್ಕೆ ಕೆತ್ತಿದ ಏಕಶಿಲಾ ಸ್ಮಾರಕಗಳಾಗಿ ನಿರ್ಮಿಸಿದ ವಾಸ್ತು ತಂತ್ರಜ್ಞಾನ.',
      elements: ['Top-down subtractive quarrying', 'Monolithic structural continuity', 'Integrated cliff-face courtyards'],
      filterQuery: 'Rock-cut',
      sampleExample: 'Kailasa Temple (Cave 16), Ellora',
    },
  ];

  const technicalConcepts = [
    {
      titleEn: 'Temple Construction Techniques',
      titleKn: 'ದೇಗುಲ ನಿರ್ಮಾಣ ತಂತ್ರಜ್ಞಾನ',
      bodyEn:
        'Traditional stone temples predominantly employed dry-masonry interlocking joints (mortise-and-tenon, iron clamps, or precisely dressed granite courses) without lime mortar in load-bearing superstructures, relying on gravity and corbelled arches rather than true voussoir domes.',
      bodyKn:
        'ಪ್ರಾಚೀನ ಶಿಲಾ ದೇವಾಲಯಗಳಲ್ಲಿ ಸುಣ್ಣ-ಗಾರೆ ಬಳಸದೆ ಕಲ್ಲುಗಳನ್ನು ಪರಸ್ಪರ ಜೋಡಿಸುವ ಡ್ರೈ-ಮೇಸನರಿ ತಂತ್ರ ಮತ್ತು ಕಾರ್ಬೆಲ್ (corbelled) ಛಾವಣಿ ವಿಧಾನಗಳನ್ನು ಬಳಸಲಾಗುತ್ತಿತ್ತು.',
    },
    {
      titleEn: 'Sculptures & Lathe-Turned Pillars',
      titleKn: 'ಶಿಲ್ಪಕಲೆ ಮತ್ತು ಕಡೆದ ಸ್ತಂಭಗಳು',
      bodyEn:
        'In Hoysala Karnataka, softer chloritic schist allowed blocks to be mounted on horizontal stone lathes for symmetric bell profiles, whereas Vijayanagara and Chola granite pillars integrated monolithic colonnettes, yali brackets, and narrative plinth friezes.',
      bodyKn:
        'ಹೊಯ್ಸಳರ ಬಳಪದ ಕಲ್ಲಿನ ಸ್ತಂಭಗಳನ್ನು ಯಂತ್ರದಂತಹ ತಿರುಗಣೆಗಳ ಮೇಲೆ ಕಡೆದು ಹೊಳಪು ನೀಡಲಾಗುತ್ತಿತ್ತು; ಚೋಳ ಮತ್ತು ವಿಜಯನಗರ ಶೈಲಿಯಲ್ಲಿ ಗಟ್ಟಿ ಗ್ರಾನೈಟ್ ಕಂಬಗಳ ಮೇಲೆ ಉಪಸ್ತಂಭ ಹಾಗೂ ಯಾಳಿ ಶಿಲ್ಪಗಳನ್ನು ಕೆತ್ತಲಾಗುತ್ತಿತ್ತು.',
    },
    {
      titleEn: 'Gopurams vs. Vimanas',
      titleKn: 'ಗೋಪುರಗಳು ಮತ್ತು ವಿಮಾನಗಳು',
      bodyEn:
        'A vimana rises directly above the inner sanctum (garbhagriha) housing the principal deity, while a gopuram crowns the outer perimeter gateway. Early temples (such as Thanjavur) emphasized towering vimanas; later Vijayanagara and Nayaka expansions prioritized towering multi-storey gopurams.',
      bodyKn:
        'ಗರ್ಭಗುಡಿಯ ಮೇಲಿರುವ ಗೋಪುರಾಕೃತಿಯ ರಚನೆಯನ್ನು ವಿಮಾನ ಎನ್ನಲಾಗುತ್ತದೆ; ಪ್ರಾಕಾರದ ಮಹಾದ್ವಾರದ ಮೇಲಿರುವ ಪ್ರವೇಶ ಗೋಪುರವೇ ಗೋಪುರ.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-12 text-[#1C1917]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-stone-200 pb-8">
          <p className="text-xs font-medium tracking-widest text-[#9A7026] uppercase">
            {bi('Architectural Field Guide', 'ವಾಸ್ತುಶಿಲ್ಪ ಅಧ್ಯಯನ ಮಾರ್ಗದರ್ಶಿ')}
          </p>
          <h1 className="mt-1 font-serif text-4xl font-semibold sm:text-5xl">
            {bi('Indian Temple Architecture Explorer', 'ಭಾರತೀಯ ದೇವಾಲಯ ವಾಸ್ತುಶಿಲ್ಪ ಪರಿಚಯ')}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone-600">
            {bi(
              'Explore the primary architectural traditions, engineering methods, and structural vocabulary documented across Indian temples. TempleVerse India does not automatically classify an individual temple without documented architectural and epigraphic evidence.',
              'ಭಾರತೀಯ ದೇವಾಲಯಗಳಲ್ಲಿ ಕಂಡುಬರುವ ಪ್ರಮುಖ ವಾಸ್ತು ಶೈಲಿಗಳು, ನಿರ್ಮಾಣ ತಂತ್ರಗಳು ಮತ್ತು ಶಬ್ದಕೋಶವನ್ನು ಇಲ್ಲಿ ಪರಿಶೀಲಿಸಿ. ದಾಖಲೆ ಮತ್ತು ಪುರಾವೆಗಳಿಲ್ಲದೆ ಯಾವುದೇ ದೇವಾಲಯವನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ವರ್ಗೀಕರಿಸಲಾಗುವುದಿಲ್ಲ.'
            )}
          </p>
        </header>

        {/* Primary Traditions */}
        <section className="mt-10 grid gap-8 md:grid-cols-2">
          {traditions.map((trad) => (
            <article key={trad.id} className="flex flex-col justify-between rounded-lg border border-stone-200 bg-white p-7">
              <div>
                <p className="text-xs font-medium tracking-wider text-[#9A7026] uppercase">
                  {trad.regionEn}
                </p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">
                  {bi(trad.titleEn, trad.titleKn)}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-stone-700">
                  {bi(trad.summaryEn, trad.summaryKn)}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-stone-100 pt-4 text-xs text-stone-600">
                  {trad.elements.map((el) => (
                    <li key={el}>· {el}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4 text-xs">
                <span className="text-stone-500">{trad.sampleExample}</span>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'explore', initialStyle: trad.filterQuery })}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-medium text-[#9A7026] hover:underline"
                >
                  <span>{bi('View Records', 'ದಾಖಲೆ ನೋಡಿ')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* Engineering, Pillars & Superstructures */}
        <section className="mt-14 border-t border-stone-200 pt-10">
          <h2 className="font-serif text-3xl font-semibold text-[#1C1917]">
            {bi('Structural Techniques & Vocabulary', 'ನಿರ್ಮಾಣ ತಂತ್ರಗಳು ಮತ್ತು ವಾಸ್ತು ಶಬ್ದಕೋಶ')}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {technicalConcepts.map((item) => (
              <div key={item.titleEn} className="rounded-lg border border-stone-200 bg-[#F3EFE6] p-6">
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  {bi(item.titleEn, item.titleKn)}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-700">
                  {bi(item.bodyEn, item.bodyKn)}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
