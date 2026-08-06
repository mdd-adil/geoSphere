import type {
  GraphDataset,
  RelationshipEdge,
  RelationshipType,
  StakeholderEvent,
  StakeholderNode,
  StakeholderType,
  Trend,
  YearKey,
} from '../types';

// ----------------------------------------------------------------------------
// Deterministic PRNG so the "mock" dataset is stable across reloads/exports
// ----------------------------------------------------------------------------
let seed = 88172645;
function rand(): number {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 4294967296;
}
function randInt(min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}
function pick<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}
function trendPick(): Trend {
  return pick<Trend>(['up', 'down', 'stable']);
}

const EVENT_LIBRARY: string[] = [
  'Signed renewed memorandum of understanding',
  'Public statement on emissions targets',
  'Board-level leadership transition',
  'New compliance audit opened',
  'Joint venture announced',
  'Community engagement session held',
  'Credit rating reaffirmed',
  'Contract renegotiation concluded',
  'Media investigation published',
  'Regulatory filing submitted',
  'Strike action resolved',
  'Sponsorship agreement signed',
  'Site inspection completed',
  'Litigation settled out of court',
  'Strategic partnership expanded',
];

function generateEvents(count: number): StakeholderEvent[] {
  const events: StakeholderEvent[] = [];
  for (let i = 0; i < count; i++) {
    const month = randInt(1, 12);
    const day = randInt(1, 28);
    const year = pick(['2024', '2025', '2026']);
    events.push({
      id: `evt-${Math.random().toString(36).slice(2, 9)}`,
      label: pick(EVENT_LIBRARY),
      date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      impact: pick(['positive', 'negative', 'neutral']),
    });
  }
  return events.sort((a, b) => (a.date < b.date ? 1 : -1));
}

// ----------------------------------------------------------------------------
// Stakeholder roster — organized by type so relationships can be authored
// with realistic topology (regulators bridge government <-> energy, NGOs
// cluster together, banks/investors cluster together, etc.)
// ----------------------------------------------------------------------------
interface Seed {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  type: StakeholderType;
  industry: string;
  description: string;
}

