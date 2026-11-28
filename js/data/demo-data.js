// Sample data used when COLLEGE.dataSource === 'demo'.
// The shapes here are the CONTRACT every data source must return —
// your ERP adapter (proxy) just needs to produce the same JSON.

export const DEMO_PROFILE = {
  name: 'Anish Verma',
  rollNo: 'RU-26-02618',
  email: 'anish.verma@college.ac.in',
  branch: 'CSE (Data Science)',
  semester: 1,
  section: 'B4',
  year: 2026,
  term: 'Odd Sem',
};

// code → subject details
export const DEMO_SUBJECTS = {
  'EM-I':  { name: 'Engineering Mathematics-I',      faculty: 'Dr. Ritu Agrawal',    facultyId: '00104521' },
  'PHY':   { name: 'Engineering Physics',            faculty: 'Dr. Manoj Tiwari',    facultyId: '00104877' },
  'PPS':   { name: 'Programming for Problem Solving',faculty: 'Prof. Neha Sahu',     facultyId: '00105312' },
  'BEE':   { name: 'Basic Electrical Engineering',   faculty: 'Prof. Arvind Dewangan', facultyId: '00105590' },
  'COM':   { name: 'Communication Skills',           faculty: 'Dr. Shalini Mishra',  facultyId: '00106120' },
  'EG':    { name: 'Engineering Graphics',           faculty: 'Prof. Rakesh Verma',  facultyId: '00106233' },
  'PPS-L': { name: 'PPS Lab',                        faculty: 'Prof. Neha Sahu',     facultyId: '00105312' },
};

// Weekly timetable for a section. Days: Mon..Sat. Times 24h 'HH:MM'.
const BASE_WEEK = {
  Mon: [['EM-I','09:00','10:00','B-204'],['PHY','10:00','11:00','B-204'],['PPS','11:00','12:00','B-204'],['BEE','13:00','14:00','B-110'],['PPS-L','14:00','16:00','Lab-3']],
  Tue: [['PHY','09:00','10:00','B-204'],['EM-I','10:00','11:00','B-204'],['COM','11:00','12:00','A-015'],['EG','13:00','15:00','Drawing Hall']],
  Wed: [['PPS','09:00','10:00','B-204'],['BEE','10:00','11:00','B-110'],['EM-I','11:00','12:00','B-204'],['PHY','13:00','14:00','Physics Lab']],
  Thu: [['BEE','09:00','10:00','B-110'],['PPS','10:00','11:00','B-204'],['COM','11:00','12:00','A-015'],['EM-I','13:00','14:00','B-204'],['EG','14:00','16:00','Drawing Hall']],
  Fri: [['EM-I','09:00','10:00','B-204'],['PHY','10:00','11:00','B-204'],['PPS','11:00','12:00','B-204'],['BEE','13:00','14:00','B-110']],
  Sat: [['COM','09:00','10:00','A-015'],['PPS-L','10:00','12:00','Lab-3']],
};

const toRows = (week) => Object.fromEntries(Object.entries(week).map(([d, rows]) =>
  [d, rows.map(([code, start, end, room]) => ({ code, start, end, room }))]));

// Other sections get the same subjects shuffled across the day so the
// Friend Schedule feature has something realistic to show.
function shiftedWeek(shift, roomPrefix) {
  const days = Object.keys(BASE_WEEK);
  const out = {};
  days.forEach((d, i) => {
    const src = BASE_WEEK[days[(i + shift) % days.length]];
    out[d] = src.map(([code, start, end, room]) => [code, start, end, room.replace(/^B-/, roomPrefix)]);
  });
  return toRows(out);
}

export const DEMO_TIMETABLES = {
  B4: toRows(BASE_WEEK),
  B2: shiftedWeek(1, 'C-'),
  A1: shiftedWeek(2, 'A-'),
  C3: shiftedWeek(3, 'D-'),
};

export const DEMO_ATTENDANCE = [
  { code: 'EM-I',  attended: 33, total: 37 },
  { code: 'PHY',   attended: 33, total: 36 },
  { code: 'PPS',   attended: 38, total: 42 },
  { code: 'BEE',   attended: 26, total: 35 },
  { code: 'COM',   attended: 22, total: 24 },
  { code: 'EG',    attended: 18, total: 18 },
  { code: 'PPS-L', attended: 20, total: 22 },
];

// Friends are looked up by roll number → we only need their section.
export const DEMO_DIRECTORY = {
  'RU-26-02544': { name: 'Aditya Singh',   section: 'B2' },
  'RU-26-02571': { name: 'Shrishti Dixit', section: 'B2' },
  'RU-26-01102': { name: 'Rohan Patel',    section: 'A1' },
  'RU-26-03380': { name: 'Kavya Nair',     section: 'C3' },
};

