// src/modules/job/job.service.ts
import axios from 'axios';
import { load } from 'cheerio'; 
import cfg from '../../config/config.default';
import { JobSearchParams } from './dto/job-search.dto';
import { mapToLinkedInQuery } from '../../common/utils/linkedin-mapper';
import { 
  WorkPlaceTypeArr, 
  JobTypeArr, 
  ExperienceLevelArr 
} from '../../common/types/linkedin.types';
import { toUnionArray } from '../../common/utils/normalize';  

export class JobService {
  /**
   * 抓取 LinkedIn 招聘列表并解析为简要信息
   */
  async searchJobs(params: JobSearchParams) {
    // 多选参数标准化为数组
    params.workPlaceTypes = toUnionArray(params.workPlaceTypes, WorkPlaceTypeArr);
    params.jobTypes = toUnionArray(params.jobTypes, JobTypeArr);
    params.experienceLevels = toUnionArray(params.experienceLevels, ExperienceLevelArr);

    const queryObj = mapToLinkedInQuery(params);
    const url =
      cfg.linkedinApiBase +
      '/seeMoreJobPostings/search?' +
      new URLSearchParams(queryObj).toString();

    console.time('网络请求');
    const { data: html } = await axios.get(url, {
      headers: cfg.defaultHeaders,
    });
    console.timeEnd('网络请求');

    console.time('HTML解析');
    const jobs = this.parseJobCards(html);
    console.timeEnd('HTML解析');

    return jobs;
  }

  /** 解析 HTML 列表页，提取卡片信息 */
  private parseJobCards(html: string) {
    // ✅ 用 load 取代 cheerio.load
    const $ = load(html);
    const jobs: any[] = [];

    $('li').each((_, li) => {
      const base = $(li).find('div.base-card');
      const id = base.attr('data-entity-urn')?.split(':').pop();
      // const refId = base.attr('data-reference-id');
      if (!id) return;

      const jobLink =
        $(li).find('a.base-card__full-link').attr('href') ??
        `https://www.linkedin.com/jobs/view/${id}`;
      jobs.push({
        id,
        title: $(li).find('.base-search-card__title').text().trim(),
        company: $(li).find('.base-search-card__subtitle').text().trim(),
        location: $(li).find('.job-search-card__location').text().trim(),
        jobLink,
        postedAt: $(li).find('time').attr('datetime') ?? '',
        // detailApi:
        //   refId &&
        //   `${cfg.linkedinApiBase}/jobPosting/${id}?refId=${encodeURIComponent(
        //     refId.trim(),
        //   )}`,
      });
    });

    return jobs;
  }
}