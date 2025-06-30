"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobService = void 0;
// src/modules/job/job.service.ts
const axios_1 = __importDefault(require("axios"));
const cheerio_1 = require("cheerio");
const config_default_1 = __importDefault(require("@/config/config.default"));
const linkedin_mapper_1 = require("@/common/utils/linkedin-mapper");
const linkedin_types_1 = require("@/common/types/linkedin.types");
const normalize_1 = require("@/common/utils/normalize");
const delayManager_1 = require("@/common/utils/delayManager");
const logger_1 = require("@/common/utils/logger");
var SalaryCurrency;
(function (SalaryCurrency) {
    SalaryCurrency["USD"] = "USD";
    SalaryCurrency["EUR"] = "EUR";
    SalaryCurrency["GBP"] = "GBP";
    SalaryCurrency["CNY"] = "CNY";
    SalaryCurrency["JPY"] = "JPY";
    SalaryCurrency["INR"] = "INR";
    SalaryCurrency["CHF"] = "CHF";
    SalaryCurrency["PLN"] = "PLN";
    SalaryCurrency["SEK"] = "SEK";
    SalaryCurrency["AED"] = "AED";
    SalaryCurrency["AFN"] = "AFN";
    SalaryCurrency["ALL"] = "ALL";
    SalaryCurrency["AMD"] = "AMD";
    SalaryCurrency["ANG"] = "ANG";
    SalaryCurrency["AOA"] = "AOA";
    SalaryCurrency["ARS"] = "ARS";
})(SalaryCurrency || (SalaryCurrency = {}));
var SalaryPeriod;
(function (SalaryPeriod) {
    SalaryPeriod["YEAR"] = "YEAR";
    SalaryPeriod["MONTH"] = "MONTH";
    SalaryPeriod["WEEK"] = "WEEK";
    SalaryPeriod["DAY"] = "DAY";
    SalaryPeriod["HOUR"] = "HOUR";
})(SalaryPeriod || (SalaryPeriod = {}));
class JobService {
    constructor() {
        this.logger = (0, logger_1.createLogger)('JobService');
        // 初始化延迟管理器 - 使用激进模式（0延迟）
        this.delayManager = (0, delayManager_1.getDelayManager)({ profile: 'aggressive', adaptive: true });
        // 创建优化的 LinkedIn 客户端 - 基于 linkedinAPI-fast.js
        this.linkedinClient = axios_1.default.create({
            timeout: config_default_1.default.linkedin.timeout,
            headers: config_default_1.default.linkedin.defaultHeaders
        });
        this.logger.info('JobService初始化完成，启用激进模式（0延迟）和反反爬措施');
    }
    /**
     * 抓取 LinkedIn 招聘列表并解析为简要信息
     */
    async searchJobs(params) {
        // 参数标准化和验证
        const validatedParams = {
            ...params,
            // 多选参数标准化为数组
            workPlaceTypes: (0, normalize_1.toUnionArray)(params.workPlaceTypes, linkedin_types_1.WorkPlaceTypeArr),
            jobTypes: (0, normalize_1.toUnionArray)(params.jobTypes, linkedin_types_1.JobTypeArr),
            experienceLevels: (0, normalize_1.toUnionArray)(params.experienceLevels, linkedin_types_1.ExperienceLevelArr),
            // 确保 salaryLevel 是有效的
            salaryLevel: params.salaryLevel && Object.keys(linkedin_types_1.salaryLevelMap).includes(params.salaryLevel)
                ? params.salaryLevel
                : undefined,
            // 确保 datePosted 是有效的
            datePosted: params.datePosted && Object.keys(linkedin_types_1.datePostedMap).includes(params.datePosted)
                ? params.datePosted
                : undefined,
            // 确保 distance 是有效的
            distance: params.distance && ['0', '5', '10', '25', '50', '100'].includes(params.distance)
                ? params.distance
                : undefined,
            // 确保 sort 是有效的
            sort: params.sort && Object.keys(linkedin_types_1.sortMap).includes(params.sort)
                ? params.sort
                : undefined
        };
        const queryObj = (0, linkedin_mapper_1.mapToLinkedInQuery)(validatedParams);
        const url = config_default_1.default.linkedin.apiBase +
            '/seeMoreJobPostings/search?' +
            new URLSearchParams(queryObj).toString();
        this.logger.debug({ params: validatedParams }, '开始搜索招聘职位');
        try {
            // 智能延迟 - 防反爬
            await this.delayManager.delay('search');
            const networkStartTime = Date.now();
            const { data: html } = await this.linkedinClient.get(url);
            const networkTime = Date.now() - networkStartTime;
            const jobs = this.parseJobCards(html);
            // 记录请求结果用于自适应调整
            this.delayManager.recordRequest(true, networkTime, 'search');
            this.logger.debug({
                jobCount: jobs.length,
                networkTime,
                params: validatedParams
            }, '搜索完成');
            return {
                jobs
            };
        }
        catch (error) {
            this.delayManager.recordRequest(false, 0, 'search');
            this.logger.error({
                error: error.message,
                params: validatedParams
            }, '搜索失败');
            throw error;
        }
    }
    /**
     * 获取职位详细信息
     */
    async getJobDetail(jobId, retries = 2) {
        const url = `${config_default_1.default.linkedin.apiBase}/jobPosting/${jobId}`;
        this.logger.debug({ jobId }, '开始获取职位详情');
        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                // 智能延迟
                await this.delayManager.delay('detail');
                const networkStartTime = Date.now();
                const { data: html } = await this.linkedinClient.get(url);
                const networkTime = Date.now() - networkStartTime;
                const $ = (0, cheerio_1.load)(html);
                // 记录请求结果
                this.delayManager.recordRequest(true, networkTime, 'detail');
                this.logger.debug({ jobId, networkTime }, '职位详情获取完成');
                return this.parseJobDetail($, jobId);
            }
            catch (error) {
                this.delayManager.recordRequest(false, 0, 'detail');
                if (attempt < retries) {
                    this.logger.warn({
                        jobId,
                        attempt: attempt + 1,
                        error: error.message
                    }, '获取详情失败，正在重试');
                    continue;
                }
                this.logger.error({
                    jobId,
                    error: error.message,
                    attempts: retries + 1
                }, '获取详情最终失败');
                throw error;
            }
        }
    }
    /** 解析 HTML 列表页，提取卡片信息 */
    parseJobCards(html) {
        const $ = (0, cheerio_1.load)(html);
        const jobs = [];
        $('li').each((_, li) => {
            const base = $(li).find('div.base-card');
            const entityUrn = base.attr('data-entity-urn');
            if (!entityUrn)
                return;
            const jobId = entityUrn.split(':').pop();
            if (!jobId)
                return;
            // 优化的公司名和公司URL提取
            const companyEl = $(li).find('.base-search-card__subtitle a');
            const company = companyEl.length > 0
                ? companyEl.text().trim()
                : $(li).find('.base-search-card__subtitle').text().trim();
            // 提取公司URL
            const companyUrl = companyEl.length > 0 ? companyEl.attr('href') : null;
            // 优化的发布时间提取
            const postedEl = $(li).find('time.job-search-card__listdate');
            const postedAt = postedEl.attr('datetime');
            const jobUrl = $(li).find('a.base-card__full-link').attr('href') ||
                `https://www.linkedin.com/jobs/view/${jobId}`;
            jobs.push({
                jobId,
                jobTitle: $(li).find('.base-search-card__title').text().trim(),
                jobUrl,
                company,
                companyUrl,
                location: $(li).find('.job-search-card__location').text().trim(),
                postedAt
            });
        });
        return jobs;
    }
    /** 解析职位详情页 */
    parseJobDetail($, jobId) {
        // 提取基础信息
        const jobCriteria = this.extractJobCriteria($);
        // 从 jobCriteria 中提取并映射值
        const seniority = jobCriteria['Seniority level'] || null;
        const employmentType = jobCriteria['Employment type'] || null;
        const jobFunction = jobCriteria['Job function'] || null;
        const industries = jobCriteria['Industries'] || null;
        // 解析薪资信息
        const salaryString = this.extractSalary($);
        const salaryInfo = this.parseSalaryInfo(salaryString);
        return {
            jobId,
            jobTitle: this.extractTitle($),
            company: this.extractCompany($),
            companyUrl: this.extractCompanyUrl($),
            companyLogo: this.extractCompanyLogo($),
            location: this.extractLocation($),
            detailUrl: this.extractDetailUrl($, jobId),
            description: this.extractDescription($),
            applicantsCount: this.extractApplicantsCount($),
            salaryRange: salaryString,
            isRemote: this.detectRemoteWork($),
            seniority,
            employmentType,
            jobFunction,
            industries,
            salaryMin: salaryInfo.salaryMin,
            salaryMax: salaryInfo.salaryMax,
            salaryCurrency: salaryInfo.salaryCurrency,
            salaryPeriod: salaryInfo.salaryPeriod
        };
    }
    extractTitle($) {
        return this.pickText($, [
            '.top-card-layout__title',
            '.jobs-unified-top-card__job-title'
        ]) || '';
    }
    extractCompany($) {
        return this.pickText($, [
            '.topcard__org-name-link',
            '.jobs-unified-top-card__company-name'
        ]) || '';
    }
    extractCompanyUrl($) {
        return $('a.topcard__org-name-link').attr('href') || null;
    }
    extractCompanyLogo($) {
        // 尝试多种可能的logo选择器
        const logoSelectors = [
            'img[data-delayed-url*="company-logo"]',
            '.artdeco-entity-image[data-delayed-url]',
            '.top-card-layout img[data-delayed-url]',
            'img[alt*="logo" i]',
            'img[src*="company-logo"]'
        ];
        for (const selector of logoSelectors) {
            const logoImg = $(selector).first();
            if (logoImg.length > 0) {
                const logoUrl = logoImg.attr('data-delayed-url') || logoImg.attr('src');
                if (logoUrl)
                    return logoUrl;
            }
        }
        return null;
    }
    extractLocation($) {
        return this.pickText($, [
            'span.topcard__flavor--bullet',
            '.jobs-unified-top-card__subtitle-primary'
        ]);
    }
    extractDescription($) {
        return this.pickText($, [
            '.show-more-less-html__markup',
            '.description__text',
            '.jobs-description-content__text',
            '.jobs-description__content',
            '.jobs-box__html-content',
            '.job-description'
        ]) || '未找到描述';
    }
    extractApplicantsCount($) {
        const applicantsRaw = this.pickText($, [
            '.num-applicants__caption',
            '.jobs-unified-top-card__applicant-count',
            '.jobs-company-hiring__applicant-count',
            '.job-analytics__applicant-count',
            '.applicant-count'
        ]) || '未找到';
        return applicantsRaw.replace(/[^\d,.]+/g, '');
    }
    extractSalary($) {
        return this.pickText($, [
            '.compensation__salary',
            '.jobs-unified-top-card__salary-details',
            '.job-details-jobs-unified-top-card__job-insight',
            '.salary-range',
            '.job-salary'
        ]) || '未找到';
    }
    extractJobCriteria($) {
        const criteria = {};
        $('.description__job-criteria-item').each((_, node) => {
            const $node = $(node);
            const header = $node.find('.description__job-criteria-subheader').text().trim();
            const value = $node.find('.description__job-criteria-text').text().trim();
            if (header && value) {
                criteria[header] = value;
            }
        });
        return criteria;
    }
    detectRemoteWork($) {
        const pageText = $.text().toLowerCase().replace(/\s+/g, ' ');
        return /(remote|远程|work from home|télétravail|homeoffice|remoto)/.test(pageText);
    }
    extractDetailUrl($, jobId) {
        const primaryLink = $('a.topcard__link').attr('href') || null;
        const jobUrl = primaryLink || `https://www.linkedin.com/jobs/view/${jobId}`;
        return jobUrl;
    }
    // 通用辅助函数
    pickText($, selectors) {
        for (const selector of selectors) {
            const text = $(selector).first().text().trim();
            if (text)
                return text;
        }
        return null;
    }
    // 解析薪资字符串 - 参考 RemoteJobs/utils/salaryConverter.js
    parseSalaryString(salaryString) {
        if (!salaryString || typeof salaryString !== 'string')
            return null;
        salaryString = salaryString.trim();
        // 1. 区间形式
        const rangePattern = new RegExp([
            '([¥€£$₹CHFPLNSEK]{0,3})\\s*([\\d,\\.Kk]+)\\s*(?:\\/|/|每)?\\s*([a-zA-Z\\u4e00-\\u9fa5]*)?', // 左
            '\\s*[-–—~－到至]+\\s*', // 连接符
            '([¥€£$₹CHFPLNSEK]{0,3})\\s*([\\d,\\.Kk]+)\\s*(?:\\/|/|每)?\\s*([a-zA-Z\\u4e00-\\u9fa5]*)?' // 右
        ].join(''));
        let match = salaryString.match(rangePattern);
        if (match) {
            let currency = match[1] || match[4] || '';
            let amount1 = parseFloat((match[2] || '').replace(/,/g, '').replace(/k/i, '000'));
            let amount2 = parseFloat((match[5] || '').replace(/,/g, '').replace(/k/i, '000'));
            let period = (match[3] || match[6] || '').toLowerCase();
            // 月薪
            if (/月|mo|month|monthly|per month|pm|mth/i.test(period))
                period = 'mo';
            // 年薪
            if (/年|ann|yr|year|annual|annually|yearly|per year|pa|annum/i.test(period))
                period = 'yr';
            // 日薪
            if (/天|日|day|daily|per day|pd/i.test(period))
                period = 'daily';
            // 时薪
            if (/时|h|hr|hrs|hour|hourly|per hour|ph/i.test(period))
                period = 'hr';
            // 周薪
            if (/周|星期|week|weekly|per week|pw|wk/i.test(period))
                period = 'week';
            return {
                currency: currency.trim(),
                amount1,
                amount2: amount2 == null ? amount1 : amount2,
                period
            };
        }
        // 2. 单值形式
        const singlePattern = /([¥€£$₹CHFPLNSEK]{0,3})\s*([\d,.Kk]+)\s*(?:\/|每|\/)\s*([a-zA-Z\u4e00-\u9fa5]*)?/;
        match = salaryString.match(singlePattern);
        if (match) {
            let currency = match[1] || '';
            let amount1 = parseFloat((match[2] || '').replace(/,/g, '').replace(/k/i, '000'));
            let period = (match[3] || '').toLowerCase();
            if (/月/.test(period))
                period = 'mo';
            if (/年|ann|yr|year/i.test(period))
                period = 'yr';
            if (/天|日|dai|day/i.test(period))
                period = 'daily';
            if (/时|h|hour/i.test(period))
                period = 'hr';
            if (/周|星期|week/i.test(period))
                period = 'week';
            return {
                currency: currency.trim(),
                amount1,
                amount2: amount1,
                period
            };
        }
        return null;
    }
    // 标准化货币代码
    normalizeCurrency(currency) {
        const currencyMap = {
            '$': SalaryCurrency.USD,
            'USD': SalaryCurrency.USD,
            'US$': SalaryCurrency.USD,
            '€': SalaryCurrency.EUR,
            'EUR': SalaryCurrency.EUR,
            '£': SalaryCurrency.GBP,
            'GBP': SalaryCurrency.GBP,
            '¥': SalaryCurrency.CNY,
            '￥': SalaryCurrency.CNY,
            'CNY': SalaryCurrency.CNY,
            'RMB': SalaryCurrency.CNY,
            'JPY': SalaryCurrency.JPY,
            '₹': SalaryCurrency.INR,
            'INR': SalaryCurrency.INR,
            'CHF': SalaryCurrency.CHF,
            'PLN': SalaryCurrency.PLN,
            'SEK': SalaryCurrency.SEK
        };
        const normalized = currency.replace(/[\s\u00A0]/g, '').toUpperCase();
        return currencyMap[normalized] || null;
    }
    // 标准化薪资周期
    normalizePeriod(period) {
        const periodMap = {
            // 时薪
            'hr': SalaryPeriod.HOUR,
            'hrs': SalaryPeriod.HOUR,
            'h': SalaryPeriod.HOUR,
            'hour': SalaryPeriod.HOUR,
            'hourly': SalaryPeriod.HOUR,
            'per hour': SalaryPeriod.HOUR,
            'ph': SalaryPeriod.HOUR,
            // 日薪
            'daily': SalaryPeriod.DAY,
            'day': SalaryPeriod.DAY,
            'per day': SalaryPeriod.DAY,
            'pd': SalaryPeriod.DAY,
            // 周薪
            'week': SalaryPeriod.WEEK,
            'weekly': SalaryPeriod.WEEK,
            'per week': SalaryPeriod.WEEK,
            'pw': SalaryPeriod.WEEK,
            'wk': SalaryPeriod.WEEK,
            // 月薪
            'mo': SalaryPeriod.MONTH,
            'month': SalaryPeriod.MONTH,
            'monthly': SalaryPeriod.MONTH,
            'per month': SalaryPeriod.MONTH,
            'pm': SalaryPeriod.MONTH,
            'mth': SalaryPeriod.MONTH,
            // 年薪
            'yr': SalaryPeriod.YEAR,
            'year': SalaryPeriod.YEAR,
            'annually': SalaryPeriod.YEAR,
            'annual': SalaryPeriod.YEAR,
            'yearly': SalaryPeriod.YEAR,
            'per year': SalaryPeriod.YEAR,
            'pa': SalaryPeriod.YEAR,
            'annum': SalaryPeriod.YEAR,
            'ann': SalaryPeriod.YEAR
        };
        return periodMap[period.toLowerCase()] || null;
    }
    // 综合解析薪资信息
    parseSalaryInfo(salaryString) {
        if (!salaryString || salaryString === '未找到') {
            return {
                salaryMin: null,
                salaryMax: null,
                salaryCurrency: null,
                salaryPeriod: null
            };
        }
        const parsed = this.parseSalaryString(salaryString);
        if (!parsed) {
            return {
                salaryMin: null,
                salaryMax: null,
                salaryCurrency: null,
                salaryPeriod: null
            };
        }
        const currency = this.normalizeCurrency(parsed.currency);
        const period = this.normalizePeriod(parsed.period);
        const min = Math.min(parsed.amount1, parsed.amount2);
        const max = Math.max(parsed.amount1, parsed.amount2);
        return {
            salaryMin: isNaN(min) ? null : Math.round(min),
            salaryMax: isNaN(max) ? null : Math.round(max),
            salaryCurrency: currency,
            salaryPeriod: period
        };
    }
}
exports.JobService = JobService;
