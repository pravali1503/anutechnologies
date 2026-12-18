export interface CourseItem {
  id: string;
  title: string;
  category: 'Programming' | 'Office & Diplomas' | 'Accounting & Design';
  level: string;
  mode: string;
  iconName:
    | 'Terminal'
    | 'Cpu'
    | 'Coffee'
    | 'Code2'
    | 'FileSpreadsheet'
    | 'Award'
    | 'GraduationCap'
    | 'Image'
    | 'Calculator'
    | 'Layout';
  shortDescription: string;
  overview: string;
  topics: string[];
  outcomes: string[];
  idealFor: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  category: 'Lab & Classroom' | 'Student Batches' | 'Campus & Events' | 'Official Records';
  layout: 'wide' | 'tall' | 'standard' | 'contain-dark' | 'contain-light';
  rotate?: number;
  objectPosition?: string;
}

export interface FeatureCard {
  id: string;
  title: string;
  description: string;
  iconName:
    | 'Laptop'
    | 'Users'
    | 'HeartHandshake'
    | 'TrendingUp'
    | 'Compass'
    | 'Briefcase';
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  course: string;
  quote: string;
  isPlaceholder: boolean;
}

export const CONTACT_INFO = {
  brandName: 'ANU TECHNOLOGIES',
  tagline:
    'Empowering learners through quality computer education and practical technology training.',
  phoneDisplay: '9010098230',
  phoneHref: 'tel:+919010098230',
  whatsappNumber: '919010098230',
  whatsappHref:
    'https://wa.me/919010098230?text=Hello%20ANU%20Technologies%2C%20I%20would%20like%20to%20enquire%20about%20your%20computer%20courses.',
  email: 'arunapasagadugula@gmail.com',
  emailHref: 'mailto:arunapasagadugula@gmail.com',
  address:
    'SKPT Building, Near Naidu Jewellers, Main Road, Narsipatnam, 531116.',
  addressShort: 'SKPT Building, Main Road, Narsipatnam',
  registrationNote: 'Recognised by Govt. of AP 327/2016',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=ANU+Technologies,+SKPT+Complex,+Main+Road,+Narsipatnam,+Andhra+Pradesh+531116&t=&z=18&ie=UTF8&iwloc=B&output=embed',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=ANU+Technologies,+SKPT+Complex,+Main+Road,+Narsipatnam,+Andhra+Pradesh+531116',
};

export const HERO_SHOWCASE_IMAGES = [
  {
    src: '/assets/aistudio/4_b834d964.webp',
    label: 'Practical Lab',
    caption: 'Hands-on computer lab session with faculty guidance at ANU Technologies',
  },
  {
    src: '/assets/aistudio/9_fe8f6b11.webp',
    label: 'Student Batch',
    caption: 'Students attending a classroom learning batch at Narsipatnam',
  },
  {
    src: '/assets/aistudio/2_cc58d12b.webp',
    label: 'Campus View',
    caption: 'ANU Technologies, SKPT Building, Main Road, Narsipatnam',
  },
];

export const ABOUT_PILLARS = [
  {
    title: 'Our Mission',
    description:
      'To deliver clear, hands-on computer education that equips students, graduates, and job seekers with practical software and programming fluency they can apply right away.',
    iconName: 'Target' as const,
  },
  {
    title: 'Our Vision',
    description:
      'To be a trusted local technology training centre where learners from every background gain confidence, digital literacy, and readiness for modern workplaces.',
    iconName: 'Eye' as const,
  },
  {
    title: 'Our Approach',
    description:
      'Concept-first instruction paired with guided lab practice, small-batch doubt clarification, and steady step-by-step skill progression tailored to each learner.',
    iconName: 'Layers' as const,
  },
];

