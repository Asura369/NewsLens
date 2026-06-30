export interface TrustedSource {
  id: number;
  text: string;
  url: string;
  source_name: string;
  category: string;
}

export const TRUSTED_SOURCES: TrustedSource[] = [
  {
    id: 1,
    text: "The Earth's global average temperature in 2025 was confirmed by NASA and NOAA as the warmest on record, continuing a long-term warming trend driven by greenhouse gas emissions.",
    url: "https://www.nasa.gov/news-release/nasa-noaa-confirm-recent-years-as-warmest-on-record/",
    source_name: "NASA / NOAA",
    category: "Climate"
  },
  {
    id: 2,
    text: "According to the US Bureau of Labor Statistics (BLS), the annual inflation rate fell to 2.5% in 2024, down significantly from its 40-year peak of 9.1% in June 2022.",
    url: "https://www.bls.gov/cpi/",
    source_name: "U.S. Bureau of Labor Statistics",
    category: "Economy"
  },
  {
    id: 3,
    text: "The US Congress passed the Inflation Reduction Act in August 2022, authorizing $369 billion in investments for climate change mitigation and clean energy incentives over ten years.",
    url: "https://www.congress.gov/bill/117th-congress/house-bill/5376",
    source_name: "U.S. Congress",
    category: "Policy"
  },
  {
    id: 4,
    text: "The World Health Organization (WHO) officially declared that COVID-19 is no longer a public health emergency of international concern on May 5, 2023.",
    url: "https://www.who.int/news/item/05-05-2023-statement-on-the-fifteenth-meeting-of-the-iihr-regarding-the-coronavirus-disease-(covid-19)-pandemic",
    source_name: "World Health Organization",
    category: "Health"
  },
  {
    id: 5,
    text: "According to the Energy Information Administration (EIA), wind and solar energy accounted for over 60% of all new utility-scale electricity generating capacity added to the U.S. grid in 2024.",
    url: "https://www.eia.gov/todayinenergy/detail.php?id=61242",
    source_name: "U.S. Energy Information Administration",
    category: "Energy"
  },
  {
    id: 6,
    text: "The Federal Reserve raised its benchmark federal funds rate to a range of 5.25% to 5.50% in July 2023 to curb inflation, and began its first interest rate cut in September 2024 by 50 basis points.",
    url: "https://www.federalreserve.gov/monetarypolicy/openmarket.htm",
    source_name: "Federal Reserve Board",
    category: "Economy"
  },
  {
    id: 7,
    text: "The 2017 Tax Cuts and Jobs Act (TCJA) permanently reduced the U.S. federal corporate income tax rate from 35% to 21%, while implementing temporary tax cuts for individuals set to expire at the end of 2025.",
    url: "https://www.taxfoundation.org/research/all/federal/taxes-corporate-income-tax-cuts-jobs-act/",
    source_name: "Tax Foundation / Congressional Budget Office",
    category: "Policy"
  },
  {
    id: 8,
    text: "The U.S. Census Bureau reported that the official poverty rate in 2023 was 11.1%, representing approximately 36.8 million people, which showed no statistically significant change from 2022.",
    url: "https://www.census.gov/library/publications/2024/demo/p60-282.html",
    source_name: "U.S. Census Bureau",
    category: "Economy"
  },
  {
    id: 9,
    text: "NASA's Artemis II mission, designed to carry four astronauts on a flight around the Moon to test deep space systems, is officially targeted for launch no earlier than September 2025.",
    url: "https://www.nasa.gov/artemis-ii/",
    source_name: "NASA",
    category: "Science"
  },
  {
    id: 10,
    text: "The Paris Agreement is an international treaty on climate change adopted by 196 parties in December 2015, aiming to keep global warming well below 2.0 degrees Celsius, preferably limiting it to 1.5 degrees Celsius compared to pre-industrial levels.",
    url: "https://unfccc.int/process-and-meetings/the-paris-agreement",
    source_name: "United Nations Climate Change (UNFCCC)",
    category: "Climate"
  },
  {
    id: 11,
    text: "Vaccines undergo multi-phase clinical trials involving tens of thousands of participants and are continuously monitored by organizations like the FDA and CDC to verify their safety and efficacy.",
    url: "https://www.cdc.gov/vaccinesafety/ensuringsafety/index.html",
    source_name: "CDC / FDA",
    category: "Health"
  },
  {
    id: 12,
    text: "According to the World Bank, global extreme poverty (living on less than $2.15 a day) rose significantly in 2020 due to the COVID-19 pandemic, marking the first increase in over two decades.",
    url: "https://www.worldbank.org/en/topic/poverty/overview",
    source_name: "The World Bank",
    category: "Economy"
  },
  {
    id: 13,
    text: "The European Union officially approved the Artificial Intelligence Act (AI Act) in May 2024, creating the world's first comprehensive legal framework to regulate AI applications based on risk levels.",
    url: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
    source_name: "European Commission",
    category: "Technology"
  },
  {
    id: 14,
    text: "A comprehensive metastudy published in Environmental Research Letters found a 99.6% consensus among peer-reviewed scientific literature that climate change is caused by human activity.",
    url: "https://iopscience.iop.org/article/10.1088/1748-9326/ac2966",
    source_name: "Environmental Research Letters",
    category: "Climate"
  },
  {
    id: 15,
    text: "The CHIPS and Science Act of August 2022 provides $52.7 billion in subsidies and tax credits to boost domestic semiconductor manufacturing, research, and workforce development in the United States.",
    url: "https://www.whitehouse.gov/briefing-room/statements-releases/2022/08/09/fact-sheet-chips-and-science-act-will-lower-costs-create-jobs-strengthen-supply-chains-and-counter-china/",
    source_name: "White House / Department of Commerce",
    category: "Technology"
  },
  {
    id: 16,
    text: "National healthcare expenditure in the U.S. reached $4.8 trillion in 2023, accounting for 17.3% of the nation's Gross Domestic Product (GDP), according to Centers for Medicare & Medicaid Services (CMS).",
    url: "https://www.cms.gov/newsroom/press-releases/national-health-spending-growth-expected-have-accelerated-2023",
    source_name: "Centers for Medicare & Medicaid Services",
    category: "Health"
  },
  {
    id: 17,
    text: "The United Nations reported that the global population reached 8 billion people in November 2022, with projections estimating a peak of around 10.3 billion people in the 2080s.",
    url: "https://www.un.org/en/observances/world-population-day",
    source_name: "United Nations",
    category: "Science"
  },
  {
    id: 18,
    text: "According to oceanographic research, global average sea level has risen by approximately 8 to 9 inches (21-24 cm) since 1880, with about a third of that rise occurring in just the last two and a half decades.",
    url: "https://www.climate.gov/news-features/understanding-climate/climate-change-global-sea-level",
    source_name: "NOAA",
    category: "Climate"
  },
  {
    id: 19,
    text: "U.S. National Debt surpassed $34 trillion in early 2024, fueled by persistent federal budget deficits resulting from higher government spending and lower revenues.",
    url: "https://www.fiscal.treasury.gov/reports-statements/national-debt/",
    source_name: "U.S. Department of the Treasury",
    category: "Economy"
  },
  {
    id: 20,
    text: "The James Webb Space Telescope (JWST), launched in December 2021, has successfully detected the earliest known galaxies in the universe, dating back to less than 300 million years after the Big Bang.",
    url: "https://www.nasa.gov/missions/webb/",
    source_name: "NASA / ESA",
    category: "Science"
  }
];

