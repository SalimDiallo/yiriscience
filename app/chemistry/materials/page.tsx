import ExperienceSectionPage, { Experience } from '@/components/ExperienceSectionPage';

const experiences: Experience[] = [
  {
    id: 'crystallography',
    title: 'Cristallographie',
    description: 'Mailles cubiques (CC, CFC) et hexagonale compacte. Compacité, coordinence et sites interstitiels en 3D.',
    path: '/chemistry/materials/crystallography',
    code: 'MAT·01',
    concepts: ['Maille CFC', 'Compacité', 'Sites octaédriques'],
  },
  {
    id: 'phase-diagrams',
    title: 'Diagrammes de Phase',
    description: 'Diagrammes binaires : solidus, liquidus, eutectique. Règle des leviers et fractions de phases.',
    path: '/chemistry/materials/phase-diagrams',
    code: 'MAT·02',
    concepts: ['Liquidus', 'Eutectique', 'Règle des leviers'],
  },
];

export default function MaterialsSciencePage() {
  return (
    <ExperienceSectionPage
      breadcrumb={[
        { label: 'Yiri Science', href: '/' },
        { label: 'Chimie', href: '/chemistry' },
        { label: 'Matériaux' },
      ]}
      title="Science des Matériaux"
      intro="Structure et propriétés des solides. De l'organisation cristalline aux alliages en passant par les transitions de phase."
      experiences={experiences}
    />
  );
}
