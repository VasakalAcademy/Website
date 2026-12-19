// Vasakal Academy - Source Data
export const ENROLLMENT_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSdqwaJCV6PYrWeO8Y-uPP88BhlrdhZU2rp50mZbRrRs-RyUMA/viewform";

export const ACADEMY_INFO = {
  name: "VASAKAL ACADEMY",
  tagline: "Best NEET & JEE Coaching, Foundation Classes & Tuition in Bodinayakanur, Theni",
  seminarTitle: "Seminar for Life Goal - Shaping the Real Professionals",
  mission: "Vasakal Academy is the premier coaching institute in Bodinayakanur (Bodi), Theni District for NEET, IIT-JEE, foundation class teaching, and school tuition from Class 6th to 12th.",
  subMission: "Through specially crafted live instructions, small batch sizes, and individualized analysis, Vasakal Academy's experts guide every student towards academic excellence and top ranks.",
  learningApproach: "High Quality Personalized Learning & Best Tuition",
  philosophy: "Learning should combine strong fundamentals, application, practice, assessment and continuous improvement.",
  motto: "Empowering minds. Building futures. Creating leaders of tomorrow.",
  contacts: {
    phones: ["9842863113", "+914546462773", "9944789783"],
    email: "vasakalacademy@gmail.com",
    address: "Thasildar Office Road, Bodinayakanur - 625513, Theni District, Tamil Nadu",
    locationSummary: "Bodinayakanur (Bodi), Theni District",
    mapQuery: "Thasildar Office Road, Bodinayakanur, Theni District, Tamil Nadu 625513"
  }
};

export const NAV_LINKS = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Faculty", href: "#faculty" },
  { label: "Programs", href: "#programs" },
  { label: "V 30", href: "#v30" },
  { label: "Aspirations", href: "#aspirations" },
  { label: "Challenges & Solution", href: "#challenges" },
  { label: "Foundation", href: "#foundation" },
  { label: "Our Approach", href: "#approach" },
  { label: "Hostel", href: "#hostel" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "#contact" }
];

export const ASPIRATIONS = [
  {
    id: "engineer",
    title: "Engineer",
    tag: "IIT-JEE / Premier Engineering",
    description: "Master advanced problem-solving, physics, chemistry, and calculus for admission into IITs, NITs, and top engineering institutions.",
    icon: "Cpu",
    gradient: "from-blue-600 to-indigo-700",
    exams: ["IIT JEE Advanced", "JEE Mains", "State CETs"]
  },
  {
    id: "doctor",
    title: "Doctor",
    tag: "NEET UG / Medical Excellence",
    description: "Deep conceptual command in Biology, Chemistry, and Physics with high-speed accuracy training for top government medical colleges.",
    icon: "Stethoscope",
    gradient: "from-teal-600 to-emerald-700",
    exams: ["NEET UG", "AIIMS", "JIPMER"]
  }
];

export const CHALLENGES_VS_SOLUTION = {
  challenges: [
    {
      title: "Generalized Board-Specific Learning",
      description: "Traditional schooling confines teaching to narrow board boundaries without competitive alignment."
    },
    {
      title: "Curriculum Bandwidth Chasm",
      description: "Sudden leap between Class 10th and 11th causes steep drops in comprehension, grades, and confidence."
    },
    {
      title: "Lack of Application & Skill-Based Learning",
      description: "Rote memorization replaces experiential and enquiry-based problem solving."
    },
    {
      title: "Minimal Personalized Attention",
      description: "One-size-fits-all classrooms neglect individual learning speeds and diagnostic analysis."
    },
    {
      title: "Below International Benchmarks",
      description: "Lack of exposure to multi-correct, matrix matching, and analytical question formats."
    },
    {
      title: "Minimal Research & Innovation",
      description: "Absence of trans-disciplinary integration leaves students unequipped for global requirements."
    }
  ],
  solution: [
    {
      title: "Strong Foundation for Competitive Exams",
      description: "Early conceptual fortification designed specifically to crack premier engineering and medical entrance tests.",
      icon: "ShieldCheck"
    },
    {
      title: "Comprehensive Multi-Board Coverage",
      description: "Complete mastery across Math, Physics, Chemistry, and Biology covering State, CBSE, and ICSE syllabi seamlessly.",
      icon: "Layers"
    },
    {
      title: "Offline & Online Integrated Practice",
      description: "Structured practice material with step-by-step solutions, offline reference manuals, and concept reinforcement worksheets.",
      icon: "BookOpenCheck"
    },
    {
      title: "Trans-Disciplinary & CCE Methodologies",
      description: "Integrated syllabus aligned with NEET, IIT JEE Mains/Advanced, Olympiad, and NTSE patterns.",
      icon: "Award"
    },
    {
      title: "Systemized Teaching, Practice & Testing",
      description: "OMR-based granular analytics, regular testing mechanism, and continuous academic engagement.",
      icon: "CheckCircle2"
    },
    {
      title: "Dedicated Weekday Support & Mentorship",
      description: "Direct telephonic academic doubt resolution on weekdays and personalized hand-holding throughout the academic year.",
      icon: "PhoneCall"
    }
  ]
};

