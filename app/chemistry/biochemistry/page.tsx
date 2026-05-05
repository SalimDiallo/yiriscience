import ExperienceSectionPage, { Experience } from '@/components/ExperienceSectionPage';

const experiences: Experience[] = [
  {
    id: 'enzyme-kinetics',
    title: 'Cinétique Enzymatique',
    description: 'Modèle de Michaelis-Menten. Vmax, Km et représentation de Lineweaver-Burk. Inhibitions compétitive et non-compétitive.',
    path: '/chemistry/biochemistry/enzyme-kinetics',
    code: 'BIO·01',
    concepts: ['v = Vmax·[S]/(Km+[S])', 'Km', 'Inhibition'],
  },
  {
    id: 'protein-structure',
    title: 'Structure Protéique',
    description: 'Niveaux de structure : primaire, secondaire (hélices α, feuillets β), tertiaire et quaternaire.',
    path: '/chemistry/biochemistry/protein-structure',
    code: 'BIO·02',
    concepts: ['Liaison peptidique', 'Hélice α', 'Repliement'],
  },
];

export default function BiochemistryPage() {
  return (
    <ExperienceSectionPage
      breadcrumb={[
        { label: 'Yiri Science', href: '/' },
        { label: 'Chimie', href: '/chemistry' },
        { label: 'Biochimie' },
      ]}
      title="Biochimie"
      intro="Chimie du vivant. Macromolécules biologiques, métabolisme et catalyse enzymatique au cœur des processus cellulaires."
      experiences={experiences}
    />
  );
}
