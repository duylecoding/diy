import type { ShoppingItem, ToolItem } from '../types';

export const LIBRARY_DESK_SHOPPING: ShoppingItem[] = [
  // Phase 1
  { id: 'shop-2x6', phase: 1, aisle: 'Aisle 1 · Framing Lumber', name: '2×6 × 8 ft Untreated Kiln-Dried SPF', qty: '3 boards', estCost: '$24–$32' },
  { id: 'shop-2x4', phase: 1, aisle: 'Aisle 1 · Framing Lumber', name: '2×4 × 10 ft Untreated Kiln-Dried SPF', qty: '4 boards', estCost: '$24–$32' },
  { id: 'shop-baseboard', phase: 1, aisle: 'Aisle 3 · Moulding & Trim', name: '5 5/8" Primed Baseboard × 10 ft', qty: '1 board', estCost: '$22–$30' },
  { id: 'shop-shims', phase: 1, aisle: 'Aisle 5 · Hardware', name: 'Composite Shims (leveling wedges)', qty: '2 packs', estCost: '$12' },
  { id: 'shop-grk3', phase: 1, aisle: 'Aisle 5 · Hardware', name: 'GRK R4 #9 × 3" Star-Drive (T25, 100ct)', qty: '1 box', estCost: '$18' },

  // Phase 2
  { id: 'shop-cabs', phase: 2, aisle: 'Aisle 4 · Cabinets & Countertops', name: 'Hampton Bay 30"W × 24"H × 12"D Shaker Wall Cabinet', qty: '2 cabs', estCost: '$300–$380' },
  { id: 'shop-walnut', phase: 2, aisle: 'Aisle 4 · Cabinets & Countertops', name: 'Walnut Butcher Block (74" L × 25" D × 1.5")', qty: '1 slab', estCost: '$200–$280' },
  { id: 'shop-handy', phase: 2, aisle: 'Aisle 2 · Sheet Goods', name: '3/4" × 4\' × 4\' Birch Sanded Plywood Handy Panel', qty: '1 panel', estCost: '$38–$45' },
  { id: 'shop-foam', phase: 2, aisle: 'Aisle 2 · Sheet Goods', name: '2" × 4\' × 8\' Rigid Foam Insulation Board (cut table)', qty: '1 sheet', estCost: '$25' },
  { id: 'shop-hinge', phase: 2, aisle: 'Aisle 5 · Hardware', name: '48" or 60" Matte-Black Continuous Piano Hinge', qty: '1 hinge', estCost: '$18–$25' },
  { id: 'shop-tray', phase: 2, aisle: 'Aisle 5 · Hardware', name: 'Under-Desk Cable Management Tray', qty: '1 tray', estCost: '$20' },
  { id: 'shop-poly', phase: 2, aisle: 'Aisle 5 · Hardware', name: 'Wipe-On Polyurethane Satin (seal cut walnut edges)', qty: '1 can', estCost: '$12' },
  { id: 'shop-grk25', phase: 2, aisle: 'Aisle 5 · Hardware', name: 'GRK Cabinet #8 × 2½" Star-Drive (T15, 100ct)', qty: '1 box', estCost: '$16' },

  // Phase 3
  { id: 'shop-ply34', phase: 3, aisle: 'Aisle 2 · Sheet Goods', name: '3/4" × 4\' × 8\' Birch Sanded Plywood (Cabinet Grade)', qty: '4 sheets', estCost: '$280–$340' },
  { id: 'shop-ply14', phase: 3, aisle: 'Aisle 2 · Sheet Goods', name: '1/4" × 4\' × 8\' Birch/Hardwood Sanded Plywood', qty: '4 sheets', estCost: '$100–$125' },
  { id: 'shop-banding', phase: 3, aisle: 'Aisle 3 · Moulding & Trim', name: '3/4" × 250 ft Iron-On Birch Edge Banding', qty: '1 roll', estCost: '$25–$30' },
  { id: 'shop-grk125', phase: 3, aisle: 'Aisle 5 · Hardware', name: 'GRK #8 × 1¼" Pan/Cabinet Star-Drive (T15, 100ct)', qty: '2 boxes', estCost: '$28' },
  { id: 'shop-glue', phase: 3, aisle: 'Aisle 5 · Hardware', name: 'Titebond II Wood Glue (16 oz)', qty: '1 bottle', estCost: '$8' },

  // Phase 4
  { id: 'shop-1x2', phase: 4, aisle: 'Aisle 3 · Moulding & Trim', name: '1×2 × 8 ft Primed Poplar/Pine', qty: '12 boards', estCost: '$96–$120' },
  { id: 'shop-1x4', phase: 4, aisle: 'Aisle 3 · Moulding & Trim', name: '1×4 × 8 ft Primed Poplar/Pine', qty: '3 boards', estCost: '$35–$45' },
  { id: 'shop-1x6', phase: 4, aisle: 'Aisle 3 · Moulding & Trim', name: '1×6 × 8 ft Primed Poplar/Pine', qty: '2 boards', estCost: '$35–$45' },
  { id: 'shop-1x12', phase: 4, aisle: 'Aisle 3 · Moulding & Trim', name: '1×12 × 8 ft Primed MDF or Pine (Header)', qty: '2 boards', estCost: '$65–$85' },
  { id: 'shop-grk2', phase: 4, aisle: 'Aisle 5 · Hardware', name: 'GRK Trim/Finish #8 × 2" Star-Drive (T10, 100ct)', qty: '3 boxes', estCost: '$42' },

  // Phase 5
  { id: 'shop-primer', phase: 5, aisle: 'Sherwin-Williams', name: 'SW Extreme Bond Primer', qty: '1 gal', estCost: '$65–$85' },
  { id: 'shop-paint', phase: 5, aisle: 'Sherwin-Williams', name: 'SW Emerald Urethane Trim Enamel — Storm Cloud (SW 6249)', qty: '2 gal', estCost: '$160–$220' },
  { id: 'shop-roller', phase: 5, aisle: 'Sherwin-Williams', name: '4" Velour Mini-Roller Kit + 2" Angled Purdy Brush + Tape', qty: '1 kit', estCost: '$35' },
  { id: 'shop-caulk', phase: 5, aisle: 'Aisle 5 · Hardware', name: 'DAP Alex Flex Paintable Caulk + Caulk Gun', qty: '3 tubes', estCost: '$18' },
  { id: 'shop-filler', phase: 5, aisle: 'Aisle 5 · Hardware', name: 'DAP Wood Filler + 220-Grit Sanding Pads (oscillating multi-tool)', qty: '1 kit', estCost: '$14' },
  { id: 'shop-pulls', phase: 5, aisle: 'Aisle 5 · Hardware', name: 'Matte Black Cabinet Pulls (5" spacing)', qty: '4 pulls', estCost: '$18–$26' },
  { id: 'shop-stop', phase: 5, aisle: 'Aisle 5 · Hardware', name: 'Hinge-Pin Door Stop (right-side door)', qty: '1 stop', estCost: '$4' },
];

