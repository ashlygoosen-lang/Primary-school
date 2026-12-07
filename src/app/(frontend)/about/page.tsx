import { InfoPage } from '@/components/site/InfoPage'
import { PublicShell } from '@/components/site/PublicShell'

export default function AboutPage() {
  return <PublicShell><InfoPage eyebrow="About Prestwich Street" title="Rooted in community. Ready for tomorrow." description="A proudly South African primary school where strong values, excellent teaching and a caring community help every learner thrive." sections={[
    { title: 'Who we are', text: 'Prestwich Street Primary serves learners from Grade R to Grade 7 in a welcoming, inclusive environment. Our school brings families, educators and community partners together around one purpose: helping children flourish.', icon: 'users' },
    { title: 'Our vision', text: 'To be a leading primary school that develops confident, compassionate and capable young South Africans who are ready to shape a better future.', icon: 'spark' },
    { title: 'Our mission', text: 'We provide quality CAPS-aligned education, nurture the whole child and create opportunities for every learner to discover their strengths.', icon: 'book', list: ['High expectations with personalised support', 'Safe, respectful and inclusive classrooms', 'Partnership between school and home', 'Learning enriched by sport, culture and technology'] },
    { title: 'Our facilities', text: 'Bright classrooms, a modern media centre, computer lab, Foundation Phase play areas, sports fields, a multipurpose hall and safe outdoor learning spaces support a rich school experience.', icon: 'home' },
  ]} /></PublicShell>
}
