export interface SeedProduct {
  name: string;
  description: string;
  packaging: string;
  features: string[];
  imageUrl: string;
  isFeatured?: boolean;
}

export interface SeedSubcategory {
  name: string;
  description: string;
  products: SeedProduct[];
}

export interface SeedService {
  name: string;
  description: string;
  icon: string;
  subcategories: SeedSubcategory[];
}

export const DEFAULT_SITE_SETTINGS = {
  id: 'default',
  companyName: 'Crete Chem',
  tagline: 'We Understand Concrete',
  whatsappNumber: '+923008548956',
  whatsappMessage: 'I want a quotation of your products',
  address: 'Plot 14, Industrial Estate, Kot Lakhpat, Lahore, Pakistan',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Kot+Lakhpat+Industrial+Estate+Lahore+Pakistan',
  email: 'info@cretechem.com',
};

export const INITIAL_SERVICES: SeedService[] = [
  {
    name: 'Waterproofing/Roofing',
    description:
      'Complete positive and negative-side waterproofing systems engineered for roofs, basements, water tanks, and wet zones.',
    icon: 'droplets',
    subcategories: [
      {
        name: 'Waterproofing Mortars',
        description:
          'Polymer-modified cementitious slurries and crystalline barriers for concrete tanks, foundations, and wet areas.',
        products: [
          {
            name: 'CreteShield 2K Flex',
            description:
              'Two-component flexible polymer-modified cementitious waterproofing membrane for rooftops, underground tanks, and bathrooms.',
            packaging: '25 kg Kit (Part A + B)',
            features: [
              'Bridges hairline shrinkage cracks up to 1.5 mm',
              'Safe for potable water reservoirs and concrete tanks',
              'Resistant to positive & negative hydrostatic pressure',
            ],
            imageUrl: '/images/product-bag.jpg',
            isFeatured: true,
          },
          {
            name: 'CreteCryst WP-100',
            description:
              'Deep-penetrating crystalline waterproofing mortar that forms insoluble crystals inside concrete capillaries.',
            packaging: '25 kg Bag',
            features: [
              'Self-seals static hairline cracks up to 0.4 mm',
              'Breathable barrier that withstands high water heads',
              'Ideal for basements, retaining walls, and lift pits',
            ],
            imageUrl: '/images/product-bag.jpg',
          },
        ],
      },
      {
        name: 'Joints Waterproofing',
        description:
          'Hydrophilic waterbars, PVC waterstops, and elastic joint tapes for construction and expansion joints.',
        products: [
          {
            name: 'CreteStop Hydro-Band',
            description:
              'Controlled-expansion hydrophilic rubber waterstop strip engineered for cold joints and pipe penetrations.',
            packaging: '10 m Roll (20 x 10 mm)',
            features: [
              'Expands up to 300% upon contact with water',
              'Easy adhesive or mechanical installation on rough concrete',
              'Maintains permanent seal across wet-dry cycles',
            ],
            imageUrl: '/images/product-sealant.jpg',
          },
        ],
      },
      {
        name: 'Waterproofing Admixtures',
        description:
          'Integral liquid and powder waterproofing admixtures that reduce concrete permeability from within the mix.',
        products: [
          {
            name: 'CreteProof Integral LW',
            description:
              'Chloride-free integral liquid waterproofing admixture designed to produce dense, low-permeability concrete and plaster.',
            packaging: '20 L Pail / 200 L Drum',
            features: [
              'Reduces capillary water absorption by over 60%',
              'Improves mix workability without excess water',
              'Protects embedded rebar from moisture corrosion',
            ],
            imageUrl: '/images/product-pail.jpg',
            isFeatured: true,
          },
        ],
      },
      {
        name: 'Liquid Applied Waterproofing',
        description:
          'Seamless, UV-stable acrylic and hybrid roof coatings for flat and sloped concrete slabs.',
        products: [
          {
            name: 'CreteCoat RoofGuard UV',
            description:
              'High-build elastomeric acrylic roof waterproofing and solar-reflective thermal coating for exposed concrete slabs.',
            packaging: '20 kg Pail',
            features: [
              'High solar reflectance reduces indoor roof temperature',
              'Over 350% elongation accommodates thermal movement',
              'Seamless brush, roller, or airless spray application',
            ],
            imageUrl: '/images/product-pail.jpg',
            isFeatured: true,
          },
        ],
      },
      {
        name: 'Injections',
        description:
          'Hydro-active polyurethane and low-viscosity resin injection grouts for active leak stopping and crack sealing.',
        products: [
          {
            name: 'CreteInject PU-Foam',
            description:
              'Fast-reacting hydrophobic polyurethane injection resin that stops active water gushes in concrete cracks and joints.',
            packaging: '20 kg Steel Drum',
            features: [
              'Reacts immediately on water contact to form dense foam',
              'Low viscosity penetrates hairline structural fissures',
              'Non-shrinking permanent water-tight seal',
            ],
            imageUrl: '/images/product-sealant.jpg',
          },
        ],
      },
      {
        name: 'Liquid Applied Membranes',
        description:
          'Heavy-duty polyurethane and elastomeric membranes for plazas, podium decks, and green roofs.',
        products: [
          {
            name: 'CreteMembrane PU-900',
            description:
              'Single-component moisture-curing polyurethane liquid membrane forming a seamless, root-resistant elastomeric shield.',
            packaging: '25 kg Pail',
            features: [
              'Zero joints or seams eliminating leak weak points',
              'Excellent chemical, ponding water, and root resistance',
              'High tensile strength for podiums and inverted roofs',
            ],
            imageUrl: '/images/product-pail.jpg',
          },
        ],
      },
    ],
  },
  {
    name: 'Engineering Refurbishment',
    description:
      'Structural concrete repair, precision grouting, chemical anchoring, and load-strengthening systems built for civil infrastructure.',
    icon: 'wrench',
    subcategories: [
      {
        name: 'Cementitious Grouts',
        description:
          'High-strength non-shrink precision grouts for heavy machinery baseplates, bridge bearings, and column bases.',
        products: [
          {
            name: 'CreteGrout NS-70',
            description:
              'Free-flowing, non-shrink high-early-strength cementitious precision grout delivering over 70 MPa compressive strength.',
            packaging: '25 kg Bag',
            features: [
              'Dual-stage expansion prevents plastic & drying shrinkage',
              'Pumpable or pourable consistency for tight clearances',
              'Chloride-free and iron-free — zero rust staining',
            ],
            imageUrl: '/images/product-bag.jpg',
            isFeatured: true,
          },
        ],
      },
      {
        name: 'Concrete Repair Mortars',
        description:
          'Polymer-modified and fiber-reinforced structural mortars for spalled concrete rehabilitation.',
        products: [
          {
            name: 'CreteRepair R4 Structural',
            description:
              'Fiber-reinforced, shrinkage-compensated structural repair mortar conforming to EN 1504-3 Class R4.',
            packaging: '25 kg Bag',
            features: [
              'High build up to 50 mm in vertical & overhead repairs',
              'Superior bond strength without sagging',
              'Low permeability shields steel reinforcement from carbonation',
            ],
            imageUrl: '/images/product-bag.jpg',
          },
        ],
      },
      {
        name: 'Chemical Anchoring',
        description:
          'High-load pure epoxy and vinylester anchoring adhesives for post-installed rebar and threaded studs.',
        products: [
          {
            name: 'CreteAnchor PE-500',
            description:
              'Two-component pure epoxy chemical anchoring resin for heavy-duty rebar doweling and seismic structural connections.',
            packaging: '585 ml Dual Cartridge',
            features: [
              'Approved for cracked concrete and wet drill holes',
              'Zero expansion stress allows close edge & anchor spacing',
              'High sustained load capacity at elevated temperatures',
            ],
            imageUrl: '/images/product-sealant.jpg',
            isFeatured: true,
          },
        ],
      },
      {
        name: 'Concrete Protection',
        description:
          'Anti-carbonation coatings, hydrophobic silanes, and rebar corrosion inhibitors for extended service life.',
        products: [
          {
            name: 'CreteGuard AntiCarb',
            description:
              'Elastomeric acrylic anti-carbonation protective coating preventing CO2 and chloride ingress in exposed concrete.',
            packaging: '20 L Pail',
            features: [
              'Blocks CO2 diffusion while allowing trapped vapor to escape',
              'UV and weather resistant architectural matte finish',
              'Protects bridges, silos, and coastal concrete facades',
            ],
            imageUrl: '/images/product-pail.jpg',
          },
        ],
      },
      {
        name: 'Resin Grouts',
        description:
          'High-strength epoxy grouts engineered for dynamic vibration loads, crane rails, and chemical environments.',
        products: [
          {
            name: 'CreteGrout EP-300',
            description:
              'Three-component solvent-free epoxy precision grout offering exceptional impact, vibration, and chemical resistance.',
            packaging: '20 kg Kit (A+B+C)',
            features: [
              'Compressive strength exceeding 95 MPa within 7 days',
              'Resists oils, acids, fuels, and industrial solvents',
              'Ideal for turbines, compressors, and crane rails',
            ],
            imageUrl: '/images/product-sealant.jpg',
          },
        ],
      },
      {
        name: 'Mortar Admixtures',
        description:
          'SBR latex and acrylic bonding emulsions that enhance adhesion, water resistance, and flexural strength.',
        products: [
          {
            name: 'CreteBond SBR Latex',
            description:
              'Multi-purpose styrene-butadiene rubber latex bonding agent and mortar modifier for repair screeds and plasters.',
            packaging: '5 L / 20 L Jerrycan',
            features: [
              'Dramatically increases bond to old concrete substrates',
              'Reduces shrinkage cracking and improves water tightness',
              'Compatible with all Portland cement mixes',
            ],
            imageUrl: '/images/product-pail.jpg',
          },
        ],
      },
      {
        name: 'Rigid Bonding',
        description:
          'Structural two-component epoxy bonding bridges for cold joints and fresh-to-hardened concrete connections.',
        products: [
          {
            name: 'CreteBond EP-32',
            description:
              'Solvent-free, moisture-tolerant structural epoxy adhesive for bonding fresh concrete to hardened concrete.',
            packaging: '5 kg Kit (Part A + B)',
            features: [
              'Extended open time for large slab pours',
              'Bond strength greater than tensile strength of concrete',
              'Zero shrinkage during cure with high chemical resistance',
            ],
            imageUrl: '/images/product-sealant.jpg',
          },
        ],
      },
      {
        name: 'Structural Strengthening',
        description:
          'Carbon fiber reinforced polymer (CFRP) wraps, laminates, and saturating resins for seismic retrofitting.',
        products: [
          {
            name: 'CreteWrap CFRP-300',
            description:
              'Unidirectional high-modulus carbon fiber strengthening fabric system for flexural and shear reinforcement.',
            packaging: '50 m Roll (500 mm width)',
            features: [
              'Increases load-bearing and seismic ductility of columns & beams',
              'Ultra-lightweight with minimal impact on structural geometry',
              'Corrosion-proof alternative to steel plate bonding',
            ],
            imageUrl: '/images/product-sealant.jpg',
          },
        ],
      },
    ],
  },
  {
    name: 'Building Finishing',
    description:
      'High-bond polymer-modified tile adhesives and stain-resistant grouts for porcelain, natural stone, and submerged pools.',
    icon: 'grid',
    subcategories: [
      {
        name: 'Tiles Adhesives',
        description:
          'Slip-resistant C1/C2 cementitious adhesives for ceramic, porcelain, large-format slabs, and marble.',
        products: [
          {
            name: 'CreteFix Pro C2TE',
            description:
              'High-performance polymer-enriched cementitious tile adhesive with extended open time and zero vertical slip.',
            packaging: '20 kg Bag',
            features: [
              'Superior grip for large-format porcelain & granite tiles',
              'Zero vertical slip on interior and exterior wall facades',
              'Suitable for bathrooms, facades, and submerged pools',
            ],
            imageUrl: '/images/product-bag.jpg',
            isFeatured: true,
          },
          {
            name: 'CreteFix Stone & Marble',
            description:
              'White cement-based deformable adhesive engineered to prevent staining on translucent marble and natural stone.',
            packaging: '20 kg Bag',
            features: [
              'Bright white formula prevents dark bleed-through',
              'Accommodates substrate thermal movement without debonding',
              'Smooth creamy consistency for effortless troweling',
            ],
            imageUrl: '/images/product-bag.jpg',
          },
        ],
      },
      {
        name: 'Tile Grouts',
        description:
          'Water-repellent cementitious and stain-proof epoxy tile grouts for hygienic, color-consistent joints.',
        products: [
          {
            name: 'CreteGrout ColorSeal',
            description:
              'Fine-textured, fungal-resistant polymer-modified tile joint filler for joints from 1 mm to 8 mm.',
            packaging: '5 kg Bag / 20 kg Bag',
            features: [
              'Water-repellent and anti-efflorescence formulation',
              'Crack-free smooth finish in architectural shades',
              'Resists mold growth in kitchens and wet rooms',
            ],
            imageUrl: '/images/product-bag.jpg',
          },
        ],
      },
    ],
  },
  {
    name: 'Flooring',
    description:
      'Heavy-duty industrial polyurethane, epoxy, and metallic dry-shake flooring systems for factories, warehouses, and cleanrooms.',
    icon: 'layers',
    subcategories: [
      {
        name: 'Polyurethane Flooring',
        description:
          'Thermal-shock and chemical-resistant PU concrete screeds for food processing, cold storage, and pharma plants.',
        products: [
          {
            name: 'CreteFloor PU-HD',
            description:
              'Heavy-duty polyurethane cementitious screed engineered to withstand steam cleaning, thermal shock, and organic acids.',
            packaging: '28 kg 3-Part Kit',
            features: [
              'Handles temperatures from -40°C up to +120°C',
              'Hygienic matte anti-slip finish ideal for food & beverage plants',
              'Exceptional impact and heavy forklift abrasion resistance',
            ],
            imageUrl: '/images/product-pail.jpg',
          },
        ],
      },
      {
        name: 'Epoxy Flooring',
        description:
          'Self-leveling, high-gloss, and anti-static epoxy floor toppings for warehouses, hospitals, and showrooms.',
        products: [
          {
            name: 'CreteFloor EP-SL 2000',
            description:
              'Solvent-free, self-leveling two-component epoxy floor coating delivering a seamless, glossy, dust-free finish.',
            packaging: '25 kg Kit (Part A + B)',
            features: [
              'Seamless easy-to-clean hygienic industrial surface',
              'High mechanical abrasion & chemical spill resistance',
              'Available in industrial grey, safety green, and custom RAL colors',
            ],
            imageUrl: '/images/product-pail.jpg',
            isFeatured: true,
          },
        ],
      },
      {
        name: 'Resin / Cementitious Flooring',
        description:
          'Hybrid moisture-barrier underlayments and resin-cement toppings for damp concrete slabs.',
        products: [
          {
            name: 'CreteFloor Epocem Barrier',
            description:
              'Three-component epoxy-modified cementitious self-leveling temporary moisture barrier prior to resin flooring.',
            packaging: '25 kg Kit',
            features: [
              'Prevents osmotic blistering on green or damp concrete',
              'Rapid overcoating within 24 hours',
              'Excellent mechanical bond to wet concrete substrates',
            ],
            imageUrl: '/images/product-pail.jpg',
          },
        ],
      },
      {
        name: 'Cementitious Flooring',
        description:
          'Quartz/metallic dry-shake floor hardeners and self-leveling underlayments for industrial logistics halls.',
        products: [
          {
            name: 'CreteHard Quartz Top',
            description:
              'Pre-blended mineral quartz dry-shake surface hardener broadcast onto freshly floated concrete slabs.',
            packaging: '25 kg Bag',
            features: [
              'Doubles surface wear and forklift abrasion resistance',
              'Eliminates concrete dusting in high-traffic warehouses',
              'Dense monolithic bond directly into fresh concrete',
            ],
            imageUrl: '/images/product-bag.jpg',
          },
        ],
      },
      {
        name: 'Accessories',
        description:
          'Epoxy primers, quartz broadcast aggregates, coving mortars, and anti-slip additives for complete flooring systems.',
        products: [
          {
            name: 'CretePrime EP-100',
            description:
              'Low-viscosity penetrating two-component epoxy primer engineered to seal porous concrete before flooring installation.',
            packaging: '15 kg Kit (Part A + B)',
            features: [
              'Deep substrate penetration eliminates air pinholes',
              'Ensures maximum adhesion of epoxy & PU topcoats',
              'Solvent-free low-odor formulation for enclosed spaces',
            ],
            imageUrl: '/images/product-sealant.jpg',
          },
        ],
      },
    ],
  },
  {
    name: 'Sealing and Bonding',
    description:
      'High-movement polyurethane, silicone, hybrid sealants, and UL-grade firestop systems for buildings and civil infrastructure.',
    icon: 'shield',
    subcategories: [
      {
        name: 'Building Envelope Solutions',
        description:
          'Weatherproof facade, curtain wall, and expansion joint sealants engineered for extreme UV and thermal cycles.',
        products: [
          {
            name: 'CreteSeal Facade PU-25',
            description:
              'Low-modulus one-component polyurethane joint sealant for precast concrete panels, expansion joints, and window perimeters.',
            packaging: '600 ml Foil Sausage',
            features: [
              '±35% joint movement capability without tearing',
              'Bubble-free curing even in humid climates',
              'Excellent UV, weathering, and over-paintability',
            ],
            imageUrl: '/images/product-sealant.jpg',
            isFeatured: true,
          },
        ],
      },
      {
        name: 'Civil Engineering and Floor Joints',
        description:
          'Traffic-grade, chemical-resistant elastomeric sealants for concrete pavements, bridges, and warehouse saw-cut joints.',
        products: [
          {
            name: 'CreteSeal Traffic PU-40',
            description:
              'High-shore-hardness abrasion-resistant polyurethane sealant for heavy forklift floor joints and bridge decks.',
            packaging: '600 ml Foil Sausage',
            features: [
              'High tear resistance withstands heavy vehicular traffic',
              'Resists diesel, aviation fuels, and industrial cleaners',
              'Non-sagging thixotropic consistency for horizontal & vertical joints',
            ],
            imageUrl: '/images/product-sealant.jpg',
          },
        ],
      },
      {
        name: 'General Purpose Sealing and Gap Filling',
        description:
          'Neutral silicone, acrylic caulks, and expanding PU gap-filling foams for interior and exterior finishing.',
        products: [
          {
            name: 'CreteSeal Multi-Flex Hybrid',
            description:
              'Multi-purpose MS-polymer hybrid adhesive and sealant bonding concrete, aluminum, glass, wood, and PVC.',
            packaging: '300 ml Cartridge',
            features: [
              'Isocyanate-free and solvent-free low-VOC formula',
              'High initial grab adheres even on damp substrates',
              'Non-staining and permanently elastic indoor or outdoor',
            ],
            imageUrl: '/images/product-sealant.jpg',
          },
        ],
      },
      {
        name: 'Fire Stopping',
        description:
          'Intumescent acrylic sealants, fire-rated foams, and penetration barriers providing up to 4-hour fire compartmentation.',
        products: [
          {
            name: 'CreteFire Stop Intumescent',
            description:
              'Fire-rated intumescent acrylic sealant engineered to seal linear building joints and MEP service penetrations.',
            packaging: '310 ml Cartridge / 600 ml Sausage',
            features: [
              'Provides up to 4 hours of fire & smoke compartmentation',
              'Expands rapidly under heat to seal cable & pipe voids',
              'Halogen-free, acoustic-insulating, and easy to tool',
            ],
            imageUrl: '/images/product-sealant.jpg',
          },
        ],
      },
    ],
  },
];
