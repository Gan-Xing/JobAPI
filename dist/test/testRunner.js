#!/usr/bin/env node
"use strict";
/**
 * 测试运行器 - 用于手动运行和调试测试
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestRunner = void 0;
const child_process_1 = require("child_process");
const fs_1 = require("fs");
class TestRunner {
    constructor(options = {}) {
        this.options = options;
    }
    /**
     * 运行所有测试
     */
    async runAllTests() {
        console.log('🧪 运行所有测试...\n');
        const command = this.buildJestCommand();
        try {
            (0, child_process_1.execSync)(command, { stdio: 'inherit' });
            console.log('\n✅ 所有测试通过！');
        }
        catch (error) {
            console.log('\n❌ 测试失败');
            process.exit(1);
        }
    }
    /**
     * 运行特定测试文件
     */
    async runTestFile(filename) {
        const testPath = `src/test/${filename}`;
        if (!(0, fs_1.existsSync)(testPath)) {
            console.error(`❌ 测试文件不存在: ${testPath}`);
            return;
        }
        console.log(`🧪 运行测试文件: ${filename}\n`);
        const command = this.buildJestCommand(testPath);
        try {
            (0, child_process_1.execSync)(command, { stdio: 'inherit' });
            console.log(`\n✅ ${filename} 测试通过！`);
        }
        catch (error) {
            console.log(`\n❌ ${filename} 测试失败`);
        }
    }
    /**
     * 运行覆盖率测试
     */
    async runCoverageTest() {
        console.log('📊 运行覆盖率测试...\n');
        const command = 'npx jest --coverage';
        try {
            (0, child_process_1.execSync)(command, { stdio: 'inherit' });
            console.log('\n✅ 覆盖率测试完成！');
            console.log('📁 查看详细报告: coverage/lcov-report/index.html');
        }
        catch (error) {
            console.log('\n❌ 覆盖率测试失败');
        }
    }
    /**
     * 运行监视模式
     */
    async runWatchMode() {
        console.log('👀 启动监视模式...\n');
        console.log('按 q 退出监视模式\n');
        const command = 'npx jest --watch';
        try {
            (0, child_process_1.execSync)(command, { stdio: 'inherit' });
        }
        catch (error) {
            console.log('\n监视模式已退出');
        }
    }
    /**
     * 运行单元测试
     */
    async runUnitTests() {
        console.log('🔧 运行单元测试...\n');
        const unitTestFiles = [
            'delayManager.test.ts',
            'utils.test.ts'
        ];
        for (const file of unitTestFiles) {
            if ((0, fs_1.existsSync)(`src/test/${file}`)) {
                await this.runTestFile(file);
            }
        }
    }
    /**
     * 运行集成测试
     */
    async runIntegrationTests() {
        console.log('🔗 运行集成测试...\n');
        const integrationTestFiles = [
            'integration.test.ts',
            'jobController.test.ts'
        ];
        for (const file of integrationTestFiles) {
            if ((0, fs_1.existsSync)(`src/test/${file}`)) {
                await this.runTestFile(file);
            }
        }
    }
    /**
     * 构建Jest命令
     */
    buildJestCommand(testPath) {
        let command = 'npx jest';
        if (testPath) {
            command += ` ${testPath}`;
        }
        if (this.options.coverage) {
            command += ' --coverage';
        }
        if (this.options.watch) {
            command += ' --watch';
        }
        if (this.options.verbose) {
            command += ' --verbose';
        }
        if (this.options.pattern) {
            command += ` --testNamePattern="${this.options.pattern}"`;
        }
        return command;
    }
    /**
     * 显示帮助信息
     */
    showHelp() {
        console.log(`
🧪 JobAPI 测试运行器

用法:
  npm run test                    # 运行所有测试
  npm run test:watch             # 监视模式
  npm run test:coverage          # 覆盖率测试
  
手动运行:
  npx tsx src/test/testRunner.ts [选项]

选项:
  --all                          # 运行所有测试
  --unit                         # 只运行单元测试
  --integration                  # 只运行集成测试
  --coverage                     # 生成覆盖率报告
  --watch                        # 监视模式
  --file <filename>              # 运行特定测试文件
  --pattern <pattern>            # 运行匹配模式的测试
  --help                         # 显示帮助

示例:
  npx tsx src/test/testRunner.ts --unit
  npx tsx src/test/testRunner.ts --file delayManager.test.ts
  npx tsx src/test/testRunner.ts --pattern "DelayManager"
    `);
    }
}
exports.TestRunner = TestRunner;
// 命令行接口
async function main() {
    const args = process.argv.slice(2);
    if (args.includes('--help') || args.includes('-h')) {
        new TestRunner().showHelp();
        return;
    }
    const options = {
        coverage: args.includes('--coverage'),
        watch: args.includes('--watch'),
        verbose: args.includes('--verbose'),
    };
    const fileIndex = args.indexOf('--file');
    if (fileIndex !== -1 && args[fileIndex + 1]) {
        options.testFile = args[fileIndex + 1];
    }
    const patternIndex = args.indexOf('--pattern');
    if (patternIndex !== -1 && args[patternIndex + 1]) {
        options.pattern = args[patternIndex + 1];
    }
    const runner = new TestRunner(options);
    try {
        if (args.includes('--unit')) {
            await runner.runUnitTests();
        }
        else if (args.includes('--integration')) {
            await runner.runIntegrationTests();
        }
        else if (args.includes('--coverage')) {
            await runner.runCoverageTest();
        }
        else if (args.includes('--watch')) {
            await runner.runWatchMode();
        }
        else if (options.testFile) {
            await runner.runTestFile(options.testFile);
        }
        else {
            await runner.runAllTests();
        }
    }
    catch (error) {
        console.error('❌ 测试运行器错误:', error);
        process.exit(1);
    }
}
// 如果直接运行此文件
if (require.main === module) {
    main().catch(console.error);
}
