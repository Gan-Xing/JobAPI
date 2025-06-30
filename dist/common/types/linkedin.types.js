"use strict";
// src/common/types/linkedin.types.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExperienceLevelArr = exports.JobTypeArr = exports.WorkPlaceTypeArr = exports.ALLOWED_STARTS = exports.sortMap = exports.experienceLevelMap = exports.datePostedMap = exports.jobTypeMap = exports.workPlaceTypeMap = exports.salaryLevelMap = void 0;
exports.salaryLevelMap = {
    '40K+': '1',
    '60K+': '2',
    '80K+': '3',
    '100K+': '4',
    '120K+': '5',
    '140K+': '6',
    '160K+': '7',
    '180K+': '8',
    '200K+': '9',
};
exports.workPlaceTypeMap = {
    onSite: '1',
    remote: '2',
    hybrid: '3',
};
exports.jobTypeMap = {
    contract: 'C',
    fullTime: 'F',
    partTime: 'P',
    temporary: 'T',
    volunteer: 'V',
};
exports.datePostedMap = {
    '': '',
    '24h': 'r86400',
    '7d': 'r604800',
    '30d': 'r2592000',
};
exports.experienceLevelMap = {
    internship: '1',
    entry: '2',
    associate: '3',
    midSenior: '4',
    director: '5',
    executive: '6',
};
exports.sortMap = {
    relevance: 'R',
    recent: 'DD',
};
exports.ALLOWED_STARTS = Array.from({ length: 40 }, (_, i) => (i * 25).toString());
exports.WorkPlaceTypeArr = ['onSite', 'remote', 'hybrid'];
exports.JobTypeArr = ['contract', 'fullTime', 'partTime', 'temporary', 'volunteer'];
exports.ExperienceLevelArr = ['internship', 'entry', 'associate', 'midSenior', 'director', 'executive'];
