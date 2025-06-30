// Jest 测试环境设置

// 设置测试超时时间
jest.setTimeout(30000);

// 模拟环境变量
process.env.NODE_ENV = 'test';

// 全局测试工具函数
(global as any).mockAxiosResponse = (data: any, status = 200) => ({
  data,
  status,
  statusText: 'OK',
  headers: {},
  config: {}
});

(global as any).mockAxiosError = (message: string, status = 500) => {
  const error = new Error(message) as any;
  error.response = {
    status,
    statusText: 'Internal Server Error',
    data: { error: message }
  };
  return error;
}; 