const ROSTER: Seed[] = [
  // Energy company (hub)
  { id: 'meridian-energy', name: 'Meridian Energy Corp', country: 'United States', countryCode: 'US', type: 'Energy Company', industry: 'Integrated Oil & Gas', description: 'The focal energy major at the center of this intelligence graph — upstream, midstream, and renewables operations across four continents.' },

  // Government
  { id: 'us-doe', name: 'U.S. Department of Energy', country: 'United States', countryCode: 'US', type: 'Government', industry: 'Federal Government', description: 'Federal agency overseeing national energy policy, permitting, and strategic reserves.' },
  { id: 'norway-ministry', name: 'Norwegian Ministry of Petroleum', country: 'Norway', countryCode: 'NO', type: 'Government', industry: 'National Government', description: 'Regulates offshore licensing and sovereign wealth allocation from petroleum revenue.' },
  { id: 'nigeria-min-energy', name: 'Nigeria Ministry of Energy', country: 'Nigeria', countryCode: 'NG', type: 'Government', industry: 'National Government', description: 'Oversees upstream concessions and local content requirements in the Niger Delta.' },
  { id: 'eu-commission', name: 'European Commission — DG Energy', country: 'Belgium', countryCode: 'BE', type: 'Government', industry: 'Supranational Body', description: 'Sets EU-wide energy transition targets and cross-border grid policy.' },
  { id: 'saudi-ministry', name: 'Saudi Ministry of Energy', country: 'Saudi Arabia', countryCode: 'SA', type: 'Government', industry: 'National Government', description: 'Coordinates OPEC+ production quotas and domestic diversification strategy.' },

  // Regulators
  { id: 'ferc', name: 'Federal Energy Regulatory Commission', country: 'United States', countryCode: 'US', type: 'Regulator', industry: 'Energy Regulation', description: 'Regulates interstate transmission and wholesale electricity markets.' },
  { id: 'epa', name: 'Environmental Protection Agency', country: 'United States', countryCode: 'US', type: 'Regulator', industry: 'Environmental Regulation', description: 'Enforces emissions standards and environmental compliance across all facilities.' },
  { id: 'npd-norway', name: 'Norwegian Petroleum Directorate', country: 'Norway', countryCode: 'NO', type: 'Regulator', industry: 'Petroleum Regulation', description: 'Technical regulator for offshore safety and reservoir management.' },
  { id: 'ofgem', name: 'Ofgem', country: 'United Kingdom', countryCode: 'GB', type: 'Regulator', industry: 'Energy Market Regulation', description: 'UK energy markets regulator overseeing pricing and grid access.' },

  // Banks
  { id: 'jpmorgan', name: 'JPMorgan Chase', country: 'United States', countryCode: 'US', type: 'Bank', industry: 'Investment Banking', description: 'Lead arranger on Meridian\u2019s syndicated credit facility and project finance.' },
  { id: 'dnb-bank', name: 'DNB Bank', country: 'Norway', countryCode: 'NO', type: 'Bank', industry: 'Commercial Banking', description: 'Primary Nordic lender for offshore platform financing.' },
  { id: 'standard-chartered', name: 'Standard Chartered', country: 'United Kingdom', countryCode: 'GB', type: 'Bank', industry: 'Trade Finance', description: 'Provides trade finance for West African export operations.' },
  { id: 'hsbc', name: 'HSBC Holdings', country: 'United Kingdom', countryCode: 'GB', type: 'Bank', industry: 'Global Banking', description: 'Green bond underwriter and transition-finance advisor.' },

  // Suppliers
  { id: 'baker-hughes', name: 'Baker Hughes', country: 'United States', countryCode: 'US', type: 'Supplier', industry: 'Oilfield Services', description: 'Supplies subsea equipment and drilling technology.' },
  { id: 'schlumberger', name: 'SLB (Schlumberger)', country: 'France', countryCode: 'FR', type: 'Supplier', industry: 'Oilfield Services', description: 'Reservoir engineering and directional drilling services provider.' },
  { id: 'siemens-energy', name: 'Siemens Energy', country: 'Germany', countryCode: 'DE', type: 'Supplier', industry: 'Turbine Manufacturing', description: 'Supplies gas turbines and grid infrastructure equipment.' },
  { id: 'aker-solutions', name: 'Aker Solutions', country: 'Norway', countryCode: 'NO', type: 'Supplier', industry: 'Subsea Engineering', description: 'Engineering contractor for offshore platform construction.' },

  // Competitors
  { id: 'global-petro', name: 'Global Petro Group', country: 'United Kingdom', countryCode: 'GB', type: 'Competitor', industry: 'Integrated Oil & Gas', description: 'Direct competitor in North Sea and West African exploration blocks.' },
  { id: 'atlas-energy', name: 'Atlas Energy International', country: 'Netherlands', countryCode: 'NL', type: 'Competitor', industry: 'Integrated Oil & Gas', description: 'Competing bidder on recent Gulf of Mexico lease auctions.' },
  { id: 'sunward-power', name: 'Sunward Power Co', country: 'United States', countryCode: 'US', type: 'Competitor', industry: 'Renewable Energy', description: 'Renewables-focused rival competing for the same transition capital.' },

  // NGOs
  { id: 'greenpeace', name: 'Greenpeace International', country: 'Netherlands', countryCode: 'NL', type: 'NGO', industry: 'Environmental Advocacy', description: 'Runs sustained direct-action campaigns against offshore drilling expansion.' },
  { id: 'wwf', name: 'World Wildlife Fund', country: 'Switzerland', countryCode: 'CH', type: 'NGO', industry: 'Conservation', description: 'Monitors biodiversity impact in operating regions and coastal habitats.' },
  { id: 'climate-coalition', name: 'Global Climate Coalition', country: 'United Kingdom', countryCode: 'GB', type: 'NGO', industry: 'Climate Advocacy', description: 'Coordinates shareholder resolutions on emissions disclosure.' },
  { id: 'niger-delta-watch', name: 'Niger Delta Watch', country: 'Nigeria', countryCode: 'NG', type: 'NGO', industry: 'Community Rights', description: 'Documents community and environmental impact in the Niger Delta.' },

  // Media
  { id: 'reuters-energy', name: 'Reuters Energy Desk', country: 'United Kingdom', countryCode: 'GB', type: 'Media', industry: 'Financial Journalism', description: 'Wire coverage of production figures, M&A, and executive statements.' },
  { id: 'ft-energy', name: 'Financial Times — Energy Source', country: 'United Kingdom', countryCode: 'GB', type: 'Media', industry: 'Business Journalism', description: 'In-depth investigative coverage of transition strategy and governance.' },
  { id: 'bloomberg-green', name: 'Bloomberg Green', country: 'United States', countryCode: 'US', type: 'Media', industry: 'Business Journalism', description: 'Covers ESG performance and climate-linked financing.' },

  // Investors
  { id: 'blackrock', name: 'BlackRock', country: 'United States', countryCode: 'US', type: 'Investor', industry: 'Asset Management', description: 'Largest institutional shareholder; active voice on climate disclosure votes.' },
  { id: 'norges-bank', name: 'Norges Bank Investment Management', country: 'Norway', countryCode: 'NO', type: 'Investor', industry: 'Sovereign Wealth Fund', description: 'Sovereign wealth fund with a significant minority equity stake.' },
  { id: 'vanguard', name: 'Vanguard Group', country: 'United States', countryCode: 'US', type: 'Investor', industry: 'Asset Management', description: 'Passive index-fund holder with growing proxy-voting engagement.' },
  { id: 'temasek', name: 'Temasek Holdings', country: 'Singapore', countryCode: 'SG', type: 'Investor', industry: 'Sovereign Wealth Fund', description: 'Strategic investor backing the renewables joint venture.' },

  // Unions
  { id: 'offshore-workers-union', name: 'Offshore Workers Union', country: 'United Kingdom', countryCode: 'GB', type: 'Union', industry: 'Labor Organization', description: 'Represents platform crew and maintenance staff across North Sea assets.' },
  { id: 'gulf-coast-union', name: 'Gulf Coast Energy Workers Union', country: 'United States', countryCode: 'US', type: 'Union', industry: 'Labor Organization', description: 'Represents refinery and terminal workers along the Gulf Coast.' },

  // Customers
  { id: 'delta-airlines', name: 'Delta Air Lines', country: 'United States', countryCode: 'US', type: 'Customer', industry: 'Aviation Fuel', description: 'Long-term jet fuel offtake agreement counterparty.' },
  { id: 'maersk', name: 'A.P. Moller-Maersk', country: 'Denmark', countryCode: 'DK', type: 'Customer', industry: 'Shipping & Bunker Fuel', description: 'Bunker fuel and green methanol supply customer.' },
  { id: 'national-grid', name: 'National Grid plc', country: 'United Kingdom', countryCode: 'GB', type: 'Customer', industry: 'Utility', description: 'Purchases natural gas for regional distribution and peaking plants.' },
  { id: 'eon', name: 'E.ON SE', country: 'Germany', countryCode: 'DE', type: 'Customer', industry: 'Utility', description: 'Long-term LNG supply customer for European distribution.' },
];

