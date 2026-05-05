// Données du tableau périodique
// Sources : valeurs courantes (Pauling pour EN, rayon covalent pour radius en pm, IE1 en kJ/mol)
// Catégories : alkali, alkaline, transition, post-transition, metalloid, nonmetal, halogen, noble, lanthanide, actinide

export type Category =
  | 'alkali'
  | 'alkaline'
  | 'transition'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble'
  | 'lanthanide'
  | 'actinide';

export type Element = {
  Z: number;
  sym: string;
  name: string;
  mass: number;
  period: number;
  group: number; // 1-18, ou 0 pour lanthanides/actinides
  category: Category;
  EN: number | null; // Pauling
  radius: number | null; // covalent, pm
  IE: number | null; // 1ʳᵉ énergie d'ionisation, kJ/mol
};

export const CATEGORY_LABELS: Record<Category, string> = {
  alkali: 'Alcalins',
  alkaline: 'Alcalino-terreux',
  transition: 'Métaux de transition',
  'post-transition': 'Métaux pauvres',
  metalloid: 'Métalloïdes',
  nonmetal: 'Non-métaux',
  halogen: 'Halogènes',
  noble: 'Gaz nobles',
  lanthanide: 'Lanthanides',
  actinide: 'Actinides',
};

export const CATEGORY_COLORS: Record<Category, string> = {
  alkali: '#fca5a5',
  alkaline: '#fcd34d',
  transition: '#fde68a',
  'post-transition': '#a5f3fc',
  metalloid: '#86efac',
  nonmetal: '#a7f3d0',
  halogen: '#bef264',
  noble: '#c4b5fd',
  lanthanide: '#fbcfe8',
  actinide: '#f5d0fe',
};

