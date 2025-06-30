import { toUnionArray } from '@/common/utils/normalize';
import { mapToLinkedInQuery, validateStart } from '@/common/utils/linkedin-mapper';
import { JobSearchParams } from '@/modules/job/dto/job-search.dto';

describe('工具函数测试', () => {
  describe('normalize.ts - toUnionArray', () => {
    test('应该将字符串转换为数组', () => {
      const result = toUnionArray('test', ['test', 'other']);
      expect(result).toEqual(['test']);
    });

    test('应该保持数组不变', () => {
      const input = ['test1', 'test2'];
      const result = toUnionArray(input, ['test1', 'test2', 'test3']);
      expect(result).toEqual(['test1', 'test2']);
    });

    test('应该处理undefined输入', () => {
      const result = toUnionArray(undefined, ['test']);
      expect(result).toBeUndefined();
    });

    test('应该过滤无效值', () => {
      const result = toUnionArray(['valid', 'invalid'], ['valid', 'other']);
      expect(result).toEqual(['valid']);
    });
  });

  describe('linkedin-mapper.ts', () => {
    describe('validateStart', () => {
      test('应该接受有效的start值', () => {
        expect(() => validateStart('0')).not.toThrow();
        expect(() => validateStart('25')).not.toThrow();
        expect(() => validateStart('950')).not.toThrow();
        expect(() => validateStart('975')).not.toThrow();
      });

      test('应该拒绝无效的start值', () => {
        expect(() => validateStart('1')).toThrow();
        expect(() => validateStart('26')).toThrow();
        expect(() => validateStart('1000')).toThrow();
        expect(() => validateStart('-25')).toThrow();
      });
    });

    describe('mapToLinkedInQuery', () => {
      test('应该正确映射基本参数', () => {
        const params: JobSearchParams = {
          keywords: 'frontend developer',
          geoId: '123',
          start: '0'
        };

        const result = mapToLinkedInQuery(params);

        expect(result).toEqual({
          keywords: 'frontend developer',
          geoId: '123',
          start: '0'
        });
      });

      test('应该正确映射数组参数', () => {
        const params: JobSearchParams = {
          keywords: 'developer',
          workPlaceTypes: ['remote', 'hybrid'],
          jobTypes: ['fullTime', 'contract'],
          experienceLevels: ['midSenior']
        };

        const result = mapToLinkedInQuery(params);

        expect(result).toHaveProperty('keywords', 'developer');
        expect(result).toHaveProperty('f_WT');
        expect(result).toHaveProperty('f_JT');
        expect(result).toHaveProperty('f_E');
      });

      test('应该处理空参数', () => {
        const params: JobSearchParams = {
          keywords: 'test'
        };

        const result = mapToLinkedInQuery(params);

        expect(result).toEqual({
          keywords: 'test'
        });
      });

      test('应该正确映射薪资级别', () => {
        const params: JobSearchParams = {
          keywords: 'test',
          salaryLevel: '80K+'
        };

        const result = mapToLinkedInQuery(params);

        expect(result).toHaveProperty('f_SB2');
      });

      test('应该正确映射发布时间', () => {
        const params: JobSearchParams = {
          keywords: 'test',
          datePosted: '24h'
        };

        const result = mapToLinkedInQuery(params);

        expect(result).toHaveProperty('f_TPR');
      });

      test('应该正确映射排序方式', () => {
        const params: JobSearchParams = {
          keywords: 'test',
          sort: 'recent'
        };

        const result = mapToLinkedInQuery(params);

        expect(result).toHaveProperty('sortBy');
      });

      test('应该处理所有可选参数', () => {
        const params: JobSearchParams = {
          keywords: 'test',
          cityIds: '123,456',
          companyIds: '789,012',
          functionIds: '345,678',
          industryIds: '901,234',
          titleFilter: 'engineer',
          distance: '25'
        };

        const result = mapToLinkedInQuery(params);

        expect(result).toMatchObject({
          keywords: 'test',
          'f_PP': '123,456',
          'f_C': '789,012',
          'f_F': '345,678',
          'f_I': '901,234',
          'f_T': 'engineer',
          distance: '25'
        });
      });

      test('应该验证start参数', () => {
        const params: JobSearchParams = {
          keywords: 'test',
          start: '1' as any // 无效值
        };

        expect(() => mapToLinkedInQuery(params)).toThrow('start参数必须是0~975之间的25倍数字符串');
      });
    });
  });
}); 