export const COURSES: CourseItem[] = [
  {
    id: 'c-programming',
    title: 'C Programming',
    category: 'Programming',
    level: 'Foundation',
    mode: 'Classroom & Lab',
    iconName: 'Terminal',
    shortDescription:
      'Master structured programming fundamentals, logic building, pointers, arrays, and problem solving from the ground up.',
    overview:
      'C Programming builds the core logical foundation needed for every software development journey. Students learn how programs interact with memory, data types, control flow, and modular functions through structured lab exercises.',
    topics: [
      'Variables, data types, operators, and formatted I/O',
      'Conditional branching, loops, and logical problem solving',
      'Functions, recursion, arrays, and string handling',
      'Pointers, structures, unions, and basic file handling',
    ],
    outcomes: [
      'Write clean, structured C programs independently',
      'Develop strong analytical debugging and logic skills',
      'Build readiness for academic exams and advanced languages',
    ],
    idealFor: 'Beginners, intermediate/degree students, and engineering aspirants starting coding.',
  },
  {
    id: 'cpp',
    title: 'C++',
    category: 'Programming',
    level: 'Core OOP',
    mode: 'Classroom & Lab',
    iconName: 'Cpu',
    shortDescription:
      'Learn object-oriented programming concepts including classes, inheritance, polymorphism, and modular application design.',
    overview:
      'Building directly on programming fundamentals, C++ introduces modern object-oriented thinking. Learners practice modelling real-world problems cleanly using classes, constructors, operator overloading, and reusable templates.',
    topics: [
      'Transition from procedural C to object-oriented C++',
      'Classes, objects, constructors, and encapsulation',
      'Inheritance hierarchies, polymorphism, and virtual functions',
      'Templates, exception handling, and file streams',
    ],
    outcomes: [
      'Design reusable object-oriented software components',
      'Understand core memory and abstraction concepts deeply',
      'Prepare confidently for university labs and technical interviews',
    ],
    idealFor: 'Students familiar with basics who want to master object-oriented programming.',
  },
  {
    id: 'java',
    title: 'Java',
    category: 'Programming',
    level: 'Core Programming',
    mode: 'Classroom & Lab',
    iconName: 'Coffee',
    shortDescription:
      'Build reliable, platform-independent applications using Core Java, OOP principles, collections, and exception handling.',
    overview:
      'Java remains a cornerstone language for enterprise software, backend systems, and academic curricula. This course guides learners through syntax, object-oriented architecture, multithreading basics, and practical coding exercises.',
    topics: [
      'JVM basics, syntax, control statements, and arrays',
      'Core OOP: inheritance, interfaces, abstract classes, and packages',
      'Exception handling, wrapper classes, and string manipulation',
      'Collections framework, I/O streams, and introductory multithreading',
    ],
    outcomes: [
      'Develop structured Core Java console and utility programs',
      'Apply industry-standard object-oriented design patterns',
      'Build a strong launching pad for web and Android development',
    ],
    idealFor: 'Degree/engineering students and aspiring software developers.',
  },
  {
    id: 'python',
    title: 'Python',
    category: 'Programming',
    level: 'Beginner Friendly',
    mode: 'Classroom & Lab',
    iconName: 'Code2',
    shortDescription:
      'Write clean, readable code for automation, scripting, data handling, and foundational software problem solving.',
    overview:
      'Python offers an approachable yet powerful syntax suited for both beginners and advancing learners. Through hands-on practice, students master data structures, reusable functions, file operations, and object-oriented basics.',
    topics: [
      'Python syntax, variables, loops, and conditional logic',
      'Lists, tuples, sets, dictionaries, and string operations',
      'Functions, modules, packages, and error handling',
      'File I/O and introductory object-oriented programming',
    ],
    outcomes: [
      'Translate everyday tasks and logic puzzles into clean Python scripts',
      'Manipulate text files and structured collections confidently',
      'Prepare for further study in web development, data, and automation',
    ],
    idealFor: 'First-time coders, students, and professionals expanding their tech skills.',
  },
  {
    id: 'ms-office',
    title: 'MS Office',
    category: 'Office & Diplomas',
    level: 'Essential Skills',
    mode: 'Classroom & Lab',
    iconName: 'FileSpreadsheet',
    shortDescription:
      'Gain practical proficiency in Word, Excel, PowerPoint, and office productivity workflows used across modern workplaces.',
    overview:
      'MS Office skills are essential for almost every administrative, business, and academic role. Students get extensive practice creating formatted documents, dynamic spreadsheets with formulas, and polished presentations.',
    topics: [
      'Microsoft Word: formatting, tables, mail merge, and reports',
      'Microsoft Excel: formulas, functions, sorting, filtering, and charts',
      'Microsoft PowerPoint: clean slide layouts, visuals, and transitions',
      'Everyday typing speed, printing setup, and file organisation',
    ],
    outcomes: [
      'Create clean professional letters, resumes, and office reports',
      'Track data and automate calculations using Excel formulas',
      'Deliver clear, structured presentations with confidence',
    ],
    idealFor: 'Students, job seekers, homemakers, and working professionals.',
  },
  {
    id: 'dca',
    title: 'DCA',
    category: 'Office & Diplomas',
    level: 'Diploma Program',
    mode: 'Classroom & Lab',
    iconName: 'Award',
    shortDescription:
      'Diploma in Computer Applications covering computer fundamentals, operating systems, MS Office, and internet essentials.',
    overview:
      'DCA provides a comprehensive foundation in everyday computing for beginners aiming for clerical, office, and administrative roles. Emphasis is placed on comfort with hardware concepts, software tools, and digital communication.',
    topics: [
      'Computer fundamentals, hardware overview, and Windows OS',
      'Complete MS Office suite: Word, Excel, and PowerPoint',
      'Internet browsing, email etiquette, and safe online practices',
      'Data entry workflows and practical office assignments',
    ],
    outcomes: [
      'Operate personal computers smoothly for daily office tasks',
      'Manage documents, spreadsheets, and email communications',
      'Build baseline eligibility and confidence for office jobs',
    ],
    idealFor: 'Beginners seeking a well-rounded computer fundamentals diploma.',
  },
  {
    id: 'pgdca',
    title: 'PGDCA',
    category: 'Office & Diplomas',
    level: 'Advanced Diploma',
    mode: 'Classroom & Lab',
    iconName: 'GraduationCap',
    shortDescription:
      'Post Graduate Diploma in Computer Applications integrating office automation, database concepts, accounting, and programming.',
    overview:
      'PGDCA is designed for learners who want deeper, multi-disciplinary computer expertise covering office suites, database management, desktop tools, and core programming logic through guided classroom and lab modules.',
    topics: [
      'Computer fundamentals, operating systems, and office automation',
      'Relational database concepts and structured data handling',
      'Programming fundamentals and logical application development',
      'Business productivity tools and practical lab assignments',
    ],
    outcomes: [
      'Handle varied technical and administrative computing requirements',
      'Bridge the gap between academic study and practical office systems',
      'Strengthen technical readiness for graduate-level career paths',
    ],
    idealFor: 'Graduates and serious learners seeking comprehensive computer training.',
  },
  {
    id: 'photoshop',
    title: 'Photoshop',
    category: 'Accounting & Design',
    level: 'Creative Skills',
    mode: 'Classroom & Lab',
    iconName: 'Image',
    shortDescription:
      'Master photo editing, retouching, layers, masking, colour correction, and social/print visual composition.',
    overview:
      'Learn how to edit, restore, and design crisp visuals using industry-standard raster editing workflows. Practical sessions walk students through layer management, typography, selection precision, and export settings.',
    topics: [
      'Workspace setup, resolution basics, and colour modes (RGB/CMYK)',
      'Layers, selections, masking, and non-destructive editing',
      'Photo retouching, background removal, and colour balance',
      'Poster layouts, banners, social graphics, and print exports',
    ],
    outcomes: [
      'Edit and enhance photographs with clean, natural quality',
      'Design promotional banners, flyers, and studio-ready graphics',
      'Prepare correctly sized files for both digital and print media',
    ],
    idealFor: 'Creative learners, studio assistants, freelancers, and small business owners.',
  },
  {
    id: 'tally',
    title: 'Tally',
    category: 'Accounting & Design',
    level: 'Job Oriented',
    mode: 'Classroom & Lab',
    iconName: 'Calculator',
    shortDescription:
      'Practical computerized accounting training covering company creation, vouchers, ledgers, inventory, and GST workflows.',
    overview:
      'Designed for commerce students and aspiring accountants, this course teaches real-world bookkeeping inside Tally with hands-on practice in voucher entry, inventory tracking, tax configuration, and financial reporting.',
    topics: [
      'Accounting fundamentals, company creation, and ledger groups',
      'Voucher entries: payment, receipt, contra, sales, and purchase',
      'Inventory management, stock items, units, and godowns',
      'GST essentials, trial balance, profit & loss, and balance sheets',
    ],
    outcomes: [
      'Maintain accurate day-to-day business books digitally',
      'Generate clear financial and inventory summary reports',
      'Build practical readiness for accounting and retail roles',
    ],
    idealFor: 'Commerce students, business owners, and accounting job seekers.',
  },
  {
    id: 'dtp',
    title: 'DTP',
    category: 'Accounting & Design',
    level: 'Print & Layout',
    mode: 'Classroom & Lab',
    iconName: 'Layout',
    shortDescription:
      'Desktop Publishing training for brochures, invitations, visiting cards, magazines, and multilingual print layouts.',
    overview:
      'Desktop Publishing combines layout precision with typography skills for the print and publishing sector. Students practice designing ready-to-print materials including cards, pamphlets, booklets, and clean page spreads.',
    topics: [
      'Page layout principles, margins, grids, and print terminology',
      'Typography hierarchy, font pairing, and regional typing workflows',
      'Designing visiting cards, pamphlets, brochures, and invitations',
      'Pre-press checks, colour calibration, and print-ready PDF export',
    ],
    outcomes: [
      'Produce clean, print-ready publications and marketing layouts',
      'Work confidently with commercial print specifications',
      'Prepare for DTP operator, print shop, and freelance roles',
    ],
    idealFor: 'Students interested in publishing, print shops, and local design businesses.',
  },
];

