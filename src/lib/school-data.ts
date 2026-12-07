export const gradeData = [
  { slug: 'grade-r', name: 'Grade R', phase: 'Foundation Phase', ages: '5–6 years', subjects: ['Home Language', 'First Additional Language', 'Mathematics', 'Life Skills'] },
  { slug: 'grade-1', name: 'Grade 1', phase: 'Foundation Phase', ages: '6–7 years', subjects: ['Home Language', 'First Additional Language', 'Mathematics', 'Life Skills'] },
  { slug: 'grade-2', name: 'Grade 2', phase: 'Foundation Phase', ages: '7–8 years', subjects: ['Home Language', 'First Additional Language', 'Mathematics', 'Life Skills'] },
  { slug: 'grade-3', name: 'Grade 3', phase: 'Foundation Phase', ages: '8–9 years', subjects: ['Home Language', 'First Additional Language', 'Mathematics', 'Life Skills'] },
  { slug: 'grade-4', name: 'Grade 4', phase: 'Intermediate Phase', ages: '9–10 years', subjects: ['English', 'Afrikaans', 'Mathematics', 'Natural Sciences', 'Social Sciences', 'Life Skills'] },
  { slug: 'grade-5', name: 'Grade 5', phase: 'Intermediate Phase', ages: '10–11 years', subjects: ['English', 'Afrikaans', 'Mathematics', 'Natural Sciences', 'Social Sciences', 'Life Skills'] },
  { slug: 'grade-6', name: 'Grade 6', phase: 'Intermediate Phase', ages: '11–12 years', subjects: ['English', 'Afrikaans', 'Mathematics', 'Natural Sciences', 'Social Sciences', 'Life Skills'] },
  { slug: 'grade-7', name: 'Grade 7', phase: 'Senior Primary', ages: '12–13 years', subjects: ['English', 'Afrikaans', 'Mathematics', 'Natural Sciences', 'Social Sciences', 'Life Orientation', 'Technology', 'Creative Arts', 'Economic & Management Sciences'] },
]

export const classParams = gradeData.flatMap((grade) =>
  ['a', 'b'].map((stream) => ({ grade: grade.slug, stream })),
)

export const terms2027 = [
  { term: 'Term 1', dates: '13 January – 19 March 2027', weeks: 10, color: 'bg-sky-100 text-sky-800' },
  { term: 'Term 2', dates: '6 April – 25 June 2027', weeks: 12, color: 'bg-amber-100 text-amber-800' },
  { term: 'Term 3', dates: '20 July – 22 September 2027', weeks: 10, color: 'bg-emerald-100 text-emerald-800' },
  { term: 'Term 4', dates: '5 October – 8 December 2027', weeks: 10, color: 'bg-violet-100 text-violet-800' },
]

export const portalNav = [
  ['dashboard', 'Dashboard'],
  ['learners', 'Learners'],
  ['teachers', 'Teachers'],
  ['grades-classes', 'Grades & Classes'],
  ['attendance', 'Attendance'],
  ['academics', 'Academics'],
  ['assessments', 'Assessments'],
  ['reports', 'Reports'],
  ['parents', 'Parents'],
  ['admissions', 'Admissions'],
  ['calendar', 'Calendar'],
  ['news', 'News & Announcements'],
  ['documents', 'Documents'],
  ['staff', 'Staff Management'],
  ['users', 'User Management'],
  ['settings', 'Settings'],
] as const