function scoreFor(type: StakeholderType, axis: 'risk' | 'influence' | 'health'): number {
  // Gives each stakeholder type a realistic baseline before jitter is applied.
  const baselines: Record<StakeholderType, Record<'risk' | 'influence' | 'health', number>> = {
    'Energy Company': { risk: 55, influence: 92, health: 68 },
    Government: { risk: 45, influence: 88, health: 70 },
    Regulator: { risk: 40, influence: 75, health: 66 },
    Bank: { risk: 30, influence: 70, health: 78 },
    Supplier: { risk: 35, influence: 55, health: 80 },
    Competitor: { risk: 50, influence: 60, health: 45 },
    NGO: { risk: 60, influence: 50, health: 38 },
    Media: { risk: 42, influence: 58, health: 55 },
    Investor: { risk: 33, influence: 80, health: 75 },
    Union: { risk: 48, influence: 45, health: 58 },
    Customer: { risk: 25, influence: 40, health: 82 },
  };
  const base = baselines[type][axis];
  const jitter = randInt(-12, 12);
  return Math.max(4, Math.min(98, base + jitter));
}

function buildNodes(): StakeholderNode[] {
  return ROSTER.map((seedRow) => ({
    ...seedRow,
    riskScore: scoreFor(seedRow.type, 'risk'),
    influenceScore: scoreFor(seedRow.type, 'influence'),
    relationshipHealth: scoreFor(seedRow.type, 'health'),
    trend: trendPick(),
    cluster: -1,
    lastUpdated: `2026-0${randInt(1, 7)}-${String(randInt(10, 28)).padStart(2, '0')}`,
    recentEvents: generateEvents(randInt(2, 5)),
  }));
}

