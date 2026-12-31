/** Copperbelt University facts used by member registration and the directory */

/** The 12 academic units listed on cbu.ac.zm/programmes (checked 31 Dec 2026) */
export const CBU_SCHOOLS = [
  'School of Business',
  'School of the Built Environment',
  'School of Engineering',
  'School of Graduate Studies',
  'School of Humanities and Social Sciences',
  'School of Information and Communication Technology',
  'School of Mathematics and Natural Sciences',
  'Michael Chilufya Sata School of Medicine',
  'School of Mines and Mineral Sciences',
  'School of Natural Resources',
  'Dag Hammarskjöld Institute for Peace and Conflict Studies',
  'Directorate of Distance Education and Open Learning',
] as const

/**
 * Programmes under each school, for the register form's dropdown.
 * Compiled 31 Dec 2026 from the programme pages on cbu.ac.zm. Some of those pages disagree or are
 * out of date, so the form always offers "My programme isn't listed" too. An empty list (graduate
 * studies) shows a text box instead.
 */
export const CBU_PROGRAMMES: Record<(typeof CBU_SCHOOLS)[number], readonly string[]> = {
  'School of Business': [
    'Accountancy', 'Banking and Finance', 'Business Administration', 'Business and Project Management', 'Human Resource Management', 'Marketing',
    'Pensions and Insurance', 'Production and Operations Management', 'Public Procurement', 'Purchasing and Supply', 'Transport and Logistics Management',
  ],
  'School of the Built Environment': ['Architecture', 'Construction Management', 'Quantity Surveying', 'Real Estate Studies', 'Urban and Regional Planning'],
  'School of Engineering': [
    'Aeronautical Engineering', 'Civil Engineering', 'Construction', 'Electrical and Electronics Engineering', 'Electromechanical Engineering',
    'Mechanical Engineering', 'Mechatronics Engineering', 'Telecommunications and Electronics Engineering',
    'Diploma in Aeronautical Engineering', 'Diploma in Telecommunications',
  ],
  'School of Graduate Studies': [],
  'School of Humanities and Social Sciences': [
    'Development Studies', 'Economics', 'Governance and Social Development', 'Hospitality and Tourism Management', 'Laws', 'Music with Education',
    'Music with Performance', 'Musicology', 'Peace and Conflict Studies', 'Public Administration',
  ],
  'School of Information and Communication Technology': [
    'Computer Engineering', 'Computer Science', 'ICT with Education', 'Information Systems', 'Information Technology', 'Diploma in Information Technology',
  ],
  'School of Mathematics and Natural Sciences': [
    'Biodiversity and Ecology', 'Bioinformatics', 'Biology', 'Biology with Education', 'Biotechnology', 'Chemistry', 'Chemistry with Education',
    'Entomology', 'Mathematics', 'Mathematics with Education', 'Microbiology', 'Physics', 'Physics with Education',
  ],
  'Michael Chilufya Sata School of Medicine': [
    'Biomedical Sciences', 'Clinical Medicine', 'Dental Surgery', 'Environmental Health', 'Medicine and Surgery', 'Occupational Therapy', 'Physiotherapy', 'Public Health',
  ],
  'School of Mines and Mineral Sciences': [
    'Chemical Engineering', 'Environmental Engineering', 'Geomatics Engineering', 'Metallurgical Engineering', 'Mining and Exploration Geology', 'Mining Engineering',
  ],
  'School of Natural Resources': [
    'Agriculture (Agronomy)', 'Agroforestry', 'Animal Science', 'Aquatic Resources Science and Management', 'Bioenergy Science', 'Fisheries and Aquaculture',
    'Forestry and Environmental Management', 'Natural Resources Management and Climate Change', 'Plant and Environmental Sciences', 'Wildlife Management', 'Wood Science and Technology',
  ],
  'Dag Hammarskjöld Institute for Peace and Conflict Studies': [
    'Peace and Conflict Studies', 'MA in Peace and Conflict Studies', 'PhD in Governance, Peace and Development',
  ],
  'Directorate of Distance Education and Open Learning': [
    'Business Studies with Education', 'Chemical Engineering', 'Environmental Engineering', 'Human Resource Management', 'ICT with Education', 'Laws',
    'Mathematics Education', 'Metallurgical Engineering', 'Mining Engineering', 'Peace and Conflict Studies', 'Pensions and Insurance', 'Public Administration', 'Transport and Logistics Management',
  ],
}

export const YEARS_OF_STUDY = [1, 2, 3, 4, 5] as const

export const RESIDENCE_LABEL = {
  campus: 'Campus hostel',
  boarding_house: 'Boarding house',
  home: 'Home or other',
} as const
export type ResidenceType = keyof typeof RESIDENCE_LABEL

export const CHURCH_STATUS_LABEL = {
  baptised: 'Baptised SDA member',
  not_baptised: 'SDA, not yet baptised',
  visitor: 'Another church or just exploring',
} as const
export type ChurchStatus = keyof typeof CHURCH_STATUS_LABEL

export const GENDER_LABEL = { female: 'Female', male: 'Male' } as const
export type Gender = keyof typeof GENDER_LABEL