export const WHY_CHOOSE_US: FeatureCard[] = [
  {
    id: 'practical-learning',
    title: 'Practical Learning',
    description:
      'Every core concept is reinforced immediately inside the computer lab so learners retain skills by doing, not just memorizing notes.',
    iconName: 'Laptop',
  },
  {
    id: 'experienced-trainers',
    title: 'Experienced Trainers',
    description:
      'Patient, approachable faculty guide students clearly from foundational basics through complete topic exercises.',
    iconName: 'Users',
  },
  {
    id: 'student-friendly',
    title: 'Student-Friendly Environment',
    description:
      'A welcoming, disciplined, and supportive classroom where beginners feel comfortable asking questions at every step.',
    iconName: 'HeartHandshake',
  },
  {
    id: 'skill-development',
    title: 'Skill Development',
    description:
      'Structured assignments and practice sets build accuracy, typing fluency, problem solving, and real software confidence.',
    iconName: 'TrendingUp',
  },
  {
    id: 'individual-support',
    title: 'Individual Learning Support',
    description:
      'Personal attention during lab hours helps learners clear doubts quickly and progress comfortably at their own pace.',
    iconName: 'Compass',
  },
  {
    id: 'career-oriented',
    title: 'Career-Oriented Training',
    description:
      'Curriculum aligned with practical office tools, accounting software, design tools, and core programming expectations.',
    iconName: 'Briefcase',
  },
];

