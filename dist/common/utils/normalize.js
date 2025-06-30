"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toUnionArray = toUnionArray;
function toUnionArray(arr, allowed) {
    if (Array.isArray(arr)) {
        // 只保留合法值，并断言类型
        return arr.filter((v) => allowed.includes(v));
    }
    if (typeof arr === 'string' && arr.trim().length) {
        const splitArr = arr.split(',').map(s => s.trim());
        return splitArr.filter((v) => allowed.includes(v));
    }
    return undefined;
}
