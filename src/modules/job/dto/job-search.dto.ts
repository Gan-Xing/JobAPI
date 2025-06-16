// src/modules/job/dto/job-search.dto.ts

import {
  SalaryLevel,
  WorkPlaceType,
  JobType,
  DatePosted,
  ExperienceLevel,
  SortType,
  LinkedInStart,
} from '../../../common/types/linkedin.types';

export interface JobSearchParams {
  /** 搜索关键词 */
  keywords: string;
  /** 地区ID，平台为linkedin时优先，默认92000000 */
  geoId?: string;
  /** 平台，默认 'linkedin' */
  platform?: 'linkedin' | string;
  /** 分页起点，必须为0到975的25整数倍，字符串类型 */
  start?: LinkedInStart;
  /** 薪资筛选，展示值 */
  salaryLevel?: SalaryLevel;
  /** 工作类型，可以多选 */
  workPlaceTypes?: WorkPlaceType[];
  /** 职位类型，可以多选 */
  jobTypes?: JobType[];
  /** 发布时间，只能单选 */
  datePosted?: DatePosted;
  /** 经验等级，可以多选 */
  experienceLevels?: ExperienceLevel[];
  /** 精确地点过滤，城市/地区ID，英文逗号分隔 */
  cityIds?: string;
  /** 公司ID过滤，英文逗号分隔 */
  companyIds?: string;
  /** 职能过滤，英文逗号分隔 */
  functionIds?: string;
  /** 行业过滤，英文逗号分隔 */
  industryIds?: string;
  /** Title过滤，英文逗号分隔，可填titleId或title名称 */
  titleFilter?: string;
  /** 距离过滤，单位英里，枚举字符串 */
  distance?: '0' | '5' | '10' | '25' | '50' | '100';
  /** 排序方式 R=相关性，DD=最新 */
  sort?: SortType;
  /** 其它参数可自定义扩展 */
  [key: string]: any;
}