// ----------------------------------------------------------------------------
// Relationship authoring — hand-curated topology so the graph tells a
// coherent story (hub-and-spoke energy company, bridging regulators, tight
// NGO/investor/bank sub-clusters) rather than random noise.
// ----------------------------------------------------------------------------
type EdgeSeed = [string, string, RelationshipType, number, number];
// [source, target, relationshipType, strength(0-1), riskImpact(-10..10)]

const EDGE_SEEDS: EdgeSeed[] = [
  // Energy company <-> governments (regulatory/licensing backbone)
  ['meridian-energy', 'us-doe', 'Regulatory', 0.9, 4],
  ['meridian-energy', 'norway-ministry', 'Regulatory', 0.85, 3],
  ['meridian-energy', 'nigeria-min-energy', 'Regulatory', 0.7, 7],
  ['meridian-energy', 'eu-commission', 'Regulatory', 0.6, 2],
  ['meridian-energy', 'saudi-ministry', 'Strategic', 0.65, 3],

  // Energy company <-> regulators
  ['meridian-energy', 'ferc', 'Regulatory', 0.8, 3],
  ['meridian-energy', 'epa', 'Regulatory', 0.75, 6],
  ['meridian-energy', 'npd-norway', 'Regulatory', 0.82, 3],
  ['meridian-energy', 'ofgem', 'Regulatory', 0.55, 2],

  // Regulators <-> governments (bridges — likely articulation points)
  ['ferc', 'us-doe', 'Regulatory', 0.7, 2],
  ['epa', 'us-doe', 'Regulatory', 0.65, 2],
  ['npd-norway', 'norway-ministry', 'Regulatory', 0.88, 2],
  ['ofgem', 'eu-commission', 'Regulatory', 0.5, 1],

  // Energy company <-> banks
  ['meridian-energy', 'jpmorgan', 'Financial', 0.85, -2],
  ['meridian-energy', 'dnb-bank', 'Financial', 0.7, -1],
  ['meridian-energy', 'standard-chartered', 'Financial', 0.6, -1],
  ['meridian-energy', 'hsbc', 'Financial', 0.65, -2],
  ['dnb-bank', 'norway-ministry', 'Financial', 0.4, 0],
  ['standard-chartered', 'nigeria-min-energy', 'Financial', 0.35, 1],

  // Energy company <-> suppliers
  ['meridian-energy', 'baker-hughes', 'Contractual', 0.75, -1],
  ['meridian-energy', 'schlumberger', 'Contractual', 0.7, -1],
  ['meridian-energy', 'siemens-energy', 'Contractual', 0.6, -1],
  ['meridian-energy', 'aker-solutions', 'Contractual', 0.8, -1],
  ['aker-solutions', 'npd-norway', 'Regulatory', 0.3, 1],

  // Energy company <-> competitors (adversarial, low strength)
  ['meridian-energy', 'global-petro', 'Adversarial', 0.4, 5],
  ['meridian-energy', 'atlas-energy', 'Adversarial', 0.35, 4],
  ['meridian-energy', 'sunward-power', 'Adversarial', 0.3, 3],
  ['global-petro', 'ofgem', 'Regulatory', 0.4, 1],
  ['atlas-energy', 'eu-commission', 'Regulatory', 0.35, 1],

  // Energy company <-> NGOs (adversarial/advocacy)
  ['meridian-energy', 'greenpeace', 'Adversarial', 0.55, 8],
  ['meridian-energy', 'wwf', 'Advocacy', 0.4, 5],
  ['meridian-energy', 'climate-coalition', 'Advocacy', 0.45, 6],
  ['meridian-energy', 'niger-delta-watch', 'Adversarial', 0.5, 8],
  ['greenpeace', 'wwf', 'Advocacy', 0.6, 0],
  ['greenpeace', 'climate-coalition', 'Advocacy', 0.65, 0],
  ['wwf', 'climate-coalition', 'Advocacy', 0.5, 0],
  ['niger-delta-watch', 'greenpeace', 'Advocacy', 0.45, 0],
  ['climate-coalition', 'blackrock', 'Advocacy', 0.4, 3],

  // Energy company <-> media
  ['meridian-energy', 'reuters-energy', 'Media Coverage', 0.5, 2],
  ['meridian-energy', 'ft-energy', 'Media Coverage', 0.55, 3],
  ['meridian-energy', 'bloomberg-green', 'Media Coverage', 0.45, 3],
  ['ft-energy', 'blackrock', 'Media Coverage', 0.3, 1],
  ['bloomberg-green', 'climate-coalition', 'Media Coverage', 0.35, 1],
  ['reuters-energy', 'global-petro', 'Media Coverage', 0.3, 0],

  // Energy company <-> investors
  ['meridian-energy', 'blackrock', 'Ownership', 0.75, -2],
  ['meridian-energy', 'norges-bank', 'Ownership', 0.6, -1],
  ['meridian-energy', 'vanguard', 'Ownership', 0.65, -1],
  ['meridian-energy', 'temasek', 'Strategic', 0.5, -1],
  ['norges-bank', 'norway-ministry', 'Ownership', 0.55, 0],
  ['blackrock', 'vanguard', 'Financial', 0.3, 0],
  ['temasek', 'siemens-energy', 'Strategic', 0.3, 0],

  // Energy company <-> unions (labor)
  ['meridian-energy', 'offshore-workers-union', 'Labor', 0.65, 4],
  ['meridian-energy', 'gulf-coast-union', 'Labor', 0.6, 4],
  ['offshore-workers-union', 'npd-norway', 'Regulatory', 0.25, 1],
  ['gulf-coast-union', 'epa', 'Regulatory', 0.2, 1],

  // Energy company <-> customers
  ['meridian-energy', 'delta-airlines', 'Contractual', 0.6, -1],
  ['meridian-energy', 'maersk', 'Contractual', 0.65, -1],
  ['meridian-energy', 'national-grid', 'Contractual', 0.7, -1],
  ['meridian-energy', 'eon', 'Contractual', 0.68, -1],
  ['national-grid', 'ofgem', 'Regulatory', 0.5, 1],
  ['eon', 'eu-commission', 'Regulatory', 0.45, 1],
  ['maersk', 'climate-coalition', 'Advocacy', 0.25, 2],
];

function buildEdges(): RelationshipEdge[] {
  return EDGE_SEEDS.map(([source, target, relationshipType, strength, riskImpact], i) => ({
    id: `edge-${i}-${source}-${target}`,
    source,
    target,
    relationshipType,
    strength,
    weight: Math.max(1, Math.round((1 - strength) * 10)),
    trend: trendPick(),
    riskImpact,
    activeFromYear: pick<YearKey>(['2022', '2022', '2023', '2023', '2024']),
  }));
}

export function generateMockDataset(): GraphDataset {
  return {
    nodes: buildNodes(),
    edges: buildEdges(),
  };
}

export const NODE_TYPES: StakeholderType[] = [
  'Energy Company', 'Government', 'Regulator', 'Bank', 'Supplier',
  'NGO', 'Media', 'Competitor', 'Investor', 'Union', 'Customer',
];
