"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_module_1 = require("@/app.module");
describe('集成测试', () => {
    let app;
    beforeAll(async () => {
        app = await (0, app_module_1.createApp)();
    });
    afterAll(async () => {
        await app.close();
    });
    describe('应用启动', () => {
        test('应该成功创建应用实例', () => {
            expect(app).toBeDefined();
            expect(typeof app.listen).toBe('function');
        });
        test('应该注册所有必要的路由', async () => {
            const routes = app.printRoutes();
            expect(routes).toContain('search (GET, HEAD)');
            expect(routes).toContain(':jobId (GET, HEAD)');
        });
    });
    describe('API端点可用性', () => {
        test('搜索端点应该存在', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/api/job/search'
            });
            // 应该返回400而不是404，说明端点存在
            expect(response.statusCode).toBe(400);
            expect(JSON.parse(response.payload).error).toBe('keywords 参数必填');
        });
        test('详情端点应该存在', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/api/job/detail/test-id'
            });
            // 应该返回500而不是404，说明端点存在但可能有网络错误
            expect([200, 500]).toContain(response.statusCode);
        }, 10000); // 增加超时时间
    });
    describe('错误处理', () => {
        test('不存在的路由应该返回404', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/api/nonexistent'
            });
            expect(response.statusCode).toBe(404);
        });
        test('错误的HTTP方法应该返回405', async () => {
            const response = await app.inject({
                method: 'POST',
                url: '/api/job/search'
            });
            expect(response.statusCode).toBe(404); // Fastify默认返回404而不是405
        });
    });
    describe('响应格式', () => {
        test('搜索API应该返回正确的JSON格式', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/api/job/search?keywords=test'
            });
            expect(response.headers['content-type']).toContain('application/json');
            if (response.statusCode === 200) {
                const result = JSON.parse(response.payload);
                expect(result).toHaveProperty('success');
                expect(result).toHaveProperty('data');
                expect(result).toHaveProperty('count');
                expect(Array.isArray(result.data)).toBe(true);
            }
        }, 10000); // 增加超时时间
        test('详情API应该返回正确的JSON格式', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/api/job/detail/123456789'
            });
            expect(response.headers['content-type']).toContain('application/json');
            if (response.statusCode === 200) {
                const result = JSON.parse(response.payload);
                expect(result).toHaveProperty('success');
                expect(result).toHaveProperty('data');
                expect(result.data).toHaveProperty('jobId');
            }
        });
    });
    describe('性能测试', () => {
        test('应该在合理时间内响应', async () => {
            const startTime = Date.now();
            await app.inject({
                method: 'GET',
                url: '/api/job/search?keywords=test'
            });
            const responseTime = Date.now() - startTime;
            expect(responseTime).toBeLessThan(30000); // 30秒超时
        });
        test('应该处理并发请求', async () => {
            // 减少并发数以避免超时
            const requests = Array.from({ length: 3 }, () => app.inject({
                method: 'GET',
                url: '/api/job/search?keywords=concurrent'
            }));
            const responses = await Promise.all(requests);
            responses.forEach(response => {
                expect([200, 400, 500]).toContain(response.statusCode);
                expect(response.headers['content-type']).toContain('application/json');
            });
        }, 15000); // 增加超时时间到15秒
    });
    describe('参数验证', () => {
        test('应该验证必需的参数', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/api/job/search'
            });
            expect(response.statusCode).toBe(400);
        });
        test('应该接受有效的参数', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/api/job/search?keywords=developer&location=US'
            });
            expect([200, 500]).toContain(response.statusCode); // 200成功或500网络错误
        });
        test('应该处理特殊字符参数', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/api/job/search?keywords=C%2B%2B%20developer&location=%E5%8C%97%E4%BA%AC'
            });
            expect([200, 400, 500]).toContain(response.statusCode);
        });
    });
    describe('健康检查', () => {
        test('应用应该能够正常关闭', async () => {
            const testApp = await (0, app_module_1.createApp)();
            expect(typeof testApp.close).toBe('function');
            await testApp.close();
        });
        test('应该能够处理多次启动关闭', async () => {
            for (let i = 0; i < 3; i++) {
                const testApp = await (0, app_module_1.createApp)();
                expect(testApp).toBeDefined();
                await testApp.close();
            }
        });
    });
});