const STOPWORDS = new Set([
  "the", "a", "an", "is", "of", "and", "in", "to", "for", "with", "on", "at", "by", "from", "that", "this", 
  "are", "was", "were", "be", "has", "have", "had", "been", "it", "its", "they", "their", "we", "our", "you"
]);

function getKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "") // remove punctuation except hyphens
    .split(/\s+/)
    .filter(word => word.length >= 3 && !STOPWORDS.has(word));
}

export function searchTrustedSources(claim: string, limit = 3): TrustedSource[] {
  const claimWords = getKeywords(claim);
  if (claimWords.length === 0) {
    return TRUSTED_SOURCES.slice(0, limit);
  }

  const scored = TRUSTED_SOURCES.map(source => {
    const sourceWords = getKeywords(source.text);
    let matchCount = 0;
    
    // Check keyword intersection
    for (const word of claimWords) {
      if (sourceWords.includes(word)) {
        matchCount++;
      }
    }
    
    // Jaccard-like normalized overlap score
    const score = matchCount / Math.sqrt(claimWords.length * sourceWords.length);
    return { source, score };
  });

  // Sort descending by similarity score
  scored.sort((a, b) => b.score - a.score);
  
  // If the top matches have zero score, default to returning a few generally high-quality snippets
  if (scored[0].score === 0) {
    return TRUSTED_SOURCES.slice(0, limit);
  }

  return scored.slice(0, limit).map(item => item.source);
}