export const LIBRARY_DESK_TOOLS: ToolItem[] = [
  { id: 'tool-drill', phases: [1, 2, 3, 4, 5], name: 'DEWALT 20V Drill + Impact Driver + Driver Bits', owned: true },
  { id: 'tool-saw', phases: [1, 2, 3, 4], name: 'DEWALT 6-1/2" Circular Saw (DCS565B)', notes: 'Use DIY plywood saw guide for straight rips', owned: true },
  { id: 'tool-laser', phases: [1, 2, 3], name: 'Laser Level + Phone Level App', notes: 'Shoots dead-level line across 125" wall', owned: true },
  { id: 'tool-stud', phases: [1, 3, 4], name: 'Stud Finder + Painter\'s Tape', owned: true },
  { id: 'tool-clamps', phases: [2, 3, 4], name: 'DEWALT 6-Piece Trigger Clamp Set + 7" Quick Square', owned: true },
  { id: 'tool-iron', phases: [3], name: 'Household Iron + Utility Knife', notes: 'For applying & trimming birch edge banding', owned: true },
  { id: 'tool-ladder', phases: [3, 4, 5], name: 'Step Ladder', notes: 'Needed for 96" upper boxes & 1×12 ceiling header', owned: true },
  { id: 'tool-countersink', phases: [1, 2, 3, 4], name: '#8 Countersink Drill Bit', notes: 'Pre-drill trim & shelf screws so birch never splits', owned: true },
  { id: 'tool-multitool', phases: [5], name: 'Oscillating Multi-Tool + 220-Grit Sanding Pads', notes: 'Sand wood-filled trim screw holes & alcove seam dead-flat', owned: true },
  { id: 'tool-horses', phases: [2, 5], name: '2 Folding Sawhorses (Optional)', notes: 'Paint cabinet doors flat on sawhorses', owned: false },
];
