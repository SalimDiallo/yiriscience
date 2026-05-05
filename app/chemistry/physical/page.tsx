import ExperienceSectionPage, { Experience } from '@/components/ExperienceSectionPage';

const experiences: Experience[] = [
  {
    id: 'kinetics',
    title: 'Cinétique Chimique',
    description: 'Vitesse de réaction, ordres et loi d\'Arrhenius. Effet de la température et de la concentration.',
    path: '/chemistry/physical/kinetics',
    code: 'PHY·01',
    concepts: ['v = k·[A]ⁿ', 'k = A·e^(-Eₐ/RT)', 'Ordre de réaction'],
  },
  {
    id: 'equilibrium',
    title: 'Équilibre Chimique',
    description: 'Loi d\'action de masse, constante Kc et principe de Le Chatelier. Déplacement d\'équilibre.',
    path: '/chemistry/physical/equilibrium',
    code: 'PHY·02',
    concepts: ['Kc = [C]ᶜ[D]ᵈ / [A]ᵃ[B]ᵇ', 'Le Chatelier', 'Quotient Q'],
  },
];

export default function PhysicalChemistryPage() {
  return (
    <ExperienceSectionPage
      breadcrumb={[
        { label: 'Yiri Science', href: '/' },
        { label: 'Chimie', href: '/chemistry' },
        { label: 'Physique' },
      ]}
      title="Chimie Physique"
      intro="Thermodynamique, cinétique et équilibres. Les lois quantitatives qui gouvernent les transformations chimiques."
      experiences={experiences}
    />
  );
}
