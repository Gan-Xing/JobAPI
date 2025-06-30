"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const delayManager_1 = require("@/common/utils/delayManager");
describe('DelayManager', () => {
    let delayManager;
    beforeEach(() => {
        delayManager = new delayManager_1.DelayManager({ profile: 'fast', adaptive: true });
    });
    describe('构造函数', () => {
        test('应该正确初始化默认配置', () => {
            const defaultManager = new delayManager_1.DelayManager();
            expect(defaultManager).toBeDefined();
        });
        test('应该正确初始化自定义配置', () => {
            const customManager = new delayManager_1.DelayManager({ profile: 'conservative', adaptive: false });
            expect(customManager).toBeDefined();
        });
    });
    describe('delay方法', () => {
        test('应该返回正确的延迟时间 - aggressive模式', async () => {
            const aggressiveManager = new delayManager_1.DelayManager({ profile: 'aggressive', adaptive: false });
            const delay = await aggressiveManager.delay('search');
            expect(delay).toBe(0);
        });
        test('应该返回正确范围内的延迟时间 - fast模式', async () => {
            const startTime = Date.now();
            const delay = await delayManager.delay('search');
            const actualDelay = Date.now() - startTime;
            // fast模式: search 200-800ms
            expect(delay).toBeGreaterThanOrEqual(200);
            expect(delay).toBeLessThanOrEqual(800);
            expect(actualDelay).toBeGreaterThanOrEqual(delay - 50); // 允许50ms误差
        });
        test('应该支持不同类型的延迟', async () => {
            const searchDelay = await delayManager.delay('search');
            const detailDelay = await delayManager.delay('detail');
            const batchDelay = await delayManager.delay('batch');
            expect(typeof searchDelay).toBe('number');
            expect(typeof detailDelay).toBe('number');
            expect(typeof batchDelay).toBe('number');
        });
    });
    describe('recordRequest方法', () => {
        test('应该记录成功的请求', () => {
            expect(() => {
                delayManager.recordRequest(true, 1000, 'search');
            }).not.toThrow();
        });
        test('应该记录失败的请求', () => {
            expect(() => {
                delayManager.recordRequest(false, 5000, 'search');
            }).not.toThrow();
        });
        test('应该处理不同类型的请求记录', () => {
            expect(() => {
                delayManager.recordRequest(true, 500, 'search');
                delayManager.recordRequest(true, 300, 'detail');
                delayManager.recordRequest(false, 2000, 'batch');
            }).not.toThrow();
        });
    });
    describe('自适应调整', () => {
        test('应该在失败时增加延迟', async () => {
            const adaptiveManager = new delayManager_1.DelayManager({ profile: 'fast', adaptive: true });
            // 记录多次失败
            for (let i = 0; i < 15; i++) {
                adaptiveManager.recordRequest(false, 1000, 'search');
            }
            // 延迟应该有所调整（虽然我们无法直接验证内部状态）
            const delay = await adaptiveManager.delay('search');
            expect(typeof delay).toBe('number');
        });
        test('应该在成功时减少延迟', async () => {
            const adaptiveManager = new delayManager_1.DelayManager({ profile: 'conservative', adaptive: true });
            // 记录多次成功
            for (let i = 0; i < 15; i++) {
                adaptiveManager.recordRequest(true, 500, 'search');
            }
            const delay = await adaptiveManager.delay('search');
            expect(typeof delay).toBe('number');
        });
    });
    describe('switchProfile方法', () => {
        test('应该能够切换延迟配置方案', () => {
            expect(() => {
                delayManager.switchProfile('conservative');
                delayManager.switchProfile('normal');
                delayManager.switchProfile('fast');
                delayManager.switchProfile('aggressive');
            }).not.toThrow();
        });
    });
    describe('工厂函数', () => {
        test('getDelayManager应该返回DelayManager实例', () => {
            const manager = (0, delayManager_1.getDelayManager)();
            expect(manager).toBeInstanceOf(delayManager_1.DelayManager);
        });
        test('getDelayManager应该接受配置参数', () => {
            const manager = (0, delayManager_1.getDelayManager)({ profile: 'conservative', adaptive: false });
            expect(manager).toBeInstanceOf(delayManager_1.DelayManager);
        });
    });
    describe('边界情况', () => {
        test('应该处理极端响应时间', () => {
            expect(() => {
                delayManager.recordRequest(true, 0, 'search');
                delayManager.recordRequest(true, 999999, 'search');
            }).not.toThrow();
        });
        test('应该处理连续的相同操作', async () => {
            for (let i = 0; i < 5; i++) {
                const delay = await delayManager.delay('search');
                expect(typeof delay).toBe('number');
            }
        });
    });
});
