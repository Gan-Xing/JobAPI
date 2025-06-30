"use strict";
// Jest 测试环境设置
// 设置测试超时时间
jest.setTimeout(30000);
// 模拟环境变量
process.env.NODE_ENV = 'test';
// 全局测试工具函数
global.mockAxiosResponse = (data, status = 200) => ({
    data,
    status,
    statusText: 'OK',
    headers: {},
    config: {}
});
global.mockAxiosError = (message, status = 500) => {
    const error = new Error(message);
    error.response = {
        status,
        statusText: 'Internal Server Error',
        data: { error: message }
    };
    return error;
};
