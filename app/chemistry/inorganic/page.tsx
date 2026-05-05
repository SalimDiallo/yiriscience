import ExperienceSectionPage, { Experience } from '@/components/ExperienceSectionPage';

const experiences: Experience[] = [
  {
    id: 'periodic-table',
    title: 'Tableau Périodique Interactif',
    description: 'Explorez les tendances : rayon atomique, électronégativité, énergie d\'ionisation et affinité électronique.',
    path: '/chemistry/inorganic/periodic-table',
    code: 'INO·01',
    concepts: ['Z, A', 'Électronégativité', 'Tendances périodiques'],
  },
  {
    id: 'vsepr',
    title: 'Géométrie VSEPR',
    description: 'Théorie de la répulsion des paires électroniques de valence. Prédiction des géométries moléculaires en 3D.',
    path: '/chemistry/inorganic/vsepr',
    code: 'INO·02',
    concepts: ['AXₙEₘ', 'Hybridation sp³', 'Angles de liaison'],
  },
];

export default function InorganicChemistryPage() {
  return (
    <ExperienceSectionPage
      breadcrumb={[
        { label: 'Yiri Science', href: '/' },
        { label: 'Chimie', href: '/chemistry' },
        { label: 'Inorganique' },
      ]}
      title="Chimie Inorganique"
      intro="Étude des éléments et de leurs composés non-carbonés. Structures, liaisons et propriétés de la matière minérale."
      experiences={experiences}
    />
  );
}