export const FOUNDATION_DATA = {
  intro: "Vasakal Academy provides premier foundation class teaching in Bodinayakanur (Bodi), Theni District. Our 7-year structured curriculum nourishes skills at early stages, strengthening concepts and analytical problem solving for school exams, Olympiads, NEET, and IIT-JEE.",
  timelineComparison: {
    afterTenth: {
      tenure: "2 Years Only",
      coverage: "Compressed subject coverage under high pressure",
      exams: "Very low exposure to talent and competitive formats",
      confidence: "High anxiety, lower confidence levels",
      successRate: "Significantly lower success rate"
    },
    fromClassSix: {
      tenure: "Long 7-Year Structured Tenure",
      coverage: "Subjects bifurcated with clear, definite progression",
      exams: "Continuous exposure to Olympiads, NTSE, and mock patterns",
      confidence: "Optimum mind maturity and high self-belief",
      successRate: "Success rate increases remarkably"
    }
  },
  comparisonMatrix: [
    {
      parameter: "Subject Coverage",
      withoutFoundation: "Less subject coverage & shallow depth",
      withFoundation: "Comprehensive coverage to the required competitive level"
    },
    {
      parameter: "Evaluation Techniques",
      withoutFoundation: "Fewer evaluation methods (rote tests)",
      withFoundation: "Multi-dimensional evaluation (OMR, analytical, matrix-match)"
    },
    {
      parameter: "Competitive Exam Exposure",
      withoutFoundation: "Minimal or delayed exposure after 10th",
      withFoundation: "Extensive exposure from middle school onward"
    },
    {
      parameter: "Student Confidence",
      withoutFoundation: "Low self-esteem & struggle to cope in 11th",
      withFoundation: "High confidence and natural conceptual maturity"
    },
    {
      parameter: "Success Potential",
      withoutFoundation: "Lower success rate in national entrances",
      withFoundation: "Maximum success potential for premier institutions"
    }
  ],
  stakeholderBenefits: [
    {
      forWhom: "For Students",
      points: [
        "Nourishes skills and fundamental capabilities at early stages",
        "Integrated syllabus develops time management early",
        "Experience with single-correct, multi-correct, and matrix-matching questions develops multi-perspective reasoning"
      ]
    },
    {
      forWhom: "For Parents",
      points: [
        "Complete peace of mind knowing wards are prepared for national-level professional courses",
        "Continuous transparent progress updates and personalized mentor guidance",
        "Eliminates panic and crisis during Class 11th and 12th board transitions"
      ]
    },
    {
      forWhom: "For Teachers",
      points: [
        "Empowers teachers with structured course designs and diagnostic toolkits",
        "Faculty Improvement Programs (FIP) enhance pedagogy and subject depth",
        "Systematic feedback loop to address weak areas immediately"
      ]
    },
    {
      forWhom: "For School Management",
      points: [
        "Builds prestigious institutional brand value when students secure state and national ranks",
        "Elevates school academic benchmarks well above standard board requirements",
        "Seamless offline/online academic curriculum partnership"
      ]
    }
  ],
  spiralDesign: {
    title: "Vasakal Foundation Design Architecture",
    steps: [
      {
        stage: "7th Class",
        label: "Revision of Earlier Class",
        desc: "Strengthen pre-requisites and bridge conceptual gaps from previous years."
      },
      {
        stage: "8th Class",
        label: "Core Topic Mastery",
        desc: "In-depth concept immersion, objective problem solving, and analytical reasoning."
      },
      {
        stage: "9th Class",
        label: "Basics of Next Class",
        desc: "Early introduction to higher-level concepts, preparing ahead for advanced board and competitive curricula."
      }
    ]
  }
};

