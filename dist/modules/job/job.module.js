"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = jobModule;
const job_controller_1 = __importDefault(require("./job.controller"));
async function jobModule(app) {
    // 挂载路由到 /api/job/**
    await app.register(job_controller_1.default, { prefix: '/' });
}
