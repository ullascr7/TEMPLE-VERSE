-- TempleVerse India — Sample Archival Dataset (Seed Migration)
-- Note: Records are explicitly flagged with is_sample_data = TRUE / verification_status = 'sample'
-- until reviewed and verified by institutional epigraphy & conservation editors.

INSERT INTO sources (id, title, author_or_institution, publication_year, source_type, url, citation_text, reliability_tier)
VALUES
  (1, 'Epigraphia Carnatica, Vol. V: Hassan District (Belur Inscriptions)', 'B. Lewis Rice / Mysore Archaeological Department', '1902', 'epigraphy', 'https://archive.org', 'Rice, B. L. (1902). Epigraphia Carnatica, Vol. V, Belur Taluk Inscriptions Nos. 3 & 58. Mysore Government Press.', 'primary_epigraphy'),
  (2, 'South Indian Inscriptions, Vol. II: Thanjavur Brihadeeswarar Inscriptions', 'E. Hultzsch / Archaeological Survey of India', '1891', 'epigraphy', 'https://asi.nic.in', 'Hultzsch, E. (1891). South Indian Inscriptions, Vol. II, Parts I–III: Tamil Inscriptions of Rajaraja I in the Rajarajesvara Temple at Tanjavur. ASI.', 'primary_epigraphy'),
  (3, 'Great Living Chola Temples — World Heritage Nomination Dossier', 'UNESCO World Heritage Centre / ASI', '2004', 'unesco_dossier', 'https://whc.unesco.org/en/list/250', 'UNESCO World Heritage Centre (2004). Great Living Chola Temples (Ref. 250bis). Archaeological Survey of India Dossier.', 'institutional_archive'),
  (4, 'Khajuraho Group of Monuments — Archaeological Survey Memoir', 'Krishna Deva / Archaeological Survey of India', '1990', 'asi_report', 'https://whc.unesco.org/en/list/240', 'Deva, K. (1990). Temples of Khajuraho (2 vols.). Archaeological Survey of India, New Delhi.', 'institutional_archive'),
  (5, 'Ellora Caves — Cave 16 (Kailasa) Architectural & Epigraphic Survey', 'M. K. Dhavalikar / Archaeological Survey of India', '2003', 'scholarly_monograph', 'https://whc.unesco.org/en/list/243', 'Dhavalikar, M. K. (2003). Ellora: Monumental Legacy. Oxford University Press & ASI World Heritage Reference.', 'peer_reviewed'),
  (6, 'Group of Monuments at Hampi — Vijayanagara Research Project', 'George Michell & John M. Fritz', '2001', 'scholarly_monograph', 'https://whc.unesco.org/en/list/241', 'Michell, G. & Fritz, J. M. (2001). New Light on Hampi: Recent Research at Vijayanagara. Marg Publications.', 'peer_reviewed'),
  (7, 'Group of Monuments at Pattadakal — Early Chalukya Architecture', 'George Michell / UNESCO WHC', '1987', 'unesco_dossier', 'https://whc.unesco.org/en/list/239', 'UNESCO (1987). Group of Monuments at Pattadakal (Ref. 239) & Michell, G., Early Western Chalukyan Temples.', 'institutional_archive'),
  (8, 'Konark Sun Temple — Conservation and Architectural Monograph', 'Debala Mitra / Archaeological Survey of India', '1968', 'asi_report', 'https://whc.unesco.org/en/list/246', 'Mitra, D. (1968). Konarak. Archaeological Survey of India, New Delhi.', 'institutional_archive'),
  (9, 'The Hoysala Tradition: Temple Architecture of Karnataka', 'Settar, S. / Institute of Indian Art History', '1992', 'scholarly_monograph', 'https://ignca.gov.in', 'Settar, S. (1992). The Hoysala Temples (2 vols.). Kala Yatra & Karnatak University.', 'peer_reviewed')
ON CONFLICT (id) DO NOTHING;

SELECT setval('sources_id_seq', (SELECT COALESCE(MAX(id), 1) FROM sources));

