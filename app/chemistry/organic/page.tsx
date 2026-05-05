import ExperienceSectionPage, { Experience } from '@/components/ExperienceSectionPage';

const experiences: Experience[] = [
  {
    id: 'stereochemistry',
    title: 'Isomérie & Stéréochimie',
    description: 'Énantiomères, diastéréomères et configurations R/S. Visualisation 3D des projections de Fischer et Newman.',
    path: '/chemistry/organic/stereochemistry',
    code: 'ORG·01',
    concepts: ['Chiralité', 'Configuration R/S', 'Énantiomères'],
  },
  {
    id: 'sn-mechanisms',
    title: 'Mécanismes SN1 / SN2',
    description: 'Substitution nucléophile : cinétique d\'ordre 1 vs 2, état de transition, effets stériques et électroniques.',
    path: '/chemistry/organic/sn-mechanisms',
    code: 'ORG·02',
    concepts: ['Nucléophile', 'État de transition', 'v = k[R-X][Nu]'],
  },
];

export default function OrganicChemistryPage() {
  return (
    <ExperienceSectionPage
      breadcrumb={[
        { label: 'Yiri Science', href: '/' },
        { label: 'Chimie', href: '/chemistry' },
        { label: 'Organique' },
      ]}
      title="Chimie Organique"
      intro="Étude des composés du carbone : structures, isomérie et mécanismes réactionnels qui régissent la chimie du vivant."
      experiences={experiences}
    />
  );
}
