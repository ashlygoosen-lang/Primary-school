import { InfoPage } from '@/components/site/InfoPage'
import { PublicShell } from '@/components/site/PublicShell'

export default function PrincipalMessagePage() {
  return <PublicShell><InfoPage eyebrow="From our principal" title="Every child deserves the opportunity to shine." description="A message from Ms N. Mokoena, School Principal." sections={[
    { title: 'Welcome', text: 'It is my privilege to welcome you to Prestwich Street Primary School. Here, education is a shared journey. Our teachers bring expertise and care, our families bring trust and partnership, and our learners bring the curiosity and energy that make each day special.', icon: 'heart' },
    { title: 'Our promise', text: 'We will know your child, challenge them thoughtfully and support them consistently. We are committed to classrooms where learners feel safe to ask questions, try new things and grow from mistakes.', icon: 'shield' },
    { title: 'A connected community', text: 'We invite families to participate actively in school life. Together we build not only strong academic foundations, but responsible, empathetic young people ready for the world beyond our gates.', icon: 'users' },
    { title: 'Visit us', text: 'The best way to understand our school is to experience it. Please arrange a visit, meet our team and see our learners at work.', icon: 'map' },
  ]} /></PublicShell>
}
