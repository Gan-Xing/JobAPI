// src/common/types/linkedin.types.ts

/** 分页起点（0~975，25步长） */
export type LinkedInStart =
  | '0' | '25' | '50' | '75' | '100' | '125' | '150' | '175' | '200'
  | '225' | '250' | '275' | '300' | '325' | '350' | '375' | '400'
  | '425' | '450' | '475' | '500' | '525' | '550' | '575' | '600'
  | '625' | '650' | '675' | '700' | '725' | '750' | '775' | '800'
  | '825' | '850' | '875' | '900' | '925' | '950' | '975';

/** 薪资级别 */
export type SalaryLevel =
  | '40K+' | '60K+' | '80K+' | '100K+' | '120K+'
  | '140K+' | '160K+' | '180K+' | '200K+';

export const salaryLevelMap: Record<SalaryLevel, string> = {
  '40K+': '1',
  '60K+': '2',
  '80K+': '3',
  '100K+': '4',
  '120K+': '5',
  '140K+': '6',
  '160K+': '7',
  '180K+': '8',
  '200K+': '9',
};

export type WorkPlaceType = 'onSite' | 'remote' | 'hybrid';
export const workPlaceTypeMap: Record<WorkPlaceType, string> = {
  onSite: '1',
  remote: '2',
  hybrid: '3',
};

export type JobType = 'contract' | 'fullTime' | 'partTime' | 'temporary' | 'volunteer';
export const jobTypeMap: Record<JobType, string> = {
  contract: 'C',
  fullTime: 'F',
  partTime: 'P',
  temporary: 'T',
  volunteer: 'V',
};

export type DatePosted = '' | '24h' | '7d' | '30d';
export const datePostedMap: Record<DatePosted, string> = {
  '': '',
  '24h': 'r86400',
  '7d': 'r604800',
  '30d': 'r2592000',
};

export type ExperienceLevel = 'internship' | 'entry' | 'associate' | 'midSenior' | 'director' | 'executive';
export const experienceLevelMap: Record<ExperienceLevel, string> = {
  internship: '1',
  entry: '2',
  associate: '3',
  midSenior: '4',
  director: '5',
  executive: '6',
};

export type SortType = 'relevance' | 'recent';
export const sortMap: Record<SortType, string> = {
  relevance: 'R',
  recent: 'DD',
};

export const ALLOWED_STARTS: LinkedInStart[] = Array.from(
  { length: 40 },
  (_, i) => (i * 25).toString() as LinkedInStart
);

export const WorkPlaceTypeArr = ['onSite', 'remote', 'hybrid'] as const;
export const JobTypeArr = ['contract', 'fullTime', 'partTime', 'temporary', 'volunteer'] as const;
export const ExperienceLevelArr = ['internship', 'entry', 'associate', 'midSenior', 'director', 'executive'] as const;