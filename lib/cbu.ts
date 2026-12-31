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

/** Suggestions only: students can type any programme */
export const PROGRAMME_SUGGESTIONS: Partial<Record<(typeof CBU_SCHOOLS)[number], string[]>> = {
  'School of Business': ['Accountancy', 'Banking and Finance', 'Business Administration', 'Marketing', 'Transport and Logistics Management'],
  'School of the Built Environment': ['Architecture', 'Construction Management', 'Quantity Surveying', 'Real Estate Studies', 'Urban and Regional Planning'],
  'School of Engineering': ['Aeronautical Engineering', 'Civil Engineering', 'Electrical Engineering', 'Electromechanical Engineering', 'Mechanical Engineering', 'Mechatronics Engineering', 'Telecommunications'],
  'School of Humanities and Social Sciences': ['Development Studies', 'Economics', 'Hospitality and Tourism Management', 'Laws', 'Musicology', 'Music with Performance', 'Peace and Conflict Studies'],
  'School of Mathematics and Natural Sciences': ['Bioinformatics', 'Biotechnology', 'Chemistry', 'Mathematics', 'Microbiology', 'Physics'],
  'Michael Chilufya Sata School of Medicine': ['Biomedical Sciences', 'Clinical Medicine', 'Dental Surgery', 'Environmental Health', 'Medicine and Surgery', 'Occupational Therapy', 'Physiotherapy', 'Public Health'],
  'School of Mines and Mineral Sciences': ['Chemical Engineering', 'Environmental Engineering', 'Metallurgical Engineering', 'Mining Engineering'],
  'School of Natural Resources': ['Agroforestry', 'Animal Science', 'Fisheries and Aquaculture', 'Forestry', 'Wildlife Management'],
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
