// ============================================================================
//  COLLEGE CONFIG — the ONE file you edit to adapt Campusly to a new college.
// ============================================================================
//  Everything college-specific lives here: name, email domain, grading scale,
//  branches, GPA presets, holidays fallback, canteen and where data comes from.
// ============================================================================

export const COLLEGE = {
  // ---- Branding -----------------------------------------------------------
  appName: 'Campusly',
  collegeName: 'Your College Name',          // e.g. 'Rungta University, Bhilai'
  collegeShort: 'YCN',
  emailDomain: 'college.ac.in',              // students log in with roll@domain
  loginIdLabel: 'Roll no. or college email',
  supportEmail: 'feedback@example.com',      // where "Feedback" mails go

  // ---- Data source ----------------------------------------------------------
  //  'demo' → built-in sample data (works offline, good for testing / showing)
  //  'erp'  → talks to YOUR proxy (see /proxy), which logs in to the college
  //           portal on the student's behalf and returns clean JSON.
  dataSource: 'demo',
  proxyUrl: '',                              // e.g. 'https://campusly-proxy.yourname.workers.dev'

  // ---- Academic rules -------------------------------------------------------
  defaultRequiredAttendance: 75,             // % the college requires
  currentTerm: { year: 2026, name: 'Odd Sem' },
  reminderMinutesBefore: 10,                 // class reminder notification

  // 10-point grading scale (edit to match the college's ordinance)
  gradeScale: [
    { grade: 'O',  points: 10 },
    { grade: 'A+', points: 9 },
    { grade: 'A',  points: 8 },
    { grade: 'B+', points: 7 },
    { grade: 'B',  points: 6 },
    { grade: 'C',  points: 5 },
    { grade: 'P',  points: 4 },
    { grade: 'F',  points: 0 },
  ],

  branches: ['CSE', 'CSE (Data Science)', 'CSE (AI & ML)', 'IT', 'ECE', 'EEE', 'Mechanical', 'Civil'],

  // Subjects that pre-fill the GPA calculator. Key = `${branch}|${semester}`.
  // Anything missing falls back to `default|${semester}` and then to empty.
  gpaPresets: {
    'default|1': [
      { name: 'Engineering Mathematics-I', short: 'EM-I', credits: 4 },
      { name: 'Engineering Physics', short: 'PHY', credits: 4 },
      { name: 'Programming for Problem Solving', short: 'PPS', credits: 3 },
      { name: 'Basic Electrical Engineering', short: 'BEE', credits: 3 },
      { name: 'Communication Skills', short: 'COM', credits: 2 },
      { name: 'Engineering Graphics', short: 'EG', credits: 2 },
      { name: 'PPS Lab', short: 'PPS-L', credits: 1 },
    ],
    'default|2': [
      { name: 'Engineering Mathematics-II', short: 'EM-II', credits: 4 },
      { name: 'Engineering Chemistry', short: 'CHEM', credits: 4 },
      { name: 'Data Structures using C', short: 'DS', credits: 4 },
      { name: 'Basic Electronics', short: 'BE', credits: 3 },
      { name: 'Environmental Science', short: 'EVS', credits: 2 },
      { name: 'Workshop Practice', short: 'WS', credits: 1 },
    ],
    'CSE (Data Science)|3': [
      { name: 'Probability & Statistics', short: 'P&S', credits: 4 },
      { name: 'Object Oriented Programming (Java)', short: 'OOP', credits: 4 },
      { name: 'Database Management Systems', short: 'DBMS', credits: 4 },
      { name: 'Digital Logic Design', short: 'DLD', credits: 3 },
      { name: 'Python for Data Science', short: 'PyDS', credits: 3 },
      { name: 'DBMS Lab', short: 'DBMS-L', credits: 1 },
    ],
    'default|3': [
      { name: 'Discrete Mathematics', short: 'DM', credits: 4 },
      { name: 'Object Oriented Programming', short: 'OOP', credits: 4 },
      { name: 'Database Management Systems', short: 'DBMS', credits: 4 },
      { name: 'Digital Logic Design', short: 'DLD', credits: 3 },
      { name: 'Computer Organisation', short: 'COA', credits: 3 },
    ],
  },
  totalSemesters: 8,

  // ---- Utilities on the home screen (toggle / rename freely) ---------------
  // color: emerald | brass | rosewood | sapphire | amethyst | terracotta
  utilities: [
    { id: 'canteen',  title: 'Canteen',  sub: 'Menu',      route: '#/canteen',  color: 'emerald'  },
    { id: 'gpa',      title: 'GPA',      sub: 'Calc',      route: '#/gpa',      color: 'brass'  },
    { id: 'friends',  title: 'Friend',   sub: 'Schedule',  route: '#/friends',  color: 'rosewood'   },
    { id: 'faculty',  title: 'Faculty',  sub: 'Directory', route: '#/faculty',  color: 'sapphire'   },
    { id: 'results',  title: 'My',       sub: 'Results',   route: '#/results',  color: 'amethyst' },
    { id: 'holidays', title: 'Holiday',  sub: 'List',      route: '#/holidays', color: 'terracotta'  },
  ],
};