INSERT INTO temples (
  id, slug, canonical_name_en, canonical_name_kn, state, district, locality,
  latitude, longitude, coordinates_verified,
  primary_deity_en, primary_deity_kn, religious_tradition,
  dynasty, architectural_style, style_evidence_note,
  construction_period, century_start, century_end,
  patron_builder_en, patron_builder_kn,
  overview_en, overview_kn,
  conservation_status, unesco_site, verification_status, is_published, is_sample_data, related_temple_slugs
) VALUES
  (
    1, 'chennakeshava-temple-belur', 'Chennakeshava Temple, Belur', 'ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ, ಬೇಲೂರು',
    'Karnataka', 'Hassan', 'Belur (Velapura)',
    13.1631, 75.8606, TRUE,
    'Vishnu (Vijayanarayana / Chennakeshava)', 'ವಿಷ್ಣು (ವಿಜಯನಾರಾಯಣ / ಚೆನ್ನಕೇಶವ)', 'Vaishnava',
    'Hoysala Dynasty', 'Vesara (Hoysala idiom)',
    'Classified under the Hoysala regional idiom of Vesara architecture based on its stellate ekakuta plan, soapstone medium, and lathe-turned pillars documented in ASI & Settar (1992).',
    '1117 CE (main consecration); additions through 13th century', 12, 13,
    'King Vishnuvardhana (Bittideva)', 'ರಾಜ ವಿಷ್ಣುವರ್ಧನ (ಬಿಟ್ಟಿದೇವ)',
    'Commissioned in 1117 CE by Hoysala ruler Vishnuvardhana at Velapura (modern Belur), the Chennakeshava Temple is a landmark of chloritic schist (soapstone) carving. Raised on a star-shaped jagati platform, its outer walls display horizontal narrative friezes, pierced stone screens, and forty-two bracket figures (madanikas), while inscribed pedestals preserve the names of master sculptors such as Dasoja and Chavana.',
    'ಕ್ರಿ.ಶ. 1117ರಲ್ಲಿ ಹೊಯ್ಸಳ ದೊರೆ ವಿಷ್ಣುವರ್ಧನನು ವೇಲಾಪುರದಲ್ಲಿ (ಇಂದಿನ ಬೇಲೂರು) ನಿರ್ಮಿಸಿದ ಚೆನ್ನಕೇಶವ ದೇವಾಲಯವು ಬಳಪದ ಕಲ್ಲಿನ (ಸೋಪ್‌ಸ್ಟೋನ್) ಕೆತ್ತನೆಗೆ ಹೆಸರಾಗಿದೆ. ನಕ್ಷತ್ರಾಕಾರದ ಜಗತಿಯ ಮೇಲೆ ನಿರ್ಮಿತವಾದ ಈ ದೇವಾಲಯದ ಭಿತ್ತಿಗಳಲ್ಲಿ ಪುರಾಣದ ಕಥಾ ಪಟ್ಟಿಕೆಗಳು, ಜಾಲಂಧ್ರಗಳು ಹಾಗೂ ಮದನಿಕಾ ಶಿಲ್ಪಗಳಿವೆ.',
    'ASI Monument of National Importance (UNESCO World Heritage Sacred Ensembles of the Hoysalas, 2023)', TRUE, 'sample', TRUE, TRUE,
    '["hoysaleswara-temple-halebidu","virupaksha-temple-hampi"]'
  ),
  (
    2, 'brihadeeswarar-temple-thanjavur', 'Brihadeeswarar Temple, Thanjavur', 'ಬೃಹದೀಶ್ವರ ದೇವಾಲಯ, ತಂಜಾವೂರು',
    'Tamil Nadu', 'Thanjavur', 'Thanjavur',
    10.7828, 79.1318, TRUE,
    'Shiva (Rajarajeshvara / Peruvudaiyar)', 'ಶಿವ (ರಾಜರಾಜೇಶ್ವರ / ಪೆರುವುಡೈಯಾರ್)', 'Shaiva',
    'Chola Dynasty', 'Dravida',
    'Exemplifies imperial Chola Dravida temple architecture with its 13-tiered hollow-core pyramidal vimana (Sri Vimana) and walled prakara enclosure.',
    'c. 1003–1010 CE', 11, 11,
    'Rajaraja Chola I', 'ರಾಜರಾಜ ಚೋಳ I',
    'Completed around 1010 CE under Rajaraja Chola I, the Rajarajeshvara (Brihadeeswarar) Temple at Thanjavur is constructed predominantly of granite in a region lacking local stone quarries. Its 66-meter stepped Dravida vimana, crowned by an octagonal shikhara, is surrounded by a vast rectangular prakara court and bears detailed Tamil and Sanskrit inscriptions documenting temple administration, land grants, bronze icons, musicians, and dancers.',
    'ಕ್ರಿ.ಶ. 1010ರ ಸುಮಾರಿಗೆ ರಾಜರಾಜ ಚೋಳ I ನಿರ್ಮಿಸಿದ ತಂಜಾವೂರಿನ ರಾಜರಾಜೇಶ್ವರ (ಬೃಹದೀಶ್ವರ) ದೇವಾಲಯವು ಗ್ರಾನೈಟ್ ಶಿಲೆಯ ದ್ರಾವಿಡ ಶೈಲಿಯ ಮಹೋನ್ನತ ಸ್ಮಾರಕವಾಗಿದೆ. 13 ಅಂತಸ್ತುಗಳ ಶ್ರೀ ವಿಮಾನ ಮತ್ತು ತಮಿಳು ಶಾಸನಗಳು ಚೋಳರ ಆಡಳಿತ ಹಾಗೂ ಕಲೆಯ ದಾಖಲೆಗಳನ್ನು ಒದಗಿಸುತ್ತವೆ.',
    'UNESCO World Heritage Site (Great Living Chola Temples) & ASI Protected Monument', TRUE, 'sample', TRUE, TRUE,
    '["virupaksha-temple-pattadakal","kailasa-temple-ellora"]'
  ),
  (
    3, 'kandariya-mahadeva-temple-khajuraho', 'Kandariya Mahadeva Temple, Khajuraho', 'ಕಂದರಿಯಾ ಮಹಾದೇವ ದೇವಾಲಯ, ಖಜುರಾಹೋ',
    'Madhya Pradesh', 'Chhatarpur', 'Khajuraho (Western Group)',
    24.8530, 79.9195, TRUE,
    'Shiva', 'ಶಿವ', 'Shaiva',
    'Chandela Dynasty', 'Nagara',
    'Documented as a mature Central Indian Nagara (Chandela) sandhara temple with an elevated adhishthana, Latin-cross axial halls, and an urushringa-clustered Latina shikhara.',
    'c. 1025–1050 CE', 11, 11,
    'Attributed to Vidyadhara (Chandela ruler)', 'ಚಂದೇಲ ದೊರೆ ವಿದ್ಯಾಧರ (ಅಂದಾಜು)',
    'The largest and tallest surviving monument of the Western Group at Khajuraho, Kandariya Mahadeva rises on a high masonry terrace in warm Vindhyan sandstone. Its single unified axis aligns the entrance ardhamandapa, mandapa, mahamandapa, and sanctum beneath a rhythmic succession of pyramidal roofs culminating in a 31-meter shikhara flanked by 84 miniature urushringa spires.',
    'ಖಜುರಾಹೋದ ಪಶ್ಚಿಮ ಸಮೂಹದ ಅತಿ ದೊಡ್ಡ ದೇವಾಲಯವಾದ ಕಂದರಿಯಾ ಮಹಾದೇವ ದೇವಾಲಯವು ನಾಗರ ಶೈಲಿಯ ಶಿಖರ ರಚನೆಗೆ ಪ್ರಸಿದ್ಧವಾಗಿದೆ. ಮರಳುಗಲ್ಲಿನಲ್ಲಿ ನಿರ್ಮಿತವಾದ ಈ ದೇವಾಲಯದ ಮುಖ್ಯ ಶಿಖರವನ್ನು 84 ಉಪಶಿಖರಗಳು (ಉರುಶೃಂಗಗಳು) ಆವರಿಸಿವೆ.',
    'UNESCO World Heritage Site (Khajuraho Group of Monuments) & ASI Protected Monument', TRUE, 'sample', TRUE, TRUE,
    '["sun-temple-konark"]'
  ),
  (
    4, 'kailasa-temple-ellora', 'Kailasa Temple (Cave 16), Ellora', 'ಕೈಲಾಸ ದೇವಾಲಯ (ಗುಹೆ 16), ಎಲ್ಲೋರಾ',
    'Maharashtra', 'Chhatrapati Sambhajinagar', 'Ellora (Verul)',
    20.0238, 75.1790, TRUE,
    'Shiva', 'ಶಿವ', 'Shaiva',
    'Rashtrakuta Dynasty', 'Rock-cut (Monolithic Dravida)',
    'Excavated top-down from Deccan trap basalt; architectural morphology draws directly on Southern Dravida forms comparable to Pattadakal and Kanchipuram.',
    'c. 757–783 CE (later additions documented)', 8, 9,
    'Krishna I (Rashtrakuta Dynasty)', 'ರಾಷ್ಟ್ರಕೂಟ ದೊರೆ ಕೃಷ್ಣ I',
    'Carved monolithically from top to bottom out of a single volcanic basalt escarpment at Ellora, Cave 16—the Kailasanatha Temple—represents one of the largest rock-cut excavations in South Asia. Deep trenches isolate a free-standing courtyard complex comprising an entrance gopura, Nandi pavilion, multi-pillared sabhamandapa, and sanctum tower raised on a massive plinth supported by carved elephants.',
    'ಎಲ್ಲೋರಾದ ಗುಹೆ 16ರ ಕೈಲಾಸ ದೇವಾಲಯವು ಒಂದೇ ಬಸಾಲ್ಟ್ ಬಂಡೆಯನ್ನು ಮೇಲಿನಿಂದ ಕೆಳಕ್ಕೆ ಕೊರೆದು ನಿರ್ಮಿಸಿದ ಏಕಶಿಲಾ ರಚನೆಯಾಗಿದೆ. ರಾಷ್ಟ್ರಕೂಟ ದೊರೆ ಒಂದನೇ ಕೃಷ್ಣನ ಕಾಲದಲ್ಲಿ ನಿರ್ಮಾಣವಾದ ಈ ದೇವಾಲಯವು ದ್ರಾವಿಡ ವಾಸ್ತುಶೈಲಿಯ ರೂಪವನ್ನು ಹೊಂದಿದೆ.',
    'UNESCO World Heritage Site (Ellora Caves) & ASI Protected Monument', TRUE, 'sample', TRUE, TRUE,
    '["virupaksha-temple-pattadakal","brihadeeswarar-temple-thanjavur"]'
  ),
  (
    5, 'virupaksha-temple-hampi', 'Virupaksha Temple, Hampi', 'ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯ, ಹಂಪಿ',
    'Karnataka', 'Vijayanagara', 'Hampi (Pampa-kshetra)',
    15.3350, 76.4600, TRUE,
    'Shiva (Virupaksha / Pampapati)', 'ಶಿವ (ವಿರೂಪಾಕ್ಷ / ಪಂಪಾಪತಿ)', 'Shaiva',
    'Chalukya / Vijayanagara Empire', 'Dravida (Karnata-Dravida)',
    'Multi-phase complex showing early Chalukyan/Hoysala core shrines expanded with Vijayanagara-period pillared rayagopuras, kalyanamandapa, and axial bazaar colonnade.',
    '7th–16th century CE (major expansion 1509–1510 CE)', 7, 16,
    'Lakkhana Dandesha & Krishnadevaraya (major Vijayanagara expansions)', 'ಲಕ್ಕಣ್ಣ ದಂಡೇಶ ಹಾಗೂ ಕೃಷ್ಣದೇವರಾಯ (ವಿಸ್ತರಣೆ)',
    'Standing at the western end of the Hampi sacred bazaar street along the Tungabhadra river, the Virupaksha Temple preserves continuous worship from early medieval shrines through the height of the Vijayanagara Empire. An inscription dated 1509–1510 CE records Emperor Krishnadevaraya’s construction of the ornate rangamandapa and repair of the eastern gopuram to mark his coronation.',
    'ತುಂಗಭದ್ರಾ ನದಿಯ ತೀರದಲ್ಲಿರುವ ಹಂಪಿಯ ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯವು ಪಂಪಾಕ್ಷೇತ್ರದ ಪ್ರಾಚೀನ ಶೈವ ಕೇಂದ್ರವಾಗಿದೆ. ಕ್ರಿ.ಶ. 1509–1510ರ ಶಾಸನದಂತೆ ವಿಜಯನಗರ ಚಕ್ರವರ್ತಿ ಕೃಷ್ಣದೇವರಾಯನು ರಂಗಮಂಟಪ ಹಾಗೂ ಪೂರ್ವ ಗೋಪುರದ ನಿರ್ಮಾಣ ಮತ್ತು ಜೀರ್ಣೋದ್ಧಾರ ಮಾಡಿಸಿದನು.',
    'UNESCO World Heritage Site (Group of Monuments at Hampi) & Active Living Temple', TRUE, 'sample', TRUE, TRUE,
    '["virupaksha-temple-pattadakal","chennakeshava-temple-belur"]'
  ),
  (
    6, 'virupaksha-temple-pattadakal', 'Virupaksha Temple, Pattadakal', 'ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯ, ಪಟ್ಟದಕಲ್ಲು',
    'Karnataka', 'Bagalkot', 'Pattadakal (Kisuvolal)',
    15.9483, 75.8167, TRUE,
    'Shiva (Lokeshvara)', 'ಶಿವ (ಲೋಕೇಶ್ವರ)', 'Shaiva',
    'Early Western Chalukya Dynasty', 'Dravida (Early Chalukyan)',
    'Identified via foundation inscriptions as the Lokeshvara temple built in the southern Dravida style on the banks of the Malaprabha River.',
    'c. 740 CE', 8, 8,
    'Queen Lokamahadevi (for King Vikramaditya II)', 'ರಾಣಿ ಲೋಕಮಹಾದೇವಿ (ವಿಕ್ರಮಾದಿತ್ಯ IIರ ವಿಜಯದ ಸ್ಮರಣಾರ್ಥ)',
    'Originally consecrated as Lokeshvara around 740 CE by Queen Lokamahadevi to commemorate King Vikramaditya II’s victories over the Pallavas of Kanchipuram, the Virupaksha Temple at Pattadakal is a pivotal monument of Early Chalukyan architecture. Inscriptions on its eastern gateway name the chief architects Gunda Anivaritachari and Sarvasiddhi Achari.',
    'ಕಾಂಚಿಯ ಪಲ್ಲವರ ಮೇಲಿನ ವಿಕ್ರಮಾದಿತ್ಯ IIರ ವಿಜಯದ ಸ್ಮರಣಾರ್ಥ ರಾಣಿ ಲೋಕಮಹಾದೇವಿಯು ಕ್ರಿ.ಶ. 740ರಲ್ಲಿ ನಿರ್ಮಿಸಿದ ಲೋಕೇಶ್ವರ (ವಿರೂಪಾಕ್ಷ) ದೇವಾಲಯವು ಬಾದಾಮಿ ಚಾಲುಕ್ಯರ ದ್ರಾವಿಡ ಶೈಲಿಯ ಪ್ರಮುಖ ಸ್ಮಾರಕವಾಗಿದೆ.',
    'UNESCO World Heritage Site (Group of Monuments at Pattadakal) & ASI Protected Monument', TRUE, 'sample', TRUE, TRUE,
    '["virupaksha-temple-hampi","kailasa-temple-ellora"]'
  ),
  (
    7, 'sun-temple-konark', 'Sun Temple, Konark', 'ಸೂರ್ಯ ದೇವಾಲಯ, ಕೊನಾರ್ಕ್',
    'Odisha', 'Puri', 'Konark',
    19.8876, 86.0945, TRUE,
    'Surya (Arka)', 'ಸೂರ್ಯ (ಅರ್ಕ)', 'Saura',
    'Eastern Ganga Dynasty', 'Nagara (Kalinga idiom)',
    'Classified under Kalinga Nagara architecture (rekha deul, pidha jagamohana, and detached nata-mandira) built of khondalite stone.',
    'c. 1250 CE', 13, 13,
    'King Narasimhadeva I', 'ಪೂರ್ವ ಗಂಗ ದೊರೆ ನರಸಿಂಹದೇವ I',
    'Conceived as a monumental stone chariot of the Sun God Surya drawn by seven horses on twenty-four intricately carved wheels, the Konark Sun Temple was erected around 1250 CE by Eastern Ganga king Narasimhadeva I. Although the main rekha-deul sanctuary tower collapsed in subsequent centuries, the pyramidal jagamohana audience hall, natamandira, and solar reliefs remain preserved under ASI conservation.',
    'ಪೂರ್ವ ಗಂಗ ದೊರೆ ನರಸಿಂಹದೇವ I ಕ್ರಿ.ಶ. 1250ರ ಸುಮಾರಿಗೆ ನಿರ್ಮಿಸಿದ ಕೊನಾರ್ಕ್ ಸೂರ್ಯ ದೇವಾಲಯವು 24 ಚಕ್ರಗಳು ಮತ್ತು 7 ಕುದುರೆಗಳ ರಥದ ರೂಪದ ಕಳಿಂಗ ನಾಗರ ಶೈಲಿಯ ಸ್ಮಾರಕವಾಗಿದೆ.',
    'UNESCO World Heritage Site & ASI Protected Monument', TRUE, 'sample', TRUE, TRUE,
    '["kandariya-mahadeva-temple-khajuraho"]'
  ),
  (
    8, 'hoysaleswara-temple-halebidu', 'Hoysaleswara Temple, Halebidu', 'ಹೊಯ್ಸಳೇಶ್ವರ ದೇವಾಲಯ, ಹಳೇಬೀಡು',
    'Karnataka', 'Hassan', 'Halebidu (Dorasamudra)',
    13.2130, 75.9942, TRUE,
    'Shiva (Hoysaleswara & Shantaleswara)', 'ಶಿವ (ಹೊಯ್ಸಳೇಶ್ವರ ಮತ್ತು ಶಾಂತಲೇಶ್ವರ)', 'Shaiva',
    'Hoysala Dynasty', 'Vesara (Hoysala idiom)',
    'Dvikuta (twin-shrined) stellate soapstone temple resting on a continuous carved jagati terrace.',
    'c. 1121–1160 CE', 12, 12,
    'Ketamalla & Hoysala court under Vishnuvardhana / Narasimha I', 'ಕೇತಮಲ್ಲ ಮತ್ತು ಹೊಯ್ಸಳ ಆಸ್ಥಾನ',
    'Located in the ancient Hoysala capital of Dorasamudra (Halebidu), the Hoysaleswara Temple features twin interconnected sanctums dedicated to Shiva as Hoysaleswara and Shantaleswara. Its exterior walls carry uninterrupted narrative registers of elephants, lions, cavalry, makaras, and Ramayana-Mahabharata-Bhagavata reliefs carved in fine-grained dark soapstone.',
    'ಹೊಯ್ಸಳರ ರಾಜಧಾನಿ ದ್ವಾರಸಮುದ್ರದಲ್ಲಿದ್ದ (ಹಳೇಬೀಡು) ಹೊಯ್ಸಳೇಶ್ವರ ದೇವಾಲಯವು ದ್ವಿಕೂಟ ಶೈಲಿಯ ಶಿವಾಲಯವಾಗಿದೆ. ಇದರ ಬಳಪದ ಕಲ್ಲಿನ ಭಿತ್ತಿಗಳಲ್ಲಿ ಆನೆ, ಸಿಂಹ, ಅಶ್ವದಳ ಹಾಗೂ ಮಹಾಕಾವ್ಯಗಳ ನಿರಂತರ ಶಿಲ್ಪ ಪಟ್ಟಿಕೆಗಳಿವೆ.',
    'ASI Monument of National Importance (UNESCO World Heritage Sacred Ensembles of the Hoysalas, 2023)', TRUE, 'sample', TRUE, TRUE,
    '["chennakeshava-temple-belur","virupaksha-temple-hampi"]'
  )
