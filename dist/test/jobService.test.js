"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = __importDefault(require("axios"));
const job_service_1 = require("@/modules/job/job.service");
// 模拟axios
jest.mock('axios');
const mockedAxios = axios_1.default;
// 模拟DelayManager
jest.mock('@/common/utils/delayManager', () => ({
    getDelayManager: jest.fn(() => ({
        delay: jest.fn().mockResolvedValue(0),
        recordRequest: jest.fn(),
        switchProfile: jest.fn()
    })),
    DelayManager: jest.fn().mockImplementation(() => ({
        delay: jest.fn().mockResolvedValue(0),
        recordRequest: jest.fn(),
        switchProfile: jest.fn()
    }))
}));
describe('JobService', () => {
    let jobService;
    let mockAxiosInstance;
    beforeEach(() => {
        // 重置所有模拟
        jest.clearAllMocks();
        // 模拟axios实例
        mockAxiosInstance = {
            get: jest.fn(),
            defaults: {
                headers: {}
            }
        };
        mockedAxios.create.mockReturnValue(mockAxiosInstance);
        jobService = new job_service_1.JobService();
    });
    describe('构造函数', () => {
        test('应该正确初始化服务', () => {
            expect(jobService).toBeDefined();
            expect(mockedAxios.create).toHaveBeenCalledWith({
                timeout: 30000,
                headers: expect.objectContaining({
                    'User-Agent': expect.stringContaining('Chrome'),
                    'Accept': expect.any(String),
                    'Accept-Language': 'en-US,en;q=0.9'
                })
            });
        });
    });
    describe('searchJobs', () => {
        const mockSearchParams = {
            keywords: 'frontend developer',
            location: 'Worldwide'
        };
        const mockHtmlResponse = `
      <html>
        <body>
          <li>
            <div class="base-card" data-entity-urn="urn:li:job:123456789" data-reference-id="test-ref">
              <a class="base-card__full-link" href="https://linkedin.com/jobs/view/123456789"></a>
              <h3 class="base-search-card__title">Frontend Developer</h3>
              <h4 class="base-search-card__subtitle">
                <a class="hidden-nested-link" href="https://www.linkedin.com/company/test-company?trk=public_jobs_jserp-result_job-search-card-subtitle">Test Company</a>
              </h4>
              <span class="job-search-card__location">San Francisco, CA</span>
              <time class="job-search-card__listdate" datetime="2024-06-16T10:00:00Z">1 day ago</time>
            </div>
          </li>
        </body>
      </html>
    `;
        test('应该成功搜索职位', async () => {
            mockAxiosInstance.get.mockResolvedValue({ data: mockHtmlResponse });
            const result = await jobService.searchJobs(mockSearchParams);
            expect(result).toHaveProperty('jobs');
            expect(Array.isArray(result.jobs)).toBe(true);
            expect(result.jobs).toHaveLength(1);
            expect(result.jobs[0]).toMatchObject({
                jobId: '123456789',
                jobTitle: 'Frontend Developer',
                company: 'Test Company',
                companyUrl: 'https://www.linkedin.com/company/test-company?trk=public_jobs_jserp-result_job-search-card-subtitle',
                location: 'San Francisco, CA'
            });
        });
        test('应该处理网络错误', async () => {
            const networkError = new Error('Network Error');
            mockAxiosInstance.get.mockRejectedValue(networkError);
            await expect(jobService.searchJobs(mockSearchParams)).rejects.toThrow('Network Error');
        });
        test('应该处理空的HTML响应', async () => {
            mockAxiosInstance.get.mockResolvedValue({ data: '<html><body></body></html>' });
            const result = await jobService.searchJobs(mockSearchParams);
            expect(result.jobs).toHaveLength(0);
        });
        test('应该正确处理多选参数', async () => {
            const paramsWithArrays = {
                keywords: 'developer',
                workPlaceTypes: ['remote', 'hybrid'],
                jobTypes: ['fullTime', 'contract'],
                experienceLevels: ['internship', 'entry', 'associate', 'midSenior', 'director', 'executive']
            };
            mockAxiosInstance.get.mockResolvedValue({ data: mockHtmlResponse });
            const result = await jobService.searchJobs(paramsWithArrays);
            expect(result).toHaveProperty('jobs');
            expect(mockAxiosInstance.get).toHaveBeenCalledWith(expect.stringContaining('keywords=developer'));
        });
        test('应该处理缺少必要字段的职位卡片', async () => {
            const invalidHtml = `
        <html>
          <body>
            <li>
              <div class="base-card">
                <!-- 没有 data-entity-urn -->
                <h3 class="base-search-card__title">Invalid Job</h3>
              </div>
            </li>
          </body>
        </html>
      `;
            mockAxiosInstance.get.mockResolvedValue({ data: invalidHtml });
            const result = await jobService.searchJobs(mockSearchParams);
            expect(result.jobs).toHaveLength(0);
        });
    });
    describe('getJobDetail', () => {
        const mockJobDetailHtml = `
      <html>
        <body>
          <div class="show-more-less-html__markup">
            This is a detailed job description for a frontend developer position.
          </div>
          <div class="compensation__salary">$80,000 - $120,000</div>
          <span class="num-applicants__caption">50 applicants</span>
          <div class="description__job-criteria-item">
            <h3 class="description__job-criteria-subheader">Seniority level</h3>
            <span class="description__job-criteria-text">Mid-Senior level</span>
          </div>
          <div class="description__job-criteria-item">
            <h3 class="description__job-criteria-subheader">Employment type</h3>
            <span class="description__job-criteria-text">Full-time</span>
          </div>
        </body>
      </html>
    `;
        it('应该成功获取职位详情', async () => {
            mockAxiosInstance.get.mockResolvedValue({ data: mockJobDetailHtml });
            const jobService = new job_service_1.JobService();
            const result = await jobService.getJobDetail('123456789');
            expect(result).toBeDefined();
            expect(result.jobId).toBe('123456789');
            expect(result.description).toContain('frontend developer');
            expect(result.salaryRange).toBe('$80,000 - $120,000');
            expect(result.applicantsCount).toBe('50');
        });
        it('应该处理网络错误', async () => {
            const networkError = new Error('Detail Network Error');
            mockAxiosInstance.get.mockRejectedValue(networkError);
            const jobService = new job_service_1.JobService();
            await expect(jobService.getJobDetail('123456789')).rejects.toThrow('Detail Network Error');
        });
        it('应该处理无效的职位ID', async () => {
            mockAxiosInstance.get.mockResolvedValue({ data: '<html><body></body></html>' });
            const jobService = new job_service_1.JobService();
            const result = await jobService.getJobDetail('123456789');
            expect(result).toBeDefined();
            expect(result.jobId).toBe('123456789');
            expect(result.description).toBe('未找到描述');
        });
    });
    describe('数据提取方法', () => {
        describe('extractDescription', () => {
            test('应该从多个选择器中提取描述', () => {
                const mockHtml = `
          <div class="show-more-less-html__markup">Test description</div>
        `;
                const cheerio = require('cheerio');
                const $ = cheerio.load(mockHtml);
                const description = jobService['extractDescription']($);
                expect(description).toBe('Test description');
            });
            test('应该在找不到描述时返回默认值', () => {
                const cheerio = require('cheerio');
                const $ = cheerio.load('<html></html>');
                const description = jobService['extractDescription']($);
                expect(description).toBe('未找到描述');
            });
        });
        describe('extractSalary', () => {
            test('应该正确提取薪资信息', () => {
                const mockHtml = `
          <div class="compensation__salary">$100,000 - $150,000</div>
        `;
                const cheerio = require('cheerio');
                const $ = cheerio.load(mockHtml);
                const salary = jobService['extractSalary']($);
                expect(salary).toBe('$100,000 - $150,000');
            });
            test('应该忽略无效的薪资文本', () => {
                const mockHtml = `
          <div class="compensation__salary">No salary info</div>
        `;
                const cheerio = require('cheerio');
                const $ = cheerio.load(mockHtml);
                const salary = jobService['extractSalary']($);
                expect(salary).toBe('未找到');
            });
        });
        describe('detectRemoteWork', () => {
            test('应该检测远程工作关键词', () => {
                const mockHtml = `
          <div>This is a fully remote position with work from home benefits.</div>
        `;
                const cheerio = require('cheerio');
                const $ = cheerio.load(mockHtml);
                const isRemote = jobService['detectRemoteWork']($);
                expect(isRemote).toBe(true);
            });
            test('应该检测混合工作模式', () => {
                const mockHtml = `
          <div>Hybrid work environment available.</div>
        `;
                const cheerio = require('cheerio');
                const $ = cheerio.load(mockHtml);
                const isRemote = jobService['detectRemoteWork']($);
                expect(isRemote).toBe(true);
            });
            test('应该在没有远程关键词时返回false', () => {
                const mockHtml = `
          <div>This is an office-based position in San Francisco.</div>
        `;
                const cheerio = require('cheerio');
                const $ = cheerio.load(mockHtml);
                const isRemote = jobService['detectRemoteWork']($);
                expect(isRemote).toBe(false);
            });
        });
    });
    describe('边界情况和错误处理', () => {
        test('应该处理超时错误', async () => {
            const timeoutError = new Error('timeout of 30000ms exceeded');
            mockAxiosInstance.get.mockRejectedValue(timeoutError);
            await expect(jobService.searchJobs({ keywords: 'test' })).rejects.toThrow('timeout');
        });
        test('应该处理大量职位数据', async () => {
            const largeHtml = `
        <html><body>
          ${Array.from({ length: 100 }, (_, i) => `
            <li>
              <div class="base-card" data-entity-urn="urn:li:job:${i}" data-reference-id="ref-${i}">
                <h3 class="base-search-card__title">Job ${i}</h3>
                <h4 class="base-search-card__subtitle">Company ${i}</h4>
                <span class="job-search-card__location">Location ${i}</span>
                <time class="job-search-card__listdate" datetime="2024-06-16T10:00:00Z">1 day ago</time>
              </div>
            </li>
          `).join('')}
        </body></html>
      `;
            mockAxiosInstance.get.mockResolvedValue({ data: largeHtml });
            const result = await jobService.searchJobs({ keywords: 'test' });
            expect(result.jobs).toHaveLength(100);
            expect(result.jobs[0]).toHaveProperty('jobId', '0');
            expect(result.jobs[99]).toHaveProperty('jobId', '99');
        });
        test('应该处理特殊字符和编码', async () => {
            const specialCharHtml = `
        <html>
          <body>
            <li>
              <div class="base-card" data-entity-urn="urn:li:job:123" data-reference-id="test">
                <h3 class="base-search-card__title">Frontend Developer @ 公司名称 & Co.</h3>
                <h4 class="base-search-card__subtitle">测试公司 (Test Company)</h4>
                <span class="job-search-card__location">北京, 中国</span>
              </div>
            </li>
          </body>
        </html>
      `;
            mockAxiosInstance.get.mockResolvedValue({ data: specialCharHtml });
            const result = await jobService.searchJobs({ keywords: 'test' });
            expect(result.jobs[0]).toMatchObject({
                jobTitle: 'Frontend Developer @ 公司名称 & Co.',
                company: '测试公司 (Test Company)',
                location: '北京, 中国'
            });
        });
    });
});
