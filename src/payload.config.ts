import path from 'path'
import { buildFigmaConfig } from '@payloadcms/figma'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { Users } from './collections/Users'
import { Grades } from './collections/Grades'
import { Classes } from './collections/Classes'
import { Staff } from './collections/Staff'
import { Learners } from './collections/Learners'
import { Admissions } from './collections/Admissions'
import { Events } from './collections/Events'
import { News } from './collections/News'
import { Attendance } from './collections/Attendance'
import { Assessments } from './collections/Assessments'
import { ProtectedDocuments } from './collections/ProtectedDocuments'
import { ContactMessages } from './collections/ContactMessages'
import { Schools } from './collections/Schools'
import { Subjects } from './collections/Subjects'
import { TeacherAssignments } from './collections/TeacherAssignments'
import { Assignments } from './collections/Assignments'
import { Submissions } from './collections/Submissions'
import { LiveSessions } from './collections/LiveSessions'
import { LiveAttendance } from './collections/LiveAttendance'
import { Lessons } from './collections/Lessons'
import { LessonProgress } from './collections/LessonProgress'
import { Tests } from './collections/Tests'
import { TestAttempts } from './collections/TestAttempts'
import { TermReports } from './collections/TermReports'
import { Notifications } from './collections/Notifications'
import { AuditLogs } from './collections/AuditLogs'

// Self-hosted mode: set DATABASE_URL (PostgreSQL, production) or SQLITE_PATH
// (local development / CI). When neither is set the project keeps using the
// Figma-hosted Content API exactly as before, so nothing existing is disturbed.
const selfHosted = Boolean(process.env.DATABASE_URL || process.env.SQLITE_PATH)
const selfHostedDb = process.env.DATABASE_URL
  ? postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL }, push: process.env.DB_PUSH === 'true' })
  : process.env.SQLITE_PATH
    ? sqliteAdapter({ client: { url: `file:${process.env.SQLITE_PATH}` }, push: true })
    : undefined

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildFigmaConfig({
  admin: {
    user: Admins.slug,
    constrainWidth: true,
    dashboard: {
      widgets: [],
      defaultLayout: [
        { widgetSlug: 'activity', width: 'full' },
        { widgetSlug: 'collections', width: 'full' },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: { 'en': adminLanguage },
  },
  collections: [
    Admins,
    Media,
    Folders,
    Tags,
    Users,
    Grades,
    Classes,
    Staff,
    Learners,
    Admissions,
    Events,
    News,
    Attendance,
    Assessments,
    ProtectedDocuments,
    ContactMessages,
    Schools,
    Subjects,
    TeacherAssignments,
    Assignments,
    Submissions,
    LiveSessions,
    LiveAttendance,
    Lessons,
    LessonProgress,
    Tests,
    TestAttempts,
    TermReports,
    Notifications,
    AuditLogs,
  ],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
  plugins: [mcpPlugin({})],
  ...(selfHosted ? { db: selfHostedDb, secret: process.env.PAYLOAD_SECRET } : {}),
  figma: selfHosted
    ? { useContentSystem: false, storage: false, contentSystemId: 'self-hosted', environmentId: 'self-hosted' }
    : {},
})