ON CONFLICT (id) DO NOTHING;

SELECT setval('temples_id_seq', (SELECT COALESCE(MAX(id), 1) FROM temples));

-- Temple Names (Alternate spellings, Kannada names, historical titles, transliterations)
INSERT INTO temple_names (temple_id, name_text, language_code, script_type, name_type, is_primary) VALUES
  (1, 'Chennakeshava Temple, Belur', 'en', 'Latin', 'official', TRUE),
  (1, 'ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ, ಬೇಲೂರು', 'kn', 'Kannada', 'kannada', TRUE),
  (1, 'Vijayanarayana Temple', 'en', 'Latin', 'historical', FALSE),
  (1, 'Belur Keshava Temple', 'en', 'Latin', 'alternate', FALSE),
  (1, 'ವಿಜಯನಾರಾಯಣ ದೇವಾಲಯ', 'kn', 'Kannada', 'historical', FALSE),
  (2, 'Brihadeeswarar Temple, Thanjavur', 'en', 'Latin', 'official', TRUE),
  (2, 'ಬೃಹದೀಶ್ವರ ದೇವಾಲಯ, ತಂಜಾವೂರು', 'kn', 'Kannada', 'kannada', TRUE),
  (2, 'Rajarajeshvara Temple', 'en', 'Latin', 'historical', FALSE),
  (2, 'Peruvudaiyar Koyil', 'en', 'Latin', 'alternate', FALSE),
  (2, 'Brihadisvara Temple', 'en', 'Latin', 'transliteration', FALSE),
  (3, 'Kandariya Mahadeva Temple, Khajuraho', 'en', 'Latin', 'official', TRUE),
  (3, 'ಕಂದರಿಯಾ ಮಹಾದೇವ ದೇವಾಲಯ, ಖಜುರಾಹೋ', 'kn', 'Kannada', 'kannada', TRUE),
  (3, 'Kandariya Mahadeo', 'en', 'Latin', 'alternate', FALSE),
  (4, 'Kailasa Temple (Cave 16), Ellora', 'en', 'Latin', 'official', TRUE),
  (4, 'ಕೈಲಾಸ ದೇವಾಲಯ, ಎಲ್ಲೋರಾ', 'kn', 'Kannada', 'kannada', TRUE),
  (4, 'Kailasanatha Temple, Verul', 'en', 'Latin', 'alternate', FALSE),
  (5, 'Virupaksha Temple, Hampi', 'en', 'Latin', 'official', TRUE),
  (5, 'ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯ, ಹಂಪಿ', 'kn', 'Kannada', 'kannada', TRUE),
  (5, 'Pampapati Temple', 'en', 'Latin', 'alternate', FALSE),
  (5, 'ಪಂಪಾಪತಿ ದೇವಾಲಯ', 'kn', 'Kannada', 'alternate', FALSE),
  (6, 'Virupaksha Temple, Pattadakal', 'en', 'Latin', 'official', TRUE),
  (6, 'ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯ, ಪಟ್ಟದಕಲ್ಲು', 'kn', 'Kannada', 'kannada', TRUE),
  (6, 'Lokeshvara Temple', 'en', 'Latin', 'historical', FALSE),
  (6, 'ಲೋಕೇಶ್ವರ ದೇವಾಲಯ', 'kn', 'Kannada', 'historical', FALSE),
  (7, 'Sun Temple, Konark', 'en', 'Latin', 'official', TRUE),
  (7, 'ಸೂರ್ಯ ದೇವಾಲಯ, ಕೊನಾರ್ಕ್', 'kn', 'Kannada', 'kannada', TRUE),
  (7, 'Konarak Surya Deul', 'en', 'Latin', 'alternate', FALSE),
  (8, 'Hoysaleswara Temple, Halebidu', 'en', 'Latin', 'official', TRUE),
  (8, 'ಹೊಯ್ಸಳೇಶ್ವರ ದೇವಾಲಯ, ಹಳೇಬೀಡು', 'kn', 'Kannada', 'kannada', TRUE),
  (8, 'Dorasamudra Shiva Temple', 'en', 'Latin', 'alternate', FALSE)