export const PROGRAMS = [
  {
    id: "foundation-middle",
    badge: "Class 4th to 10th (CBSE & State Board)",
    title: "Best School Tuition & Foundation Classes",
    description: "Premier foundation class teaching and top school tuition for students in Bodinayakanur (Bodi) and across Theni district. Deep concept grounding in Mathematics, Physics, Chemistry & Biology for board exams, talent Olympiads, and early NEET/JEE readiness.",
    features: [
      "Best tuition classes for CBSE, ICSE & Tamil Nadu State Board",
      "Structured foundation class teaching from Class 4th to 10th",
      "Experiential learning, concept mastery & hands-on activities",
      "Regular question papers and OMR-based performance analysis",
      "Continuous engagement & weekday doubt support in Bodi"
    ],
    icon: "BookOpen"
  },
  {
    id: "advanced-secondary",
    badge: "Class 11th to 12th",
    title: "Advanced Academic Tuition & Concept Reinforcement",
    description: "High-intensity conceptual coaching and senior secondary tuition bridging board exams with premier competitive entrance requirements in Bodinayakanur, Theni.",
    features: [
      "Subject-specialist tuition in Physics, Chemistry, Maths & Biology",
      "Rigorous alignment of State & CBSE board syllabus with competitive patterns",
      "Subject-matter specialist faculty mentorship",
      "Chapter-wise worksheets, test series & individual doubt clearance",
      "Personalized score enhancement and time-management training"
    ],
    icon: "GraduationCap"
  },
  {
    id: "competitive-career",
    badge: "NEET & IIT-JEE (Bodi, Theni)",
    title: "NEET / IIT-JEE Coaching & V 30 Batch",
    description: "Targeted competitive training and repeater coaching in Bodinayakanur (Bodi), Theni district, engineered to convert ambitious aspirants into top-tier national achievers.",
    features: [
      "NEET UG comprehensive medical coaching by veteran faculty",
      "IIT-JEE Mains & Advanced integrated syllabus",
      "Exclusive V 30 intensive repeaters batch (capped at 30 seats)",
      "Single-correct, multi-correct & matrix-matching drills",
      "Daily OMR mock testing and weekday phone mentorship"
    ],
    icon: "Trophy"
  }
];

export const LEARNING_APPROACH = {
  pillars: [
    {
      title: "Creative Thinking",
      desc: "Encouraging original perspectives and out-of-the-box analytical reasoning beyond rote formulas.",
      icon: "Lightbulb"
    },
    {
      title: "Enquiry Based Learning",
      desc: "Guiding students to ask questions, explore hypotheses, and arrive at scientific deductions.",
      icon: "Search"
    },
    {
      title: "Problem Solving",
      desc: "Equipping learners with structured, systematic approaches to untangle multi-layered complex problems.",
      icon: "Puzzle"
    },
    {
      title: "Experiential Learning",
      desc: "Learning by doing in a personalized way that solidifies abstract theory into tangible understanding.",
      icon: "FlaskConical"
    }
  ],
  corePrinciple: "Subjective + Objective learning are given equal importance.",
  courseDesign: [
    {
      number: "01",
      title: "Objective",
      question: "What should my students know?",
      detail: "Clear target outcomes defining core concepts and factual depth."
    },
    {
      number: "02",
      title: "Skills",
      question: "What should they be able to do?",
      detail: "Analytical, computational, and synthesis skills to apply concepts."
    },
    {
      number: "03",
      title: "Activities",
      question: "What activities can help students achieve learning objectives?",
      detail: "Interactive classroom drills, guided problem sets, and experiential demos."
    },
    {
      number: "04",
      title: "Assessments",
      question: "How will we know that the student has achieved learning objectives?",
      detail: "Continuous evaluation via OMR tests, subjective papers, and granular analytics."
    }
  ],
  capabilities: [
    {
      title: "Hand-Holding Approach",
      desc: "Direct personalized guidance where faculty mentors mentor every student through individual learning hurdles.",
      icon: "HeartHandshake"
    },
    {
      title: "Continuous Engagement",
      desc: "Active academic involvement throughout the year with steady schedules, regular reviews, and milestones.",
      icon: "CalendarSync"
    },
    {
      title: "Regular Question Papers",
      desc: "Standardized papers covering State, CBSE, and ICSE patterns along with Olympiad and competitive formats.",
      icon: "FileSpreadsheet"
    },
    {
      title: "Faculty Improvement Program (FIP)",
      desc: "Need-based faculty enhancement workshops maintaining pedagogical excellence and curriculum updates.",
      icon: "Users"
    },
    {
      title: "OMR-Based Granular Analysis",
      desc: "Detailed topic-wise, speed, and accuracy analysis pinpointing exact misconceptions after every test.",
      icon: "BarChart3"
    },
    {
      title: "Weekday Phone Support",
      desc: "Direct academic doubt resolution accessible to students via telephone throughout all weekdays.",
      icon: "Headphones"
    }
  ]
};