export const ELEMENTS: Element[] = [
  { Z: 1, sym: 'H', name: 'Hydrogène', mass: 1.008, period: 1, group: 1, category: 'nonmetal', EN: 2.20, radius: 31, IE: 1312 },
  { Z: 2, sym: 'He', name: 'Hélium', mass: 4.003, period: 1, group: 18, category: 'noble', EN: null, radius: 28, IE: 2372 },
  { Z: 3, sym: 'Li', name: 'Lithium', mass: 6.94, period: 2, group: 1, category: 'alkali', EN: 0.98, radius: 128, IE: 520 },
  { Z: 4, sym: 'Be', name: 'Béryllium', mass: 9.012, period: 2, group: 2, category: 'alkaline', EN: 1.57, radius: 96, IE: 899 },
  { Z: 5, sym: 'B', name: 'Bore', mass: 10.81, period: 2, group: 13, category: 'metalloid', EN: 2.04, radius: 84, IE: 801 },
  { Z: 6, sym: 'C', name: 'Carbone', mass: 12.01, period: 2, group: 14, category: 'nonmetal', EN: 2.55, radius: 76, IE: 1086 },
  { Z: 7, sym: 'N', name: 'Azote', mass: 14.01, period: 2, group: 15, category: 'nonmetal', EN: 3.04, radius: 71, IE: 1402 },
  { Z: 8, sym: 'O', name: 'Oxygène', mass: 16.00, period: 2, group: 16, category: 'nonmetal', EN: 3.44, radius: 66, IE: 1314 },
  { Z: 9, sym: 'F', name: 'Fluor', mass: 19.00, period: 2, group: 17, category: 'halogen', EN: 3.98, radius: 57, IE: 1681 },
  { Z: 10, sym: 'Ne', name: 'Néon', mass: 20.18, period: 2, group: 18, category: 'noble', EN: null, radius: 58, IE: 2081 },
  { Z: 11, sym: 'Na', name: 'Sodium', mass: 22.99, period: 3, group: 1, category: 'alkali', EN: 0.93, radius: 166, IE: 496 },
  { Z: 12, sym: 'Mg', name: 'Magnésium', mass: 24.31, period: 3, group: 2, category: 'alkaline', EN: 1.31, radius: 141, IE: 738 },
  { Z: 13, sym: 'Al', name: 'Aluminium', mass: 26.98, period: 3, group: 13, category: 'post-transition', EN: 1.61, radius: 121, IE: 578 },
  { Z: 14, sym: 'Si', name: 'Silicium', mass: 28.09, period: 3, group: 14, category: 'metalloid', EN: 1.90, radius: 111, IE: 786 },
  { Z: 15, sym: 'P', name: 'Phosphore', mass: 30.97, period: 3, group: 15, category: 'nonmetal', EN: 2.19, radius: 107, IE: 1012 },
  { Z: 16, sym: 'S', name: 'Soufre', mass: 32.07, period: 3, group: 16, category: 'nonmetal', EN: 2.58, radius: 105, IE: 1000 },
  { Z: 17, sym: 'Cl', name: 'Chlore', mass: 35.45, period: 3, group: 17, category: 'halogen', EN: 3.16, radius: 102, IE: 1251 },
  { Z: 18, sym: 'Ar', name: 'Argon', mass: 39.95, period: 3, group: 18, category: 'noble', EN: null, radius: 106, IE: 1521 },
  { Z: 19, sym: 'K', name: 'Potassium', mass: 39.10, period: 4, group: 1, category: 'alkali', EN: 0.82, radius: 203, IE: 419 },
  { Z: 20, sym: 'Ca', name: 'Calcium', mass: 40.08, period: 4, group: 2, category: 'alkaline', EN: 1.00, radius: 176, IE: 590 },
  { Z: 21, sym: 'Sc', name: 'Scandium', mass: 44.96, period: 4, group: 3, category: 'transition', EN: 1.36, radius: 170, IE: 633 },
  { Z: 22, sym: 'Ti', name: 'Titane', mass: 47.87, period: 4, group: 4, category: 'transition', EN: 1.54, radius: 160, IE: 658 },
  { Z: 23, sym: 'V', name: 'Vanadium', mass: 50.94, period: 4, group: 5, category: 'transition', EN: 1.63, radius: 153, IE: 651 },
  { Z: 24, sym: 'Cr', name: 'Chrome', mass: 52.00, period: 4, group: 6, category: 'transition', EN: 1.66, radius: 139, IE: 653 },
  { Z: 25, sym: 'Mn', name: 'Manganèse', mass: 54.94, period: 4, group: 7, category: 'transition', EN: 1.55, radius: 139, IE: 717 },
  { Z: 26, sym: 'Fe', name: 'Fer', mass: 55.85, period: 4, group: 8, category: 'transition', EN: 1.83, radius: 132, IE: 762 },
  { Z: 27, sym: 'Co', name: 'Cobalt', mass: 58.93, period: 4, group: 9, category: 'transition', EN: 1.88, radius: 126, IE: 760 },
  { Z: 28, sym: 'Ni', name: 'Nickel', mass: 58.69, period: 4, group: 10, category: 'transition', EN: 1.91, radius: 124, IE: 737 },
  { Z: 29, sym: 'Cu', name: 'Cuivre', mass: 63.55, period: 4, group: 11, category: 'transition', EN: 1.90, radius: 132, IE: 745 },
  { Z: 30, sym: 'Zn', name: 'Zinc', mass: 65.38, period: 4, group: 12, category: 'transition', EN: 1.65, radius: 122, IE: 906 },
  { Z: 31, sym: 'Ga', name: 'Gallium', mass: 69.72, period: 4, group: 13, category: 'post-transition', EN: 1.81, radius: 122, IE: 579 },
  { Z: 32, sym: 'Ge', name: 'Germanium', mass: 72.63, period: 4, group: 14, category: 'metalloid', EN: 2.01, radius: 120, IE: 762 },
  { Z: 33, sym: 'As', name: 'Arsenic', mass: 74.92, period: 4, group: 15, category: 'metalloid', EN: 2.18, radius: 119, IE: 947 },
  { Z: 34, sym: 'Se', name: 'Sélénium', mass: 78.97, period: 4, group: 16, category: 'nonmetal', EN: 2.55, radius: 120, IE: 941 },
  { Z: 35, sym: 'Br', name: 'Brome', mass: 79.90, period: 4, group: 17, category: 'halogen', EN: 2.96, radius: 120, IE: 1140 },
  { Z: 36, sym: 'Kr', name: 'Krypton', mass: 83.80, period: 4, group: 18, category: 'noble', EN: 3.00, radius: 116, IE: 1351 },
  { Z: 37, sym: 'Rb', name: 'Rubidium', mass: 85.47, period: 5, group: 1, category: 'alkali', EN: 0.82, radius: 220, IE: 403 },
  { Z: 38, sym: 'Sr', name: 'Strontium', mass: 87.62, period: 5, group: 2, category: 'alkaline', EN: 0.95, radius: 195, IE: 549 },
  { Z: 39, sym: 'Y', name: 'Yttrium', mass: 88.91, period: 5, group: 3, category: 'transition', EN: 1.22, radius: 190, IE: 600 },
  { Z: 40, sym: 'Zr', name: 'Zirconium', mass: 91.22, period: 5, group: 4, category: 'transition', EN: 1.33, radius: 175, IE: 640 },
  { Z: 41, sym: 'Nb', name: 'Niobium', mass: 92.91, period: 5, group: 5, category: 'transition', EN: 1.6, radius: 164, IE: 652 },
  { Z: 42, sym: 'Mo', name: 'Molybdène', mass: 95.95, period: 5, group: 6, category: 'transition', EN: 2.16, radius: 154, IE: 684 },
  { Z: 43, sym: 'Tc', name: 'Technétium', mass: 98, period: 5, group: 7, category: 'transition', EN: 1.9, radius: 147, IE: 702 },
  { Z: 44, sym: 'Ru', name: 'Ruthénium', mass: 101.07, period: 5, group: 8, category: 'transition', EN: 2.2, radius: 146, IE: 710 },
  { Z: 45, sym: 'Rh', name: 'Rhodium', mass: 102.91, period: 5, group: 9, category: 'transition', EN: 2.28, radius: 142, IE: 720 },
  { Z: 46, sym: 'Pd', name: 'Palladium', mass: 106.42, period: 5, group: 10, category: 'transition', EN: 2.20, radius: 139, IE: 804 },
  { Z: 47, sym: 'Ag', name: 'Argent', mass: 107.87, period: 5, group: 11, category: 'transition', EN: 1.93, radius: 145, IE: 731 },
  { Z: 48, sym: 'Cd', name: 'Cadmium', mass: 112.41, period: 5, group: 12, category: 'transition', EN: 1.69, radius: 144, IE: 868 },
  { Z: 49, sym: 'In', name: 'Indium', mass: 114.82, period: 5, group: 13, category: 'post-transition', EN: 1.78, radius: 142, IE: 558 },
  { Z: 50, sym: 'Sn', name: 'Étain', mass: 118.71, period: 5, group: 14, category: 'post-transition', EN: 1.96, radius: 139, IE: 709 },
  { Z: 51, sym: 'Sb', name: 'Antimoine', mass: 121.76, period: 5, group: 15, category: 'metalloid', EN: 2.05, radius: 139, IE: 834 },
  { Z: 52, sym: 'Te', name: 'Tellure', mass: 127.60, period: 5, group: 16, category: 'metalloid', EN: 2.1, radius: 138, IE: 869 },
  { Z: 53, sym: 'I', name: 'Iode', mass: 126.90, period: 5, group: 17, category: 'halogen', EN: 2.66, radius: 139, IE: 1008 },
  { Z: 54, sym: 'Xe', name: 'Xénon', mass: 131.29, period: 5, group: 18, category: 'noble', EN: 2.6, radius: 140, IE: 1170 },
  { Z: 55, sym: 'Cs', name: 'Césium', mass: 132.91, period: 6, group: 1, category: 'alkali', EN: 0.79, radius: 244, IE: 376 },
  { Z: 56, sym: 'Ba', name: 'Baryum', mass: 137.33, period: 6, group: 2, category: 'alkaline', EN: 0.89, radius: 215, IE: 503 },
  { Z: 57, sym: 'La', name: 'Lanthane', mass: 138.91, period: 6, group: 0, category: 'lanthanide', EN: 1.10, radius: 207, IE: 538 },
  { Z: 58, sym: 'Ce', name: 'Cérium', mass: 140.12, period: 6, group: 0, category: 'lanthanide', EN: 1.12, radius: 204, IE: 534 },
  { Z: 59, sym: 'Pr', name: 'Praséodyme', mass: 140.91, period: 6, group: 0, category: 'lanthanide', EN: 1.13, radius: 203, IE: 527 },
  { Z: 60, sym: 'Nd', name: 'Néodyme', mass: 144.24, period: 6, group: 0, category: 'lanthanide', EN: 1.14, radius: 201, IE: 533 },
  { Z: 61, sym: 'Pm', name: 'Prométhium', mass: 145, period: 6, group: 0, category: 'lanthanide', EN: 1.13, radius: 199, IE: 540 },
  { Z: 62, sym: 'Sm', name: 'Samarium', mass: 150.36, period: 6, group: 0, category: 'lanthanide', EN: 1.17, radius: 198, IE: 545 },
  { Z: 63, sym: 'Eu', name: 'Europium', mass: 151.96, period: 6, group: 0, category: 'lanthanide', EN: 1.2, radius: 198, IE: 547 },
  { Z: 64, sym: 'Gd', name: 'Gadolinium', mass: 157.25, period: 6, group: 0, category: 'lanthanide', EN: 1.20, radius: 196, IE: 593 },
  { Z: 65, sym: 'Tb', name: 'Terbium', mass: 158.93, period: 6, group: 0, category: 'lanthanide', EN: 1.2, radius: 194, IE: 566 },
  { Z: 66, sym: 'Dy', name: 'Dysprosium', mass: 162.50, period: 6, group: 0, category: 'lanthanide', EN: 1.22, radius: 192, IE: 573 },
  { Z: 67, sym: 'Ho', name: 'Holmium', mass: 164.93, period: 6, group: 0, category: 'lanthanide', EN: 1.23, radius: 192, IE: 581 },
  { Z: 68, sym: 'Er', name: 'Erbium', mass: 167.26, period: 6, group: 0, category: 'lanthanide', EN: 1.24, radius: 189, IE: 589 },
  { Z: 69, sym: 'Tm', name: 'Thulium', mass: 168.93, period: 6, group: 0, category: 'lanthanide', EN: 1.25, radius: 190, IE: 597 },
  { Z: 70, sym: 'Yb', name: 'Ytterbium', mass: 173.05, period: 6, group: 0, category: 'lanthanide', EN: 1.1, radius: 187, IE: 603 },
  { Z: 71, sym: 'Lu', name: 'Lutécium', mass: 174.97, period: 6, group: 3, category: 'lanthanide', EN: 1.27, radius: 187, IE: 524 },
  { Z: 72, sym: 'Hf', name: 'Hafnium', mass: 178.49, period: 6, group: 4, category: 'transition', EN: 1.3, radius: 175, IE: 659 },
  { Z: 73, sym: 'Ta', name: 'Tantale', mass: 180.95, period: 6, group: 5, category: 'transition', EN: 1.5, radius: 170, IE: 761 },
  { Z: 74, sym: 'W', name: 'Tungstène', mass: 183.84, period: 6, group: 6, category: 'transition', EN: 2.36, radius: 162, IE: 770 },
  { Z: 75, sym: 'Re', name: 'Rhénium', mass: 186.21, period: 6, group: 7, category: 'transition', EN: 1.9, radius: 151, IE: 760 },
  { Z: 76, sym: 'Os', name: 'Osmium', mass: 190.23, period: 6, group: 8, category: 'transition', EN: 2.2, radius: 144, IE: 840 },
  { Z: 77, sym: 'Ir', name: 'Iridium', mass: 192.22, period: 6, group: 9, category: 'transition', EN: 2.20, radius: 141, IE: 880 },
  { Z: 78, sym: 'Pt', name: 'Platine', mass: 195.08, period: 6, group: 10, category: 'transition', EN: 2.28, radius: 136, IE: 870 },
  { Z: 79, sym: 'Au', name: 'Or', mass: 196.97, period: 6, group: 11, category: 'transition', EN: 2.54, radius: 136, IE: 890 },
  { Z: 80, sym: 'Hg', name: 'Mercure', mass: 200.59, period: 6, group: 12, category: 'transition', EN: 2.00, radius: 132, IE: 1007 },
  { Z: 81, sym: 'Tl', name: 'Thallium', mass: 204.38, period: 6, group: 13, category: 'post-transition', EN: 1.62, radius: 145, IE: 589 },
  { Z: 82, sym: 'Pb', name: 'Plomb', mass: 207.2, period: 6, group: 14, category: 'post-transition', EN: 2.33, radius: 146, IE: 716 },
  { Z: 83, sym: 'Bi', name: 'Bismuth', mass: 208.98, period: 6, group: 15, category: 'post-transition', EN: 2.02, radius: 148, IE: 703 },
  { Z: 84, sym: 'Po', name: 'Polonium', mass: 209, period: 6, group: 16, category: 'metalloid', EN: 2.0, radius: 140, IE: 812 },
  { Z: 85, sym: 'At', name: 'Astate', mass: 210, period: 6, group: 17, category: 'halogen', EN: 2.2, radius: 150, IE: 920 },
  { Z: 86, sym: 'Rn', name: 'Radon', mass: 222, period: 6, group: 18, category: 'noble', EN: 2.2, radius: 150, IE: 1037 },
  { Z: 87, sym: 'Fr', name: 'Francium', mass: 223, period: 7, group: 1, category: 'alkali', EN: 0.7, radius: 260, IE: 380 },
  { Z: 88, sym: 'Ra', name: 'Radium', mass: 226, period: 7, group: 2, category: 'alkaline', EN: 0.9, radius: 221, IE: 509 },
  { Z: 89, sym: 'Ac', name: 'Actinium', mass: 227, period: 7, group: 0, category: 'actinide', EN: 1.1, radius: 215, IE: 499 },
  { Z: 90, sym: 'Th', name: 'Thorium', mass: 232.04, period: 7, group: 0, category: 'actinide', EN: 1.3, radius: 206, IE: 587 },
  { Z: 91, sym: 'Pa', name: 'Protactinium', mass: 231.04, period: 7, group: 0, category: 'actinide', EN: 1.5, radius: 200, IE: 568 },
  { Z: 92, sym: 'U', name: 'Uranium', mass: 238.03, period: 7, group: 0, category: 'actinide', EN: 1.38, radius: 196, IE: 597 },
  { Z: 93, sym: 'Np', name: 'Neptunium', mass: 237, period: 7, group: 0, category: 'actinide', EN: 1.36, radius: 190, IE: 604 },
  { Z: 94, sym: 'Pu', name: 'Plutonium', mass: 244, period: 7, group: 0, category: 'actinide', EN: 1.28, radius: 187, IE: 584 },
  { Z: 95, sym: 'Am', name: 'Américium', mass: 243, period: 7, group: 0, category: 'actinide', EN: 1.13, radius: 180, IE: 578 },
  { Z: 96, sym: 'Cm', name: 'Curium', mass: 247, period: 7, group: 0, category: 'actinide', EN: 1.28, radius: 169, IE: 581 },
  { Z: 97, sym: 'Bk', name: 'Berkélium', mass: 247, period: 7, group: 0, category: 'actinide', EN: 1.3, radius: 168, IE: 601 },
  { Z: 98, sym: 'Cf', name: 'Californium', mass: 251, period: 7, group: 0, category: 'actinide', EN: 1.3, radius: 168, IE: 608 },
  { Z: 99, sym: 'Es', name: 'Einsteinium', mass: 252, period: 7, group: 0, category: 'actinide', EN: 1.3, radius: 165, IE: 619 },
  { Z: 100, sym: 'Fm', name: 'Fermium', mass: 257, period: 7, group: 0, category: 'actinide', EN: 1.3, radius: 167, IE: 627 },
  { Z: 101, sym: 'Md', name: 'Mendélévium', mass: 258, period: 7, group: 0, category: 'actinide', EN: 1.3, radius: 173, IE: 635 },
  { Z: 102, sym: 'No', name: 'Nobélium', mass: 259, period: 7, group: 0, category: 'actinide', EN: 1.3, radius: 176, IE: 642 },
  { Z: 103, sym: 'Lr', name: 'Lawrencium', mass: 262, period: 7, group: 3, category: 'actinide', EN: 1.3, radius: 161, IE: 470 },
  { Z: 104, sym: 'Rf', name: 'Rutherfordium', mass: 267, period: 7, group: 4, category: 'transition', EN: null, radius: 157, IE: 580 },
  { Z: 105, sym: 'Db', name: 'Dubnium', mass: 270, period: 7, group: 5, category: 'transition', EN: null, radius: 149, IE: 665 },
  { Z: 106, sym: 'Sg', name: 'Seaborgium', mass: 271, period: 7, group: 6, category: 'transition', EN: null, radius: 143, IE: 757 },
  { Z: 107, sym: 'Bh', name: 'Bohrium', mass: 270, period: 7, group: 7, category: 'transition', EN: null, radius: 141, IE: 740 },
  { Z: 108, sym: 'Hs', name: 'Hassium', mass: 277, period: 7, group: 8, category: 'transition', EN: null, radius: 134, IE: 730 },
  { Z: 109, sym: 'Mt', name: 'Meitnérium', mass: 276, period: 7, group: 9, category: 'transition', EN: null, radius: 129, IE: 800 },
  { Z: 110, sym: 'Ds', name: 'Darmstadtium', mass: 281, period: 7, group: 10, category: 'transition', EN: null, radius: 128, IE: 960 },
  { Z: 111, sym: 'Rg', name: 'Roentgenium', mass: 280, period: 7, group: 11, category: 'transition', EN: null, radius: 121, IE: 1020 },
  { Z: 112, sym: 'Cn', name: 'Copernicium', mass: 285, period: 7, group: 12, category: 'transition', EN: null, radius: 122, IE: 1155 },
  { Z: 113, sym: 'Nh', name: 'Nihonium', mass: 286, period: 7, group: 13, category: 'post-transition', EN: null, radius: 136, IE: 707 },
  { Z: 114, sym: 'Fl', name: 'Flérovium', mass: 289, period: 7, group: 14, category: 'post-transition', EN: null, radius: 143, IE: 832 },
  { Z: 115, sym: 'Mc', name: 'Moscovium', mass: 289, period: 7, group: 15, category: 'post-transition', EN: null, radius: 162, IE: 539 },
  { Z: 116, sym: 'Lv', name: 'Livermorium', mass: 293, period: 7, group: 16, category: 'post-transition', EN: null, radius: 175, IE: 663 },
  { Z: 117, sym: 'Ts', name: 'Tennesse', mass: 294, period: 7, group: 17, category: 'halogen', EN: null, radius: 165, IE: 736 },
  { Z: 118, sym: 'Og', name: 'Oganesson', mass: 294, period: 7, group: 18, category: 'noble', EN: null, radius: 157, IE: 839 },
];

// Position dans la grille (row, col 1-indexed sur 18 colonnes + 2 lignes pour lanthanides/actinides)
export function gridPos(el: Element): { row: number; col: number } | null {
  // Lanthanides Z=57-71 → ligne 9, col 3-17
  if (el.category === 'lanthanide' && el.Z !== 71) {
    return { row: 9, col: 3 + (el.Z - 57) };
  }
  // Actinides Z=89-103 → ligne 10
  if (el.category === 'actinide' && el.Z !== 103) {
    return { row: 10, col: 3 + (el.Z - 89) };
  }
  if (el.group >= 1 && el.group <= 18) {
    return { row: el.period, col: el.group };
  }
  return null;
}