ON CONFLICT DO NOTHING;

-- Historical Claims
INSERT INTO historical_claims (id, temple_id, claim_category, epistemic_status, claim_text_en, claim_text_kn, verification_status) VALUES
  (1, 1, 'chronology', 'archaeological_evidence',
   'The main Vijayanarayana (Chennakeshava) shrine at Belur was consecrated in 1117 CE by Hoysala king Vishnuvardhana according to foundation inscriptions in the temple courtyard.',
   'ಬೇಲೂರಿನ ಪ್ರಾಂಗಣದಲ್ಲಿರುವ ಶಾಸನಗಳ ಪ್ರಕಾರ ಕ್ರಿ.ಶ. 1117ರಲ್ಲಿ ಹೊಯ್ಸಳ ದೊರೆ ವಿಷ್ಣುವರ್ಧನನು ವಿಜಯನಾರಾಯಣ (ಚೆನ್ನಕೇಶವ) ದೇವಾಲಯವನ್ನು ಪ್ರತಿಷ್ಠಾಪಿಸಿದನು.',
   'sample'),
  (2, 1, 'architecture', 'archaeological_evidence',
   'Signed sculptor pedestals inside the navaranga and on the bracket figures preserve names of artisans including Dasoja of Balligave, Chavana, and Malliyanna.',
   'ನವರಂಗ ಹಾಗೂ ಮದನಿಕಾ ಶಿಲ್ಪಗಳ ಪೀಠಗಳಲ್ಲಿ ಬಲ್ಲಿಗಾವೆಯ ದಾಸೋಜ, ಚವಣ ಮತ್ತು ಮಲ್ಲಿಯಣ್ಣ ಮುಂತಾದ ಶಿಲ್ಪಿಗಳ ಹೆಸರುಗಳು ಕೆತ್ತಲ್ಪಟ್ಟಿವೆ.',
   'sample'),
  (3, 1, 'architecture', 'disputed',
   'Scholars debate whether the original Chennakeshava sanctum originally possessed a soapstone Vesara tower (shikhara) that was dismantled in the 19th century due to structural instability.',
   'ಮೂಲ ಚೆನ್ನಕೇಶವ ಗರ್ಭಗುಡಿಯ ಮೇಲಿದ್ದ ಸೋಪ್‌ಸ್ಟೋನ್ ಶಿಖರವನ್ನು 19ನೇ ಶತಮಾನದಲ್ಲಿ ಶಿಥಿಲಗೊಂಡ ಕಾರಣ ತೆರವುಗೊಳಿಸಲಾಗಿತ್ತೇ ಎಂಬ ಬಗ್ಗೆ ಇತಿಹಾಸಕಾರರಲ್ಲಿ ಚರ್ಚೆಯಿದೆ.',
   'sample'),
  (4, 2, 'patronage', 'archaeological_evidence',
   'Wall inscriptions on the plinth of Brihadeeswarar confirm Rajaraja Chola I dedicated the temple in his 25th regnal year (c. 1010 CE) and donated gold kalasha finials.',
   'ದೇವಾಲಯದ ಅಧಿಷ್ಠಾನದ ಮೇಲಿನ ಶಾಸನಗಳು ರಾಜರಾಜ ಚೋಳ I ತನ್ನ ಆಳ್ವಿಕೆಯ 25ನೇ ವರ್ಷದಲ್ಲಿ (ಕ್ರಿ.ಶ. 1010) ದೇವಾಲಯವನ್ನು ಸಮರ್ಪಿಸಿ ಚಿನ್ನದ ಕಲಶವನ್ನು ನೀಡಿದ್ದನ್ನು ದೃಢಪಡಿಸುತ್ತವೆ.',
   'sample'),
  (5, 3, 'chronology', 'historical_record',
   'Stylistic stratigraphy and a fragmentary Chandela inscription associate Kandariya Mahadeva with the reign of Vidyadhara in the second quarter of the 11th century CE.',
   'ವಾಸ್ತುಶಿಲ್ಪದ ಬೆಳವಣಿಗೆ ಮತ್ತು ಲಭ್ಯವಿರುವ ಚಂದೇಲ ಶಾಸನದ ಆಧಾರದ ಮೇಲೆ ಕಂದರಿಯಾ ಮಹಾದೇವ ದೇವಾಲಯವನ್ನು 11ನೇ ಶತಮಾನದ ವಿದ್ಯಾಧರನ ಆಳ್ವಿಕೆಗೆ ಸೇರಿಸಲಾಗುತ್ತದೆ.',
   'sample'),
  (6, 4, 'patronage', 'archaeological_evidence',
   'The Baroda copper-plate grant (812–813 CE) credits Rashtrakuta ruler Krishna I with excavating the hill-carved Shiva sanctuary at Elapura (Ellora).',
   'ಕ್ರಿ.ಶ. 812–813ರ ಬರೋಡಾ ತಾಮ್ರಶಾಸನವು ಎಲಾಪುರದಲ್ಲಿ (ಎಲ್ಲೋರಾ) ಪರ್ವತವನ್ನು ಕೊರೆದು ಶಿವಾಲಯ ನಿರ್ಮಿಸಿದ ಶ್ರೇಯಸ್ಸನ್ನು ರಾಷ್ಟ್ರಕೂಟ ದೊರೆ ಒಂದನೇ ಕೃಷ್ಣನಿಗೆ ನೀಡುತ್ತದೆ.',
   'sample'),
  (7, 5, 'addition', 'archaeological_evidence',
   'An inscription of 1509–1510 CE records that Krishnadevaraya built the pillared rangamandapa and repaired the great eastern gopuram on his coronation.',
   'ಕ್ರಿ.ಶ. 1509–1510ರ ಶಾಸನವು ಕೃಷ್ಣದೇವರಾಯನು ತನ್ನ ಪಟ್ಟಾಭಿಷೇಕದ ಸಂದರ್ಭದಲ್ಲಿ ರಂಗಮಂಟಪವನ್ನು ನಿರ್ಮಿಸಿ ಪೂರ್ವ ಗೋಪುರವನ್ನು ಜೀರ್ಣೋದ್ಧಾರ ಮಾಡಿಸಿದುದನ್ನು ದಾಖಲಿಸುತ್ತದೆ.',
   'sample'),
  (8, 6, 'patronage', 'archaeological_evidence',
   'Early Kannada inscriptions on the eastern gateway explicitly record Queen Lokamahadevi commissioning the Lokeshvara temple after Vikramaditya II’s Kanchipuram campaign.',
   'ಪೂರ್ವ ಮಹಾದ್ವಾರದ ಮೇಲಿನ ಹಳಗನ್ನಡ ಶಾಸನಗಳು ವಿಕ್ರಮಾದಿತ್ಯ IIರ ಕಾಂಚೀಪುರ ವಿಜಯದ ನಂತರ ರಾಣಿ ಲೋಕಮಹಾದೇವಿಯು ಲೋಕೇಶ್ವರ ದೇವಾಲಯವನ್ನು ನಿರ್ಮಿಸಿದುದನ್ನು ಸ್ಪಷ್ಟಪಡಿಸುತ್ತವೆ.',
   'sample'),
  (9, 7, 'patronage', 'historical_record',
   'Eastern Ganga copper-plate grants and temple chronicles attribute the Konark Sun Temple to Narasimhadeva I in the mid-13th century CE.',
   'ಪೂರ್ವ ಗಂಗ ತಾಮ್ರಶಾಸನಗಳು ಕೊನಾರ್ಕ್ ಸೂರ್ಯ ದೇವಾಲಯದ ನಿರ್ಮಾಣವನ್ನು 13ನೇ ಶತಮಾನದ ನರಸಿಂಹದೇವ Iನಿಗೆ ಅನ್ವಯಿಸುತ್ತವೆ.',
   'sample'),
  (10, 8, 'chronology', 'archaeological_evidence',
   'An inscription dated 1121 CE names Ketamalla, an officer under Vishnuvardhana, in connection with the construction of the Hoysaleswara complex at Dorasamudra.',
   'ಕ್ರಿ.ಶ. 1121ರ ಶಾಸನವು ದ್ವಾರಸಮುದ್ರದ ಹೊಯ್ಸಳೇಶ್ವರ ದೇವಾಲಯದ ನಿರ್ಮಾಣದಲ್ಲಿ ವಿಷ್ಣುವರ್ಧನನ ಅಧಿಕಾರಿ ಕೇತಮಲ್ಲನ ಪಾತ್ರವನ್ನು ಉಲ್ಲೇಖಿಸುತ್ತದೆ.',
   'sample')
ON CONFLICT (id) DO NOTHING;

SELECT setval('historical_claims_id_seq', (SELECT COALESCE(MAX(id), 1) FROM historical_claims));