export const FACULTY = [
  {
    name: "Mrs. M. Bhuvana Latha",
    subject: "Chemistry",
    role: "Senior Academic Expert - Chemistry",
    image: "/assets/faculty/bhuvana_latha.png",
    bio: "Expert mentor focused on Inorganic Chemistry, conceptual clarity, memory retention techniques, and structured competitive practice."
  },
  {
    name: "Mr. RVVS Narayana",
    subject: "Mathematics",
    role: "Senior Academic Expert - Mathematics",
    image: "/assets/faculty/narayana.png",
    bio: "Renowned expert in breaking down abstract mathematical concepts, analytical problem solving, and Olympiad calculus into intuitive logical steps."
  },
  {
    name: "Mr. Shaik Rasheed",
    subject: "Physics",
    role: "Senior Academic Expert - Physics",
    image: "/assets/faculty/shaik_rasheed.png",
    bio: "Expert physicist passionate about experiential mechanics, electrodynamics, and developing intuitive visualization for NEET and IIT-JEE physics."
  },
  {
    name: "Mr. A. Anil Kumar",
    subject: "Chemistry",
    role: "Senior Academic Expert - Chemistry",
    image: "/assets/faculty/anil_kumar.png",
    bio: "Specialist in Physical and Organic Chemistry with proven techniques for mastering complex reaction mechanisms and numerical chemistry."
  },
  {
    name: "Mr. Pagadala Malakondaiah",
    subject: "Botany",
    role: "Senior Academic Expert - Botany",
    image: "/assets/faculty/malakondaiah.png",
    bio: "Distinguished biology pedagogue guiding aspirants to score maximum marks in NEET Botany and Zoology through visual and diagrammatic synthesis."
  },
  {
    name: "Mr. Laxmi Narayana ",
    subject: "Zoology",
    role: "Senior Academic Expert - Zoology",
    image: "/assets/faculty/laxmin_narayana.png",
    bio: "Acclaimed NEET biology pedagogue guiding aspirants with visual synthesis and conceptual clarity."
  },
];