export const DEMO_FACULTY = [
  { name: 'Dr. Ritu Agrawal',      dept: 'Mathematics',  room: 'A-201', email: 'ritu.agrawal@college.ac.in' },
  { name: 'Dr. Manoj Tiwari',      dept: 'Physics',      room: 'B-011', email: 'manoj.tiwari@college.ac.in' },
  { name: 'Prof. Neha Sahu',       dept: 'CSE',          room: 'C-121', email: 'neha.sahu@college.ac.in' },
  { name: 'Prof. Arvind Dewangan', dept: 'Electrical',   room: 'B-110A', email: 'arvind.dewangan@college.ac.in' },
  { name: 'Dr. Shalini Mishra',    dept: 'Humanities',   room: 'A-015B', email: 'shalini.mishra@college.ac.in' },
  { name: 'Prof. Rakesh Verma',    dept: 'Mechanical',   room: 'D-210', email: 'rakesh.verma@college.ac.in' },
  { name: 'Dr. Pooja Chandrakar',  dept: 'CSE',          room: 'C-301G', email: 'pooja.chandrakar@college.ac.in' },
  { name: 'Dr. Sanjay Sharma',     dept: 'Data Science', room: 'C-217E', email: 'sanjay.sharma@college.ac.in' },
  { name: 'Prof. Megha Jain',      dept: 'AI & ML',      room: 'C-203E', email: 'megha.jain@college.ac.in' },
  { name: 'Dr. Vivek Kumar',       dept: 'ECE',          room: 'B-211A', email: 'vivek.kumar@college.ac.in' },
];

// type: 'holiday' | 'exam' | 'event'
export const DEMO_CALENDAR = [
  { date: '2026-01-01', name: 'New Year', type: 'holiday' },
  { date: '2026-01-26', name: 'Republic Day', type: 'holiday' },
  { date: '2026-03-04', name: 'Holi', type: 'holiday' },
  { date: '2026-04-03', name: 'Good Friday', type: 'holiday' },
  { date: '2026-08-15', name: 'Independence Day', type: 'holiday' },
  { date: '2026-08-24', name: 'Induction Programme', end: '2026-08-29', type: 'event' },
  { date: '2026-09-04', name: 'Janmashtami', type: 'holiday' },
  { date: '2026-10-02', name: 'Gandhi Jayanti', type: 'holiday' },
  { date: '2026-10-12', name: 'Mid-Sem Exams', end: '2026-10-17', type: 'exam' },
  { date: '2026-10-19', name: 'Dussehra Break', end: '2026-10-21', type: 'holiday' },
  { date: '2026-11-08', name: 'Diwali Break', end: '2026-11-11', type: 'holiday' },
  { date: '2026-11-24', name: 'Guru Nanak Jayanti', type: 'holiday' },
  { date: '2026-12-04', name: 'Tech Fest', end: '2026-12-05', type: 'event' },
  { date: '2026-12-14', name: 'Practical Exams', end: '2026-12-19', type: 'exam' },
  { date: '2026-12-25', name: 'Christmas', type: 'holiday' },
  { date: '2027-01-04', name: 'End-Sem Exams', end: '2027-01-16', type: 'exam' },
  { date: '2027-01-26', name: 'Republic Day', type: 'holiday' },
];

export const DEMO_EVENTS = [
  { title: 'Tech Fest 2026', sub: 'Hackathon · Robo race · Talks', date: '4–5 Dec', theme: 'violet', link: '' },
  { title: 'Placement Talk', sub: 'Resume & LinkedIn workshop', date: 'Wed, 2 Dec', theme: 'orange', link: '' },
  { title: 'Sports Week', sub: 'Cricket · Football · Chess', date: 'From 8 Dec', theme: 'green', link: '' },
];

// Sample marks so the Results screen has something to show in demo mode.
// In 'erp' mode an unpublished semester is { semester, published: false, subjects: [] }.
export const DEMO_RESULTS = [
  { semester: 1, published: true, subjects: [
    { code: 'EM-I',  name: 'Engineering Mathematics-I',       credits: 4, grade: 'A+' },
    { code: 'PHY',   name: 'Engineering Physics',             credits: 4, grade: 'A' },
    { code: 'PPS',   name: 'Programming for Problem Solving', credits: 3, grade: 'O' },
    { code: 'BEE',   name: 'Basic Electrical Engineering',    credits: 3, grade: 'B+' },
    { code: 'COM',   name: 'Communication Skills',            credits: 2, grade: 'A+' },
    { code: 'EG',    name: 'Engineering Graphics',            credits: 2, grade: 'A' },
    { code: 'PPS-L', name: 'PPS Lab',                         credits: 1, grade: 'O' },
  ] },
  { semester: 2, published: false, subjects: [] },
];

export const DEMO_CANTEEN = [
  { cat: 'Breakfast', items: [['Poha', 20, true], ['Samosa (2 pc)', 20, true], ['Aloo Paratha', 35, true], ['Bread Omelette', 40, false]] },
  { cat: 'Meals',     items: [['Veg Thali', 70, true], ['Rajma Chawal', 60, true], ['Chicken Biryani', 110, false], ['Paneer Fried Rice', 80, true]] },
  { cat: 'Snacks',    items: [['Veg Maggi', 35, true], ['Cheese Sandwich', 45, true], ['French Fries', 50, true], ['Egg Roll', 45, false]] },
  { cat: 'Drinks',    items: [['Masala Chai', 12, true], ['Cold Coffee', 50, true], ['Fresh Lime Soda', 30, true]] },
];