INSERT INTO claim_sources (claim_id, source_id, excerpt, page_or_reference) VALUES
  (1, 1, 'Foundation grant dated Saka 1039 (1117 CE) recording Vishnuvardhana’s consecration of Vijayanarayana at Velapura.', 'EC Vol. V, Belur 58'),
  (2, 9, 'Epigraphic labels beneath bracket sculptures identifying Dasoja, Chavana, and fellow Hoysala guildsmen.', 'Settar 1992, Vol. I, Ch. 4'),
  (3, 9, 'Photographic and structural discussion of the lost superstructure above the Belur sanctum.', 'Settar 1992, Vol. I'),
  (4, 2, 'Royal edicts on the northern and western plinth tiers detailing Rajaraja I’s endowment in regnal year 25–29.', 'SII Vol. II, Inscription No. 1'),
  (4, 3, 'Architectural and administrative dossier on Rajarajesvara.', 'UNESCO Ref. 250bis'),
  (5, 4, 'Comparative typology placing Kandariya Mahadeva at the culmination of Chandela construction c. 1025–1050 CE.', 'Deva 1990, Vol. I'),
  (6, 5, 'Baroda Plate reference to Krishnaraja’s rock-cut temple at Elapura that astounded viewers.', 'Dhavalikar 2003, Ch. 2'),
  (7, 6, 'Coronation-year epigraph of Krishnadevaraya inside the Virupaksha courtyard.', 'Michell & Fritz 2001'),
  (8, 7, 'Eastern gateway inscriptions naming Lokamahadevi and sutradhari Gunda Anivaritachari.', 'UNESCO Ref. 239'),
  (9, 8, 'Copper-plate charters of Narasimha II mentioning his grandfather Narasimhadeva I building the Konark temple.', 'Mitra 1968, Intro.'),
  (10, 1, 'Belur/Halebidu corpus recording Ketamalla’s 1121 CE Shaiva foundation at Dorasamudra.', 'EC Vol. V')
ON CONFLICT DO NOTHING;

-- Inscriptions Library
INSERT INTO inscriptions (
  temple_id, inscription_number, title_en, title_kn, language, script,
  date_estimate, dynasty_context, source_institution,
  summary_en, summary_kn, translation_excerpt_en, translation_excerpt_kn, source_id, verification_status
) VALUES
  (
    1, 'EC V, Belur 58 (1117 CE)', 'Consecration Record of Vijayanarayana at Velapura',
    'ವೇಲಾಪುರದ ವಿಜಯನಾರಾಯಣ ಪ್ರತಿಷ್ಠಾಪನಾ ಶಾಸನ',
    'Sanskrit & Old Kannada', 'Hoysala Kannada', '1117 CE (Saka 1039)', 'Hoysala Dynasty',
    'Epigraphia Carnatica / Mysore Archaeological Survey (Sample Record)',
    'Records King Vishnuvardhana’s victory celebrations and the consecration of the Vijayanarayana (Chennakeshava) temple along with land endowments for daily worship.',
    'ವಿಷ್ಣುವರ್ಧನನ ವಿಜಯೋತ್ಸವ ಹಾಗೂ ವೇಲಾಪುರದಲ್ಲಿ ವಿಜಯನಾರಾಯಣ ದೇವಾಲಯದ ಪ್ರತಿಷ್ಠಾಪನೆ ಮತ್ತು ನಿತ್ಯ ಪೂಜೆಗಾಗಿ ನೀಡಿದ ದತ್ತಿಗಳನ್ನು ದಾಖಲಿಸುತ್ತದೆ.',
    'Hail! In the Saka year 1039, the illustrious Hoysala king Vishnuvardhana set up the god Vijayanarayana in Velapura and granted villages for perpetual worship.',
    'ಸ್ವಸ್ತಿ ಶ್ರೀ ಶಕವರ್ಷ 1039ರಲ್ಲಿ ಶ್ರೀಮನ್ಮಹಾಮಂಡಲೇಶ್ವರ ವಿಷ್ಣುವರ್ಧನ ಹೊಯ್ಸಳದೇವನು ವೇಲಾಪುರದಲ್ಲಿ ವಿಜಯನಾರಾಯಣ ದೇವರನ್ನು ಪ್ರತಿಷ್ಠಾಪಿಸಿ ಪೂಜಾದಿಗಳಿಗೆ ಗ್ರಾಮದಾನ ಮಾಡಿದನು.',
    1, 'sample'
  ),
  (
    2, 'SII II, No. 1 (c. 1010 CE)', 'Rajaraja I Plinth Charter on Temple Administration',
    'ರಾಜರಾಜ ಚೋಳನ ದೇವಾಲಯ ಆಡಳಿತ ಶಾಸನ',
    'Tamil & Sanskrit', 'Chola Tamil & Grantha', 'c. 1010–1014 CE', 'Chola Dynasty',
    'Archaeological Survey of India — Epigraphy Branch (Sample Record)',
    'Inscribed on the northern adhishthana wall, this extensive charter commands that all gifts by the king, queens, and officers be permanently engraved in stone, listing temple revenue, musicians, and bronze icons.',
    'ದೇವಾಲಯದ ಉತ್ತರ ಅಧಿಷ್ಠಾನದ ಮೇಲಿರುವ ಈ ದೀರ್ಘ ಶಾಸನವು ರಾಜ, ರಾಣಿಯರು ಮತ್ತು ಅಧಿಕಾರಿಗಳು ನೀಡಿದ ದಾನಗಳು, ಸಂಗೀತಗಾರರು ಹಾಗೂ ಕಂಚಿನ ವಿಗ್ರಹಗಳ ವಿವರಗಳನ್ನು ದಾಖಲಿಸುತ್ತದೆ.',
    'Let the gifts made by Us, by Our elder sister, by Our queens, and by others be engraved on the stone walls of the sacred Sri Vimana.',
    'ನಾವು, ನಮ್ಮ ಅಕ್ಕ, ನಮ್ಮ ರಾಣಿಯರು ಹಾಗೂ ಇತರರು ನೀಡಿದ ದಾನಗಳು ಶ್ರೀ ವಿಮಾನದ ಕಲ್ಲಿನ ಗೋಡೆಗಳ ಮೇಲೆ ಶಾಶ್ವತವಾಗಿ ಕೆತ್ತಲ್ಪಡಲಿ.',
    2, 'sample'
  ),
  (
    5, 'SII IV, No. 259 (1509–1510 CE)', 'Krishnadevaraya Coronation Endowment at Hampi',
    'ಹಂಪಿಯಲ್ಲಿ ಕೃಷ್ಣದೇವರಾಯನ ಪಟ್ಟಾಭಿಷೇಕ ದತ್ತಿ ಶಾಸನ',
    'Kannada & Sanskrit', 'Vijayanagara Kannada', '1509–1510 CE', 'Vijayanagara Empire (Tuluva)',
    'Archaeological Survey of India (Sample Record)',
    'Documents Emperor Krishnadevaraya’s construction of the pillared rangamandapa, restoration of the outer gopuram, and gift of a golden crown and ceremonial vessels to Lord Virupaksha.',
    'ಚಕ್ರವರ್ತಿ ಕೃಷ್ಣದೇವರಾಯನು ವಿರೂಪಾಕ್ಷ ದೇವರಿಗೆ ರಂಗಮಂಟಪವನ್ನು ನಿರ್ಮಿಸಿ, ಪೂರ್ವ ಗೋಪುರವನ್ನು ಜೀರ್ಣೋದ್ಧಾರ ಮಾಡಿಸಿ ಚಿನ್ನದ ಕಿರೀಟವನ್ನು ಸಮರ್ಪಿಸಿದ ವಿವರವಿದೆ.',
    'On the auspicious occasion of his coronation festival, King Krishnadevaraya built the front pillared hall (rangamandapa) for Sri Virupakshadeva.',
    'ತನ್ನ ಪಟ್ಟಾಭಿಷೇಕ ಮಹೋತ್ಸವದ ಶುಭ ಸಂದರ್ಭದಲ್ಲಿ ಕೃಷ್ಣದೇವರಾಯನು ಶ್ರೀ ವಿರೂಪಾಕ್ಷದೇವರಿಗೆ ಮುಂಭಾಗದ ರಂಗಮಂಟಪವನ್ನು ನಿರ್ಮಿಸಿಕೊಟ್ಟನು.',
    6, 'sample'
  ),
  (
    6, 'IA X, Pattadakal East Gate (c. 740 CE)', 'Architect Signature of Gunda Anivaritachari',
    'ಶಿಲ್ಪಿ ಗುಂಡ ಅನಿವಾರಿತಾಚಾರ್ಯರ ಪಟ್ಟದಕಲ್ಲು ಶಾಸನ',
    'Old Kannada', 'Early Chalukyan Kannada', 'c. 740 CE', 'Early Western Chalukya',
    'Indian Antiquary / ASI Epigraphy (Sample Record)',
    'Inscribed on the eastern entrance pillar, honoring master architect Gunda Anivaritachari, who built the Lokeshvara temple for Queen Lokamahadevi and received the title Tribhuvanacharya.',
    'ರಾಣಿ ಲೋಕಮಹಾದೇವಿಗಾಗಿ ಲೋಕೇಶ್ವರ ದೇವಾಲಯವನ್ನು ನಿರ್ಮಿಸಿದ ಮಹಾಶಿಲ್ಪಿ ಗುಂಡ ಅನಿವಾರಿತಾಚಾರ್ಯರಿಗೆ ತ್ರಿಭುವನಾಚಾರ್ಯ ಬಿರುದು ನೀಡಿದ್ದನ್ನು ಈ ಹಳಗನ್ನಡ ಶಾಸನ ತಿಳಿಸುತ್ತದೆ.',
    'Sri Gunda Anivaritachari, builder of the Lokeshvara temple of Lokamahadevi, who conquered the title Tribhuvanacharya...',
    'ಶ್ರೀ ಲೋಕಮಹಾದೇವಿಯವರ ಲೋಕೇಶ್ವರ ದೇವಾಲಯವನ್ನು ನಿರ್ಮಿಸಿದ ತ್ರಿಭುವನಾಚಾರ್ಯ ಬಿರುದಾಂಕಿತ ಶ್ರೀ ಗುಂಡ ಅನಿವಾರಿತಾಚಾರ್ಯ...',
    7, 'sample'
  ),
  (
    4, 'Baroda Grant (812–813 CE)', 'Rashtrakuta Copper-Plate Mention of Elapura Kailasa',
    'ಎಲಾಪುರ ಕೈಲಾಸ ಕುರಿತ ರಾಷ್ಟ್ರಕೂಟ ತಾಮ್ರಶಾಸನ',
    'Sanskrit', 'Siddhamatrika / Nagari', '812–813 CE', 'Rashtrakuta Dynasty',
    'Epigraphia Indica / Bhandarkar Oriental Research Archive (Sample Record)',
    'Praises Rashtrakuta ruler Krishnaraja (Krishna I) for constructing an extraordinary Shiva temple on the hill at Elapura that caused celestial architects to marvel.',
    'ಎಲಾಪುರದ ಬೆಟ್ಟದ ಮೇಲೆ ದೇವಶಿಲ್ಪಿಗಳೂ ವಿಸ್ಮಯಪಡುವಂತಹ ಅದ್ಭುತ ಶಿವಾಲಯವನ್ನು ನಿರ್ಮಿಸಿದ ರಾಷ್ಟ್ರಕೂಟ ದೊರೆ ಕೃಷ್ಣರಾಜನನ್ನು ಈ ಶಾಸನವು ಪ್ರಶಂಸಿಸುತ್ತದೆ.',
    'King Krishnaraja caused to be constructed a temple of a wonderful form on the mountain at Elapura, seeing which the dwellers of heaven wondered.',
    'ಕೃಷ್ಣರಾಜನು ಎಲಾಪುರದ ಪರ್ವತದಲ್ಲಿ ದೇವತೆಗಳೂ ವಿಸ್ಮಯಗೊಳ್ಳುವಂತಹ ಅದ್ಭುತ ರೂಪದ ಶಿವಾಲಯವನ್ನು ನಿರ್ಮಿಸಿದನು.',
    5, 'sample'
  )