export const LEARNING_STEPS = [
  {
    number: '01',
    title: 'Choose Your Course',
    description:
      'Pick the right program—from MS Office, Tally, and DTP to C, C++, Java, Python, or full diplomas—aligned with your study or career goal.',
  },
  {
    number: '02',
    title: 'Learn Through Practice',
    description:
      'Attend guided classroom explanations followed directly by hands-on lab sessions where you practice each concept on dedicated systems.',
  },
  {
    number: '03',
    title: 'Build Your Skills',
    description:
      'Complete practical exercises, clear your doubts with faculty support, and leave with reliable technical skills ready for real work.',
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'lab-session',
    src: '/assets/aistudio/4_b834d964.webp',
    title: 'Practical Computer Lab Session',
    caption: 'Students practicing hands-on on desktop stations under trainer supervision.',
    category: 'Lab & Classroom',
    layout: 'wide',
    objectPosition: 'object-center',
  },
  {
    id: 'campus-exterior',
    src: '/assets/aistudio/2_cc58d12b.webp',
    title: 'ANU Technologies Campus Exterior',
    caption: 'Our institute signboard at SKPT Building, Main Road, Narsipatnam.',
    category: 'Campus & Events',
    layout: 'standard',
    objectPosition: 'object-center',
  },
  {
    id: 'student-batch-bright',
    src: '/assets/aistudio/9_fe8f6b11.webp',
    title: 'Classroom Learning Batch',
    caption: 'Students gathered with notebooks during a classroom session.',
    category: 'Student Batches',
    layout: 'standard',
    objectPosition: 'object-top',
  },
  {
    id: 'written-practice',
    src: '/assets/aistudio/3_44a1e961.webp',
    title: 'Assessment & Written Practice',
    caption: 'Students focused on written practice and exercises beside the lab stations.',
    category: 'Lab & Classroom',
    layout: 'tall',
    objectPosition: 'object-top',
  },
  {
    id: 'group-standing',
    src: '/assets/aistudio/5_d86fd22c.webp',
    title: 'Faculty & Student Group',
    caption: 'Students and faculty together inside the ANU Technologies training room.',
    category: 'Student Batches',
    layout: 'standard',
    objectPosition: 'object-top',
  },
  {
    id: 'reception-celebration',
    src: '/assets/aistudio/7_d797c6db.webp',
    title: 'Batch Celebration at Reception',
    caption: 'Students and trainers sharing a celebratory moment at the institute desk.',
    category: 'Campus & Events',
    layout: 'wide',
    objectPosition: 'object-top',
  },
  {
    id: 'clock-presentation',
    src: '/assets/aistudio/6_7f7b2c30.webp',
    title: 'Student Appreciation Moment',
    caption: 'Learners presenting a token of appreciation to faculty inside the classroom.',
    category: 'Campus & Events',
    layout: 'standard',
    objectPosition: 'object-top',
  },
  {
    id: 'batch-frame',
    src: '/assets/aistudio/8_87be125a.webp',
    title: 'Student Batch Snapshot',
    caption: 'A batch of learners seated with notebooks at ANU Technologies.',
    category: 'Student Batches',
    layout: 'standard',
    objectPosition: 'object-center',
  },
  {
    id: 'faculty-selfie',
    src: '/assets/aistudio/11_4b54a0ba.webp',
    title: 'Classroom Community',
    caption: 'Warm classroom camaraderie among students and trainers.',
    category: 'Student Batches',
    layout: 'standard',
    objectPosition: 'object-top',
  },
  {
    id: 'faculty-gift',
    src: '/assets/aistudio/15_d33e5a12.webp',
    title: 'Faculty Felicitation',
    caption: 'Staff and faculty sharing a special presentation moment in the office.',
    category: 'Campus & Events',
    layout: 'standard',
    objectPosition: 'object-top',
  },
  {
    id: 'classroom-group-rotated',
    src: '/assets/aistudio/12_76d144a3.webp',
    title: 'Seated Classroom Batch',
    caption: 'Students seated during an interactive batch session at the institute.',
    category: 'Student Batches',
    layout: 'standard',
    rotate: -90,
    objectPosition: 'object-center',
  },
  {
    id: 'official-banner',
    src: '/assets/aistudio/13_2b9e3c8a.webp',
    title: 'Official Institute Banner',
    caption:
      'ANU Technologies Computer Education banner showing Govt. of AP 327/2016 recognition, contact 9010098230, and listed programs.',
    category: 'Official Records',
    layout: 'contain-dark',
  },
  {
    id: 'iso-certificate',
    src: '/assets/aistudio/14_f4a57aa2.webp',
    title: 'ISO 9001:2015 Certificate Record',
    caption:
      'Quality Management System certificate issued by Certiva Limited (Reg. No: IN11511A, Initial Registration: 13 Oct 2021, Expiry/Recertification Due: 12 Oct 2024).',
    category: 'Official Records',
    layout: 'contain-light',
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'slot-1',
    name: 'Student Name Placeholder',
    role: 'Batch / Year',
    course: 'Programming Course',
    quote:
      'Reserved space for a verified student review. Click Edit Review to add genuine feedback from an ANU Technologies learner.',
    isPlaceholder: true,
  },
  {
    id: 'slot-2',
    name: 'Student Name Placeholder',
    role: 'Batch / Year',
    course: 'MS Office / PGDCA',
    quote:
      'Reserved space for a verified student review. Share authentic thoughts about lab practice, faculty guidance, and learning outcomes.',
    isPlaceholder: true,
  },
  {
    id: 'slot-3',
    name: 'Student Name Placeholder',
    role: 'Batch / Year',
    course: 'Tally / DTP / Photoshop',
    quote:
      'Reserved space for a verified student review. Genuine learner testimonials will appear here once submitted and approved.',
    isPlaceholder: true,
  },
];
