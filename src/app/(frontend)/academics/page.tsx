import { InfoPage } from '@/components/site/InfoPage'
import { PublicShell } from '@/components/site/PublicShell'

export default function AcademicsPage() {
  return <PublicShell><InfoPage eyebrow="CAPS-aligned academics" title="Strong foundations. Lifelong curiosity." description="Our curriculum combines rigorous South African CAPS learning with creativity, collaboration, digital literacy and learner wellbeing." sections={[
    { title: 'Foundation Phase', text: 'Grade R to Grade 3 builds confident readers, writers, thinkers and problem-solvers through structured play and explicit teaching.', icon: 'heart', list: ['Home Language', 'First Additional Language', 'Mathematics', 'Life Skills'] },
    { title: 'Intermediate Phase', text: 'Grades 4 to 6 deepen subject knowledge while learners become more independent, organised and reflective.', icon: 'book', list: ['English and Afrikaans', 'Mathematics', 'Natural Sciences and Technology', 'Social Sciences', 'Life Skills'] },
    { title: 'Senior Primary', text: 'Grade 7 prepares learners for high school with specialist subjects, leadership opportunities and focused academic support.', icon: 'spark', list: ['Languages and Mathematics', 'Natural and Social Sciences', 'Technology', 'Economic & Management Sciences', 'Creative Arts and Life Orientation'] },
    { title: 'Assessment for growth', text: 'Continuous assessment, formal tasks and constructive feedback give teachers and families a clear view of each learner’s progress throughout the year.', icon: 'chart' },
  ]} /></PublicShell>
}