ON CONFLICT DO NOTHING;

-- Architectural Features
INSERT INTO architectural_features (temple_id, feature_name_en, feature_name_kn, category, description_en, description_kn, evidence_note, verification_status) VALUES
  (1, 'Stellate Jagati Platform', 'ನಕ್ಷತ್ರಾಕಾರದ ಜಗತಿ', 'plan',
   'Raised circumambulatory terrace following the star-shaped projections of the shrine walls, allowing devotees to perform pradakshina around the exterior sculpted registers.',
   'ಗರ್ಭಗುಡಿ ಮತ್ತು ಮಂಟಪದ ನಕ್ಷತ್ರಾಕಾರದ ರೇಖೆಯನ್ನು ಅನುಸರಿಸುವ ಎತ್ತರದ ಪ್ರದಕ್ಷಿಣಾ ಪಥದ ಜಗತಿ.',
   'Observed in ASI ground plans and Settar (1992).', 'sample'),
  (1, 'Lathe-Turned Soapstone Pillars', 'ಕಡೆದ ಬಳಪದ ಕಲ್ಲಿನ ಸ್ತಂಭಗಳು', 'pillars',
   'Monolithic chloritic schist columns turned on mechanical stone lathes to achieve bell-shaped mouldings and mirror-smooth polish in the navaranga hall.',
   'ನವರಂಗ ಮಂಟಪದಲ್ಲಿ ಯಂತ್ರದ ಸಹಾಯದಿಂದ ಕಡೆದು ಹೊಳಪುಗೊಳಿಸಿದ ಏಕಶಿಲಾ ಬಳಪದ ಕಲ್ಲಿನ ಸ್ತಂಭಗಳು.',
   'Documented in Hoysala technical studies.', 'sample'),
  (2, 'Hollow-Core Granite Sri Vimana', 'ಟೊಳ್ಳು ಗರ್ಭದ ಗ್ರಾನೈಟ್ ಶ್ರೀ ವಿಮಾನ', 'superstructure',
   'Thirteen-story pyramidal tower constructed from interlocking granite blocks without mortar, concealing a corbelled hollow interior shaft above the sanctum.',
   'ಸುಣ್ಣ ಅಥವಾ ಗಾರೆ ಬಳಸದೆ ಕಲ್ಲುಗಳನ್ನು ಒಂದರೊಳಗೊಂದು ಜೋಡಿಸಿ ನಿರ್ಮಿಸಿದ 13 ಅಂತಸ್ತುಗಳ ಪಿರಮಿಡ್ ಆಕಾರದ ವಿಮಾನ.',
   'Measured in ASI structural surveys.', 'sample'),
  (3, 'Urushringa-Clustered Latina Shikhara', 'ಉರುಶೃಂಗ ಸಮೂಹದ ನಾಗರ ಶಿಖರ', 'superstructure',
   'Main parabolic spire surrounded by 84 progressively scaled replica turrets creating an ascending mountain silhouette.',
   'ಮುಖ್ಯ ಶಿಖರದ ಸುತ್ತಲೂ 84 ಸಣ್ಣ ಉಪಶಿಖರಗಳನ್ನು ಜೋಡಿಸಿ ಪರ್ವತ ಶ್ರೇಣಿಯಂತೆ ರೂಪಿಸಿದ ನಾಗರ ರಚನೆ.',
   'Documented in Krishna Deva (1990).', 'sample'),
  (4, 'Top-Down Monolithic Excavation', 'ಮೇಲಿನಿಂದ ಕೆಳಕ್ಕೆ ಏಕಶಿಲಾ ಕೊರೆತ', 'engineering',
   'Quarried downward from the basalt plateau summit, removing an estimated 200,000+ tonnes of rock to leave a detached courtyard temple standing inside a U-shaped cliff trench.',
   'ಬೆಟ್ಟದ ಮೇಲ್ಭಾಗದಿಂದ ಕೆಳಕ್ಕೆ ಬಂಡೆಯನ್ನು ಕತ್ತರಿಸಿ, ಅಂಗಳದೊಳಗೆ ಸ್ವತಂತ್ರವಾಗಿ ನಿಂತಿರುವ ಏಕಶಿಲಾ ದೇವಾಲಯವನ್ನು ರೂಪಿಸಿದ ತಂತ್ರಜ್ಞಾನ.',
   'Geotechnical estimate documented in Dhavalikar (2003).', 'sample'),
  (5, 'Musical & Composite Vijayanagara Pillars', 'ಸಂಗೀತ ಮತ್ತು ಸಂಯುಕ್ತ ವಿಜಯನಗರ ಸ್ತಂಭಗಳು', 'pillars',
   'Carved granite columns integrating colonnettes, rearing yalis, and narrative reliefs in the 16th-century rangamandapa.',
   '16ನೇ ಶತಮಾನದ ರಂಗಮಂಟಪದಲ್ಲಿ ಯಾಳಿ ಶಿಲ್ಪಗಳು ಮತ್ತು ಉಪಸ್ತಂಭಗಳನ್ನು ಒಳಗೊಂಡ ಗ್ರಾನೈಟ್ ಕಂಬಗಳು.',
   'Surveyed in Michell & Fritz (2001).', 'sample'),
  (6, 'Sandhara Pradakshina & Early Chalukyan Vimana', 'ಸಾಂಧಾರ ಪ್ರದಕ್ಷಿಣಾ ಪಥ ಮತ್ತು ಚಾಲುಕ್ಯ ವಿಮಾನ', 'plan',
   'Covered inner circumambulatory passage around the garbhagriha paired with a three-tiered Dravida vimana and horseshoe-arch (kudu) gables.',
   'ಗರ್ಭಗುಡಿಯ ಸುತ್ತಲಿನ ಮುಚ್ಚಿದ ಪ್ರದಕ್ಷಿಣಾ ಪಥ ಮತ್ತು ಮೂರು ಅಂತಸ್ತುಗಳ ಆರಂಭಿಕ ಚಾಲುಕ್ಯ ದ್ರಾವಿಡ ವಿಮಾನ.',
   'Documented in Pattadakal UNESCO dossier.', 'sample'),
  (7, 'Twenty-Four Carved Chariot Wheels', 'ಇಪ್ಪತ್ನಾಲ್ಕು ಕೆತ್ತಿದ ರಥ ಚಕ್ರಗಳು', 'sculpture',
   'Twelve pairs of stone chariot wheels sculpted along the jagamohana plinth, each measuring nearly three meters in diameter with carved spokes and medallions.',
   'ಜಗಮೋಹನದ ಅಧಿಷ್ಠಾನದ ಎರಡೂ ಬದಿಗಳಲ್ಲಿ ಕೆತ್ತಲಾದ ಸುಮಾರು ಮೂರು ಮೀಟರ್ ವ್ಯಾಸದ 24 ಸೂರ್ಯ ರಥ ಚಕ್ರಗಳು.',
   'Measured in Mitra (1968).', 'sample'),
  (8, 'Dvikuta Twin-Sanctum Plan', 'ದ್ವಿಕೂಟ ಅವಳಿ ಗರ್ಭಗುಡಿ ವಿನ್ಯಾಸ', 'plan',
   'Two parallel east-facing shrines (Hoysaleswara and Shantaleswara) connected by a shared multi-bayed navaranga and fronted by separate Nandi pavilions.',
   'ಪೂರ್ವಾಭಿಮುಖವಾದ ಎರಡು ಸಮಾನಾಂತರ ಗರ್ಭಗುಡಿಗಳನ್ನು ಒಂದು ವಿಶಾಲ ನವರಂಗ ಮಂಟಪದಿಂದ ಜೋಡಿಸುವ ವಿನ್ಯಾಸ.',
   'Documented in ASI Halebidu surveys.', 'sample')
