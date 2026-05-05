import ExperienceSectionPage, { Experience } from '@/components/ExperienceSectionPage';

const experiences: Experience[] = [
  {
    id: 'titration',
    title: 'Titrage Acide-Base',
    description: 'Courbes de pH lors d\'un titrage. Identification du point d\'équivalence et choix de l\'indicateur coloré.',
    path: '/chemistry/analytical/titration',
    code: 'ANA·01',
    concepts: ['pH = -log[H₃O⁺]', 'pKa', 'Point d\'équivalence'],
  },
  {
    id: 'spectrophotometry',
    title: 'Spectrophotométrie',
    description: 'Loi de Beer-Lambert : absorbance et concentration. Détermination expérimentale d\'une concentration inconnue.',
    path: '/chemistry/analytical/spectrophotometry',
    code: 'ANA·02',
    concepts: ['A = ε·l·c', 'λₘₐₓ', 'Coefficient ε'],
  },
];

export default function AnalyticalChemistryPage() {
  return (
    <ExperienceSectionPage
      breadcrumb={[
        { label: 'Yiri Science', href: '/' },
        { label: 'Chimie', href: '/chemistry' },
        { label: 'Analytique' },
      ]}
      title="Chimie Analytique"
      intro="Méthodes d'identification et de quantification de la matière. Du dosage classique aux techniques spectroscopiques."
      experiences={experiences}
    />
  );
}
