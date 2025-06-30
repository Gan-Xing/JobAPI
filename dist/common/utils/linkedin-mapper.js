"use strict";
// src/common/utils/linkedin-mapper.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateStart = validateStart;
exports.mapToLinkedInQuery = mapToLinkedInQuery;
const linkedin_types_1 = require("@/common/types/linkedin.types");
// 字段名到API参数的映射
const paramKeyMap = {
    geoId: 'geoId',
    cityIds: 'f_PP',
    salaryLevel: 'f_SB2',
    workPlaceTypes: 'f_WT',
    jobTypes: 'f_JT',
    datePosted: 'f_TPR',
    experienceLevels: 'f_E',
    companyIds: 'f_C',
    functionIds: 'f_F',
    industryIds: 'f_I',
    titleFilter: 'f_T',
    distance: 'distance',
    sort: 'sortBy',
    keywords: 'keywords',
    start: 'start',
};
function validateStart(start) {
    if (!linkedin_types_1.ALLOWED_STARTS.includes(start)) {
        throw new Error('start参数必须是0~975之间的25倍数字符串');
    }
}
function mapToLinkedInQuery(params) {
    const query = {};
    if (params.keywords)
        query.keywords = params.keywords;
    if (params.geoId)
        query.geoId = params.geoId;
    if (params.start) {
        validateStart(params.start);
        query.start = params.start;
    }
    if (params.cityIds)
        query['f_PP'] = params.cityIds;
    if (params.salaryLevel)
        query['f_SB2'] = linkedin_types_1.salaryLevelMap[params.salaryLevel];
    if (params.workPlaceTypes?.length)
        query['f_WT'] = params.workPlaceTypes.map(t => linkedin_types_1.workPlaceTypeMap[t]).join(',');
    if (params.jobTypes?.length)
        query['f_JT'] = params.jobTypes.map(t => linkedin_types_1.jobTypeMap[t]).join(',');
    if (params.datePosted !== undefined)
        query['f_TPR'] = linkedin_types_1.datePostedMap[params.datePosted];
    if (params.experienceLevels?.length)
        query['f_E'] = params.experienceLevels.map(l => linkedin_types_1.experienceLevelMap[l]).join(',');
    if (params.companyIds)
        query['f_C'] = params.companyIds;
    if (params.functionIds)
        query['f_F'] = params.functionIds;
    if (params.industryIds)
        query['f_I'] = params.industryIds;
    if (params.titleFilter)
        query['f_T'] = params.titleFilter;
    if (params.distance)
        query['distance'] = params.distance;
    if (params.sort)
        query['sortBy'] = linkedin_types_1.sortMap[params.sort];
    Object.keys(params).forEach(k => {
        if (!(k in paramKeyMap) && params[k] !== undefined) {
            query[k] = params[k];
        }
    });
    return query;
}