ON CONFLICT DO NOTHING;

-- Historical Events (Timeline of construction and later additions)
INSERT INTO historical_events (temple_id, event_year_start, event_year_end, date_label, title_en, title_kn, description_en, description_kn, dynasty, event_type, source_id) VALUES
  (1, 1117, 1117, '1117 CE', 'Main Sanctum Consecration', 'ಮುಖ್ಯ ದೇವಾಲಯ ಪ್ರತಿಷ್ಠಾಪನೆ',
   'Vishnuvardhana consecrated the Vijayanarayana shrine at Velapura.',
   'ವಿಷ್ಣುವರ್ಧನನು ವೇಲಾಪುರದಲ್ಲಿ ವಿಜಯನಾರಾಯಣ ದೇವಾಲಯವನ್ನು ಪ್ರತಿಷ್ಠಾಪಿಸಿದನು.',
   'Hoysala', 'foundation', 1),
  (1, 1140, 1175, 'Mid-12th Century CE', 'Addition of Kappe Chennigaraya & Outer Brackets', 'ಕಪ್ಪೆ ಚೆನ್ನಿಗರಾಯ ಮತ್ತು ಮದನಿಕಾ ಶಿಲ್ಪಗಳ ಸೇರ್ಪಡೆ',
   'Queen Shantaladevi and subsequent Hoysala patrons added subsidiary shrines and pierced stone screens.',
   'ರಾಣಿ ಶಾಂತಲಾದೇವಿ ಮತ್ತು ನಂತರದ ಪೋಷಕರು ಉಪದೇವಾಲಯ ಹಾಗೂ ಜಾಲಂಧ್ರಗಳನ್ನು ಸೇರಿಸಿದರು.',
   'Hoysala', 'addition', 9),
  (2, 1003, 1010, 'c. 1003–1010 CE', 'Imperial Chola Construction', 'ಚೋಳ ಸಾಮ್ರಾಜ್ಯದ ನಿರ್ಮಾಣ',
   'Rajaraja Chola I erected the granite Sri Vimana and enclosure walls.',
   'ರಾಜರಾಜ ಚೋಳ I ಗ್ರಾನೈಟ್ ಶ್ರೀ ವಿಮಾನ ಮತ್ತು ಪ್ರಾಕಾರವನ್ನು ನಿರ್ಮಿಸಿದನು.',
   'Chola', 'foundation', 2),
  (2, 1600, 1700, '17th Century CE', 'Nayaka Period Additions', 'ನಾಯಕರ ಕಾಲದ ಸೇರ್ಪಡೆಗಳು',
   'Thanjavur Nayaka rulers constructed the Subrahmanya shrine and Nandi mandapa roof.',
   'ತಂಜಾವೂರು ನಾಯಕ ಅರಸರು ಸುಬ್ರಹ್ಮಣ್ಯ ದೇಗುಲ ಮತ್ತು ನಂದಿ ಮಂಟಪವನ್ನು ನಿರ್ಮಿಸಿದರು.',
   'Thanjavur Nayaka', 'addition', 3),
  (3, 1025, 1050, 'c. 1025–1050 CE', 'Chandela Completion', 'ಚಂದೇಲ ಕಾಲದ ನಿರ್ಮಾಣ',
   'Peak Chandela building phase producing the Kandariya Mahadeva complex.',
   'ಚಂದೇಲ ವಾಸ್ತುಶಿಲ್ಪದ ಉತ್ತುಂಗ ಕಾಲದಲ್ಲಿ ಕಂದರಿಯಾ ಮಹಾದೇವ ದೇವಾಲಯ ನಿರ್ಮಾಣ.',
   'Chandela', 'foundation', 4),
  (4, 757, 783, 'c. 757–783 CE', 'Rashtrakuta Monolithic Excavation', 'ರಾಷ್ಟ್ರಕೂಟ ಏಕಶಿಲಾ ಕೊರೆತ',
   'Principal basalt excavation executed under Krishna I.',
   'ಒಂದನೇ ಕೃಷ್ಣನ ಆಳ್ವಿಕೆಯಲ್ಲಿ ಮುಖ್ಯ ಏಕಶಿಲಾ ಕೊರೆತ ಪೂರ್ಣಗೊಂಡಿತು.',
   'Rashtrakuta', 'foundation', 5),
  (5, 700, 1000, '7th–10th Century CE', 'Early Sacred Core at Pampa-kshetra', 'ಪಂಪಾಕ್ಷೇತ್ರದ ಪ್ರಾಚೀನ ಮೂಲ ದೇಗುಲ',
   'Shrines on the Hemakuta and riverside core predate the Vijayanagara Empire.',
   'ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯಕ್ಕೂ ಮುನ್ನವೇ ಹೇಮಕೂಟ ಮತ್ತು ನದಿ ತೀರದಲ್ಲಿ ಪ್ರಾಚೀನ ಶಿವಾಲಯಗಳಿದ್ದವು.',
   'Early Chalukya / Kalyana Chalukya', 'foundation', 6),
  (5, 1509, 1510, '1509–1510 CE', 'Krishnadevaraya Rangamandapa & Gopura Repair', 'ಕೃಷ್ಣದೇವರಾಯನ ರಂಗಮಂಟಪ ಮತ್ತು ಗೋಪುರ ಜೀರ್ಣೋದ್ಧಾರ',
   'Coronation-year royal patronage expanded the pillared hall and eastern gateway tower.',
   'ಪಟ್ಟಾಭಿಷೇಕದ ವರ್ಷದಲ್ಲಿ ರಂಗಮಂಟಪ ನಿರ್ಮಾಣ ಮತ್ತು ಪೂರ್ವ ಗೋಪುರ ಜೀರ್ಣೋದ್ಧಾರ.',
   'Vijayanagara', 'addition', 6),
  (6, 740, 745, 'c. 740 CE', 'Consecration of Lokeshvara', 'ಲೋಕೇಶ್ವರ ದೇವಾಲಯ ಪ್ರತಿಷ್ಠಾಪನೆ',
   'Built by Queen Lokamahadevi following Chalukya victory over Kanchipuram.',
   'ಕಾಂಚೀಪುರ ವಿಜಯದ ನಂತರ ರಾಣಿ ಲೋಕಮಹಾದೇವಿಯಿಂದ ನಿರ್ಮಾಣ.',
   'Early Western Chalukya', 'foundation', 7),
  (7, 1238, 1258, 'c. 1250 CE', 'Eastern Ganga Construction', 'ಪೂರ್ವ ಗಂಗ ನಿರ್ಮಾಣ',
   'Narasimhadeva I erected the solar chariot temple at Konark.',
   'ನರಸಿಂಹದೇವ I ಕೊನಾರ್ಕ್ ಸೂರ್ಯ ದೇವಾಲಯವನ್ನು ನಿರ್ಮಿಸಿದನು.',
   'Eastern Ganga', 'foundation', 8),
  (8, 1121, 1160, 'c. 1121–1160 CE', 'Dorasamudra Twin-Temple Construction', 'ದ್ವಾರಸಮುದ್ರ ಅವಳಿ ದೇಗುಲ ನಿರ್ಮಾಣ',
   'Construction under Vishnuvardhana and Narasimha I at the Hoysala capital.',
   'ವಿಷ್ಣುವರ್ಧನ ಮತ್ತು ನರಸಿಂಹ Iರ ಕಾಲದಲ್ಲಿ ರಾಜಧಾನಿಯಲ್ಲಿ ನಿರ್ಮಾಣ.',
   'Hoysala', 'foundation', 9)
ON CONFLICT DO NOTHING;

