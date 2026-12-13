import iiitLogo from "../assets/iiit_allahabad.png";

export const TEMPLATES = [
  {
    id: "classic-academic",
    name: "Classic Academic",
    category: "Formal",
    description: "Centered institution header, traditional serif typography, and clear Submitted To / By sections.",
    bestFor: "University assignments, coursework, mid-term & final papers"
  },
  {
    id: "modern-minimal",
    name: "Modern Minimal",
    category: "Minimal",
    description: "Left-aligned, large title, generous whitespace, and a sleek accent touch.",
    bestFor: "Essays, case studies, modern university presentations"
  },
  {
    id: "corporate-report",
    name: "Corporate Report",
    category: "Professional",
    description: "Bold accent header bar, structured information grid, and strong typographic hierarchy.",
    bestFor: "Internship reports, project documentation, business plans"
  },
  {
    id: "elegant-border",
    name: "Elegant Border",
    category: "Formal",
    description: "Double page border framing the page with centered, balanced details.",
    bestFor: "Formal assignments, dissertations, special submissions"
  },
  {
    id: "technical-lab",
    name: "Technical Lab Report",
    category: "Technical",
    description: "Course code and title emphasized; built for CSE, engineering, and science labs.",
    bestFor: "Lab reports, software testing logs, engineering experiments"
  },
  {
    id: "research-thesis",
    name: "Research & Thesis",
    category: "Research",
    description: "Formal hierarchy with author and supervisor blocks and room for long titles.",
    bestFor: "Thesis, dissertations, research papers, seminar projects"
  }
];

export const SUBMISSION_TYPES = [
  "Assignment",
  "Homework",
  "Lab Report",
  "Project Report",
  "Research Paper",
  "Internship Report",
  "Thesis / Dissertation",
  "Case Study",
  "Seminar Report",
  "Other"
];

export const DEFAULT_COVER_DATA = {
  documentType: "Assignment",
  assignmentTitle: "Software Testing Techniques and Quality Assurance",
  subtitle: "A comprehensive study of black-box & white-box verification methods",
  courseCode: "CSE 4203",
  courseTitle: "Software Testing and Quality Assurance",
  semester: "Fall 2026",
  section: "Section A",
  academicYear: "2026–2027",
  submissionDate: new Date().toISOString().split("T")[0],
  additionalNotes: "",

  // Institution
  universityName: "Indian Institution of Information Technology Allahabad",
  faculty: "Department of Information Technology",
  department: "Department of Computer Science & Engineering",
  program: "B.Tech in Information Technology",
  institutionAddress: "Devghat, Jhalwa, Prayagraj (Allahabad), Uttar Pradesh, India",
  logoUrl: iiitLogo,
  showLogo: true,
  showInstitutionHeader: true,

  // Submitted to
  teacherName: "Dr. Rahman Chowdhury",
  teacherDesignation: "Associate Professor",
  teacherDepartment: "Department of Information Technology",
  teacherInstitution: "Indian Institution of Information Technology Allahabad",

  // Submitted by
  submissionMode: "individual",
  studentName: "Ayesha Siddika",
  studentId: "C213047",
  studentDepartment: "Department of Computer Science and Engineering",
  studentProgram: "B.Sc. in CSE",
  studentSemester: "7th Semester",
  studentSection: "Section A",
  studentBatch: "Batch 56",

  groupMembers: [
    { name: "Ayesha Siddika", id: "C213047", dept: "CSE", section: "A" },
    { name: "Tanvir Ahmed", id: "C213048", dept: "CSE", section: "A" },
    { name: "Nusrat Jahan", id: "C213052", dept: "CSE", section: "A" },
    { name: "Farhan Kabir", id: "C213059", dept: "CSE", section: "A" }
  ],

  // Styling
  templateId: "classic-academic",
  accentColor: "#0E4D92",
  fontFamily: "Times New Roman",
  borderStyle: "default",
  layoutDensity: "normal",
  footerText: "Always check your institution's specific formatting requirements."
};
