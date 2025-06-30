import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

interface Config {
  server: {
    port: number;
    host: string;
  };
  logging: {
    level: string;
    pretty: boolean;
  };
  linkedin: {
    apiBase: string;
    timeout: number;
    defaultHeaders: Record<string, string>;
  };
  delay: {
    profile: string;
    adaptive: boolean;
  };
}

const config: Config = {
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || '0.0.0.0',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    pretty: process.env.LOG_PRETTY === 'true',
  },
  linkedin: {
    apiBase: process.env.LINKEDIN_API_BASE || 'https://www.linkedin.com/jobs-guest/jobs/api',
    timeout: parseInt(process.env.REQUEST_TIMEOUT || '30000', 10),
    defaultHeaders: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Cache-Control': 'max-age=0',
      'Sec-Ch-Ua': '"Chromium";v="118", "Google Chrome";v="118", "Not=A?Brand";v="99"',
      'Sec-Ch-Ua-Mobile': '?0',
      'Sec-Ch-Ua-Platform': '"macOS"',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
      'Sec-Fetch-User': '?1',
      'Upgrade-Insecure-Requests': '1',
      'Connection': 'keep-alive',
      'DNT': '1'
    }
  },
  delay: {
    profile: process.env.DELAY_PROFILE || 'aggressive',
    adaptive: process.env.DELAY_ADAPTIVE === 'true'
  }
};

export default config;