-- Temple Images (Mandatory attribution, creator, licence, permission status)
INSERT INTO temple_images (temple_id, image_url, caption_en, caption_kn, is_primary, original_source, creator, licence, attribution, permission_status) VALUES
  (1, '/src/assets/images/temple_chennakeshava_belur_1796652086249.jpg',
   'Chennakeshava Temple stellate jagati platform, lathe-turned soapstone pillars, and sculpted bracket figures at Belur.',
   'ಬೇಲೂರಿನ ಚೆನ್ನಕೇಶವ ದೇವಾಲಯದ ನಕ್ಷತ್ರಾಕಾರದ ಜಗತಿ, ಕಡೆದ ಸ್ತಂಭಗಳು ಮತ್ತು ಮದನಿಕಾ ಶಿಲ್ಪಗಳು.',
   TRUE, 'TempleVerse Curatorial Visual Plate (Sample Archival Illustration)', 'TempleVerse Visual Studio', 'CC BY-NC 4.0 (Sample Plate)', 'TempleVerse India Sample Plate — Replace with verified ASI/Wikimedia archival photography before institutional release', 'archival_sample'),
  (2, '/src/assets/images/temple_brihadeeswarar_thanjavur_1796652086450.jpg',
   'Monumental granite Sri Vimana and Nandi pavilion of Brihadeeswarar Temple at dusk in Thanjavur.',
   'ತಂಜಾವೂರಿನ ಬೃಹದೀಶ್ವರ ದೇವಾಲಯದ ಗ್ರಾನೈಟ್ ಶ್ರೀ ವಿಮಾನ ಮತ್ತು ನಂದಿ ಮಂಟಪ.',
   TRUE, 'TempleVerse Curatorial Visual Plate (Sample Archival Illustration)', 'TempleVerse Visual Studio', 'CC BY-NC 4.0 (Sample Plate)', 'TempleVerse India Sample Plate — Replace with verified ASI/Wikimedia archival photography before institutional release', 'archival_sample'),
  (3, '/src/assets/images/temple_kandariya_khajuraho_1796652087039.jpg',
   'Curvilinear Nagara shikhara and clustered urushringa turrets of Kandariya Mahadeva Temple in Khajuraho.',
   'ಖಜುರಾಹೋದ ಕಂದರಿಯಾ ಮಹಾದೇವ ದೇವಾಲಯದ ನಾಗರ ಶಿಖರ ಮತ್ತು ಉರುಶೃಂಗ ರಚನೆ.',
   TRUE, 'TempleVerse Curatorial Visual Plate (Sample Archival Illustration)', 'TempleVerse Visual Studio', 'CC BY-NC 4.0 (Sample Plate)', 'TempleVerse India Sample Plate — Replace with verified ASI/Wikimedia archival photography before institutional release', 'archival_sample'),
  (4, '/src/assets/images/temple_kailasa_ellora_1796652086286.jpg',
   'Monolithic rock-cut basalt courtyard and sculptural reliefs of Cave 16 (Kailasa) at Ellora.',
   'ಎಲ್ಲೋರಾದ ಗುಹೆ 16ರ (ಕೈಲಾಸ) ಏಕಶಿಲಾ ಬಸಾಲ್ಟ್ ಅಂಗಳ ಮತ್ತು ಶಿಲ್ಪಕಲೆ.',
   TRUE, 'TempleVerse Curatorial Visual Plate (Sample Archival Illustration)', 'TempleVerse Visual Studio', 'CC BY-NC 4.0 (Sample Plate)', 'TempleVerse India Sample Plate — Replace with verified ASI/Wikimedia archival photography before institutional release', 'archival_sample'),
  (5, '/src/assets/images/temple_virupaksha_hampi_1796652087264.jpg',
   'Eastern rayagopuram and pillared bazaar colonnade of the Virupaksha Temple against Hampi’s granite boulders.',
   'ಹಂಪಿಯ ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯದ ಪೂರ್ವ ಗೋಪುರ ಮತ್ತು ಮಂಟಪ ಸಾಲು.',
   TRUE, 'TempleVerse Curatorial Visual Plate (Sample Archival Illustration)', 'TempleVerse Visual Studio', 'CC BY-NC 4.0 (Sample Plate)', 'TempleVerse India Sample Plate — Replace with verified ASI/Wikimedia archival photography before institutional release', 'archival_sample')
ON CONFLICT DO NOTHING;

-- Temple Traditions (Explicitly separated from archaeological claims)
INSERT INTO temple_traditions (temple_id, tradition_type, title_en, title_kn, description_en, description_kn, source_note) VALUES
  (1, 'legend', 'Jakanachari & Dakanachari Sculptor Tradition', 'ಜಕಣಾಚಾರಿ ಮತ್ತು ಡಕಣಾಚಾರಿ ಐತಿಹ್ಯ',
   'Popular Kannada folklore recounts the master sculptor Amarashilpi Jakanachari dedicating his life to Belur’s carving until his son Dakanachari discovered a flaw in the Kappe Chennigaraya image; while widely cherished in regional oral tradition, contemporary inscriptions instead name artisans such as Dasoja and Chavana.',
   'ಬೇಲೂರಿನ ಶಿಲ್ಪಕಲೆಯ ಕುರಿತು ಅಮರಶಿಲ್ಪಿ ಜಕಣಾಚಾರಿ ಹಾಗೂ ಅವರ ಪುತ್ರ ಡಕಣಾಚಾರಿಯ ಜನಪ್ರಿಯ ಜಾನಪದ ಕಥನವಿದೆ; ಆದರೆ ಸಮಕಾಲೀನ ಶಾಸನಗಳಲ್ಲಿ ದಾಸೋಜ, ಚವಣ ಮುಂತಾದ ಶಿಲ್ಪಿಗಳ ಹೆಸರುಗಳು ದಾಖಲಾಗಿವೆ.',
   'Regional Kannada oral tradition (distinguished from inscriptional records).'),
  (2, 'festival', 'Aippasi Annabhishekam & Rajaraja Sadhayam', 'ಐಪ್ಪಸಿ ಅನ್ನಾಭಿಷೇಕ ಮತ್ತು ರಾಜರಾಜ ಶತಯಂ',
   'Continuing ritual observances at Thanjavur honour Shiva as Peruvudaiyar alongside annual commemorations of Rajaraja Chola I’s birth star (Sadhayam).',
   'ತಂಜಾವೂರಿನಲ್ಲಿ ಪೆರುವುಡೈಯಾರ್ ಪೂಜಾ ಸಂಪ್ರದಾಯದೊಂದಿಗೆ ರಾಜರಾಜ ಚೋಳನ ಶತಯಂ ಉತ್ಸವವೂ ಆಚರಿಸಲ್ಪಡುತ್ತದೆ.',
   'Living Tamil Shaiva temple tradition.'),
  (5, 'pilgrimage', 'Pampapati & Virupaksha Car Festival (Rathotsava)', 'ಪಂಪಾಪತಿ ಮತ್ತು ವಿರೂಪಾಕ್ಷ ರಥೋತ್ಸವ',
   'In local sthalapurana accounts, Goddess Pampa performed devotion by the Tungabhadra to wed Shiva as Virupaksha; the annual Chaitra Rathotsava continues to draw pilgrims along the historic Hampi bazaar street.',
   'ಸ್ಥಳಪುರಾಣದ ಪ್ರಕಾರ ಪಂಪಾದೇವಿಯ ತಪಸ್ಸಿನಿಂದ ವಿರೂಪಾಕ್ಷನ ವಿವಾಹ ನಡೆಯಿತು ಎಂಬ ನಂಬಿಕೆಯಿದ್ದು, ಪ್ರತಿ ವರ್ಷ ಚೈತ್ರ ಮಾಸದಲ್ಲಿ ಹಂಪಿಯ ರಥಬೀದಿಯಲ್ಲಿ ರಥೋತ್ಸವ ನಡೆಯುತ್ತದೆ.',
   'Hampi Pampa-kshetra living religious tradition.')
ON CONFLICT DO NOTHING;

-- Sample Translations tracking
INSERT INTO translations (entity_type, entity_id, field_name, language_code, translated_text, translation_origin, review_status) VALUES
  ('temple', 1, 'overview', 'kn', 'ಕ್ರಿ.ಶ. 1117ರಲ್ಲಿ ಹೊಯ್ಸಳ ದೊರೆ ವಿಷ್ಣುವರ್ಧನನು ವೇಲಾಪುರದಲ್ಲಿ ನಿರ್ಮಿಸಿದ ಚೆನ್ನಕೇಶವ ದೇವಾಲಯವು ಬಳಪದ ಕಲ್ಲಿನ ಕೆತ್ತನೆಗೆ ಹೆಸರಾಗಿದೆ.', 'sample_record', 'approved'),
  ('temple', 5, 'overview', 'kn', 'ತುಂಗಭದ್ರಾ ನದಿಯ ತೀರದಲ್ಲಿರುವ ಹಂಪಿಯ ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯವು ಪಂಪಾಕ್ಷೇತ್ರದ ಪ್ರಾಚೀನ ಶೈವ ಕೇಂದ್ರವಾಗಿದೆ.', 'sample_record', 'approved')
ON CONFLICT DO NOTHING;

-- Sample Admin Review Queue Item (so Admin Dashboard shows realistic pending items)
INSERT INTO admin_reviews (temple_id, review_type, target_entity, proposed_payload, notes, submitted_by_email, status) VALUES
  (6, 'claim_verification', 'Virupaksha Temple, Pattadakal — Inscription Date Cross-Check',
   '{"field":"date_estimate","proposed":"c. 740–745 CE","source":"UNESCO Ref. 239"}',
   'Sample editorial review item: verify exact regnal year attribution for Queen Lokamahadevi gateway epigraph.',
   'curatorial-sample@templeverse.in', 'pending'),
  (3, 'translation_review', 'Kandariya Mahadeva — Kannada Architectural Summary Draft',
   '{"language":"kn","draft":"ಖಜುರಾಹೋದ ಪಶ್ಚಿಮ ಸಮೂಹದ ಅತಿ ದೊಡ್ಡ ದೇವಾಲಯ..."}',
   'Sample AI translation draft awaiting bilingual Kannada scholar review before marking human_verified.',
   'curatorial-sample@templeverse.in', 'pending')
ON CONFLICT DO NOTHING;
