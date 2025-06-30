// DelayManager - 智能延迟管理器，防止被LinkedIn封禁
// 移植自 RemoteJobs/utils/delayManager.js

interface DelayConfig {
  profile: 'conservative' | 'normal' | 'fast' | 'aggressive';
  adaptive: boolean;
}

interface DelayProfile {
  search: { min: number; max: number };
  detail: { min: number; max: number };
  batch: { min: number; max: number };
}

interface RequestStats {
  requests: number;
  failures: number;
  avgResponseTime: number;
  lastRequestTime: number;
}

class DelayManager {
  private config: DelayConfig;
  private profiles: Record<string, DelayProfile>;
  private stats: Record<string, RequestStats>;
  private currentProfile: DelayProfile;

  constructor(config: DelayConfig = { profile: 'aggressive', adaptive: true }) {
    this.config = config;
    
    // 预定义的延迟配置方案
    this.profiles = {
      conservative: {
        search: { min: 2000, max: 5000 },   // 2-5秒
        detail: { min: 1500, max: 3000 },   // 1.5-3秒
        batch: { min: 3000, max: 6000 }     // 3-6秒
      },
      normal: {
        search: { min: 800, max: 2000 },    // 0.8-2秒
        detail: { min: 600, max: 1500 },    // 0.6-1.5秒
        batch: { min: 2000, max: 4000 }     // 2-4秒
      },
      fast: {
        search: { min: 200, max: 800 },     // 0.2-0.8秒
        detail: { min: 100, max: 600 },     // 0.1-0.6秒
        batch: { min: 1000, max: 2000 }     // 1-2秒
      },
      aggressive: {
        search: { min: 0, max: 0 },      // 0秒
        detail: { min: 0, max: 0 },      // 0秒
        batch: { min: 0, max: 0 }       // 0秒
      }
    };

    this.currentProfile = this.profiles[config.profile];
    
    // 初始化统计数据
    this.stats = {
      search: { requests: 0, failures: 0, avgResponseTime: 0, lastRequestTime: 0 },
      detail: { requests: 0, failures: 0, avgResponseTime: 0, lastRequestTime: 0 },
      batch: { requests: 0, failures: 0, avgResponseTime: 0, lastRequestTime: 0 }
    };
  }

  /**
   * 智能延迟 - 根据请求类型和历史表现动态调整
   */
  async delay(type: 'search' | 'detail' | 'batch'): Promise<number> {
    const baseDelay = this.calculateBaseDelay(type);
    const adaptiveDelay = this.config.adaptive ? this.calculateAdaptiveDelay(type) : 0;
    const finalDelay = Math.max(baseDelay + adaptiveDelay, 0); // 最小0ms

    return new Promise(resolve => {
      setTimeout(() => resolve(finalDelay), finalDelay);
    });
  }

  /**
   * 记录请求结果，用于自适应调整
   */
  recordRequest(success: boolean, responseTime: number, type: 'search' | 'detail' | 'batch'): void {
    const stats = this.stats[type];
    stats.requests++;
    stats.lastRequestTime = Date.now();

    if (!success) {
      stats.failures++;
    }

    // 更新平均响应时间
    stats.avgResponseTime = (stats.avgResponseTime * (stats.requests - 1) + responseTime) / stats.requests;

    // 自适应调整
    if (this.config.adaptive) {
      this.adaptProfile(type, success, responseTime);
    }
  }

  /**
   * 计算基础延迟
   */
  private calculateBaseDelay(type: 'search' | 'detail' | 'batch'): number {
    const range = this.currentProfile[type];
    return Math.random() * (range.max - range.min) + range.min;
  }

  /**
   * 计算自适应延迟调整
   */
  private calculateAdaptiveDelay(type: 'search' | 'detail' | 'batch'): number {
    const stats = this.stats[type];
    
    if (stats.requests < 5) return 0; // 样本不足
    
    const failureRate = stats.failures / stats.requests;
    const isSlowResponse = stats.avgResponseTime > 3000;
    
    let adaptiveMultiplier = 1;
    
    // 失败率高 -> 增加延迟
    if (failureRate > 0.2) {
      adaptiveMultiplier += failureRate * 2;
    }
    
    // 响应慢 -> 适当增加延迟
    if (isSlowResponse) {
      adaptiveMultiplier += 0.5;
    }
    
    // 连续成功且快速响应 -> 减少延迟
    if (failureRate < 0.05 && stats.avgResponseTime < 1000) {
      adaptiveMultiplier *= 0.8;
    }

    const baseDelay = this.calculateBaseDelay(type);
    return baseDelay * (adaptiveMultiplier - 1);
  }

  /**
   * 自适应调整延迟配置
   */
  private adaptProfile(type: 'search' | 'detail' | 'batch', success: boolean, responseTime: number): void {
    const profile = this.currentProfile[type];
    const stats = this.stats[type];
    
    // 只在有足够样本时才调整
    if (stats.requests % 10 !== 0) return;
    
    const failureRate = stats.failures / stats.requests;
    
    if (failureRate > 0.15) {
      // 失败率高，增加延迟
      profile.min = Math.min(profile.min * 1.2, 5000);
      profile.max = Math.min(profile.max * 1.2, 10000);
      console.log(`[DelayManager] ${type} 延迟增加: ${profile.min.toFixed(0)}-${profile.max.toFixed(0)}ms (失败率: ${(failureRate * 100).toFixed(1)}%)`);
    } else if (failureRate < 0.05 && stats.avgResponseTime < 1500) {
      // 成功率高且响应快，适度减少延迟
      profile.min = Math.max(profile.min * 0.9, 50);
      profile.max = Math.max(profile.max * 0.9, 200);
      console.log(`[DelayManager] ${type} 延迟减少: ${profile.min.toFixed(0)}-${profile.max.toFixed(0)}ms (成功率: ${((1-failureRate) * 100).toFixed(1)}%)`);
    }
  }

  /**
   * 切换延迟配置方案
   */
  switchProfile(profile: 'conservative' | 'normal' | 'fast' | 'aggressive'): void {
    this.config.profile = profile;
    this.currentProfile = this.profiles[profile];
    console.log(`[DelayManager] 切换到 ${profile} 模式`);
  }
}

// 导出工厂函数
export function getDelayManager(config?: DelayConfig): DelayManager {
  return new DelayManager(config);
}

export { DelayManager };
export type { DelayConfig, DelayProfile };