// Gallery Items supporting single 'image' or multi-photo albums with 'images: [...]' (ideal for Events & Activities)
export const GALLERY_ITEMS = [
  {
    id: 1,
    title: "Seminar for Life Goal - Shaping the Real Professionals",
    category: "Events",
    image: "/assets/slides/motivational.jpeg",
    images: [
      "/assets/slides/motivational.jpeg"
    ],
    description: "Official Vasakal Academy life-goal seminar introducing career pathways for students."
  },
  {
    id: 2,
    title: "Study room for Aspirants",
    category: "Academy",
    image: "/assets/slides/study_room.jpeg",
    description: "A peaceful, disciplined, and distraction-free environment designed for NEET and JEE aspirants. Our study room encourages focused learning, regular practice, and effective revision to help students achieve their academic goals."
  },
  {
    id: 3,
    title: "Smart way of interactive classes",
    category: "Classes",
    image: "/assets/slides/interactive classes.jpeg",
    description: "Our smart classrooms and interactive sessions transform complex lessons into clear, engaging learning experiences."
  },
  {
    id: 4,
    title: "Great 50 celebration",
    category: "Activities",
    image: "/assets/slides/great_50_1.jpeg",
    images: [
      "/assets/slides/great_50_1.jpeg",
      "/assets/slides/great_50_2.jpeg"
    ],
    description: "A journey of refreshment in cool climate of Munnar."
  },
  {
    id: 5,
    title: "Munnar Trip for Refreshment",
    category: "Activities",
    image: "/assets/slides/munnar_trip.jpeg",
    images: [
      "/assets/slides/munnar_trip.jpeg"
    ],
    description: "A journey of refreshment in cool climate of Munnar."
  },
  {
    id: 6,
    title: "Foundation Spiral Design Architecture",
    category: "Classes",
    image: "/assets/slides/Foundation.jpeg",
    description: "7th revision, 8th core mastery, and 9th bridge basics."
  },
  // {
  //   id: 6,
  //   title: "Career Aspirations & Pathways",
  //   category: "Students",
  //   image: "/assets/slides/slide_3.png",
  //   description: "Guiding students toward Engineering, Medicine, CA, and Civil Services."
  // },
  {
    id: 7,
    title: "Smart Teaching Room",
    category: "Academy",
    image: "/assets/slides/Smart_room.jpeg",
    description: "A well-equipped smart classroom that supports modern teaching methodologies and interactive learning experiences."
  },
  // {
  //   id: 8,
  //   title: "When Does a Child Require Foundation?",
  //   category: "Events",
  //   image: "/assets/slides/slide_7.png",
  //   description: "Parent and student seminar discussing the benefits of starting early from Class 6th."
  // },
  {
    id: 8,
    title: "Deep Level of Teaching",
    category: "Academy",
    image: "/assets/slides/DeepTeaching.jpeg",
    description: "Delivering subject expertise through the ‘Ask, Reason, Apply, Link, Predict’ learning cycle."
  },
  {
    id: 9,
    title: "krishna Jayanthi",
    category: "Activities",
    image: "/assets/slides/krishna_jayanthi.jpeg",
    images: [
      "/assets/slides/krishna_jayanthi.jpeg",
      "/assets/slides/krishna_jayanthi2.jpeg"
    ],
    description: "Celebration of Krishna Jayanthi."
  },
  {
    id: 10,
    title: "Bodinayakanur Offline Campus Center",
    category: "Academy",
    image: "/assets/slides/Academy entrance.jpeg",
    description: "Thasildar Office Road center providing personalized hand-holding and support."
  },
  {
    id: 11,
    title: "Pre-Diwali Celebrations",
    category: "Activities",
    images:[
      "/assets/slides/Diwali_1.jpeg",
      "/assets/slides/Diwali_2.jpeg",
      "/assets/slides/Diwali_3.jpeg"
    ],
    description: "Our Pre-Diwali Celebrations filled the campus with joy, cultural vibrancy, and enthusiastic participation from students and faculty."
  },
  {
    id: 12,
    title: "Final Year MBBS Student's Powerful Motivation for NEET Aspirants",
    category: "Events",
    images:[
      "/assets/slides/motivation2_1.jpeg",
      "/assets/slides/motivation2_2.jpeg"
    ],
    description: "Our Pre-Diwali Celebrations filled the campus with joy, cultural vibrancy, and enthusiastic participation from students and faculty."
  }
];

export const STATS = [
  { value: "7 Years", label: "Structured Tenure", sub: "Class 6th to 12th progression", link: "#foundation" },
  { value: "100%", label: "Personalized Focus", sub: "Individualized analysis & support", link: "#approach" },
  { value: "6 Pillars", label: "Integrated Learning", sub: "Creative, Enquiry, Solving & Doing", link: "#faculty" },
  { value: "5 Experts", label: "Core Academic Panel", sub: "Math, Physics, Chemistry & Bio", link: "#faculty" }
];
