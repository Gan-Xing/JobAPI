export function toUnionArray<T extends string>(arr: any, allowed: readonly T[]): T[] | undefined {
  if (Array.isArray(arr)) {
    // 只保留合法值，并断言类型
    return arr.filter((v): v is T => allowed.includes(v as T));
  }
  if (typeof arr === 'string' && arr.trim().length) {
    const splitArr = arr.split(',').map(s => s.trim());
    return splitArr.filter((v): v is T => allowed.includes(v as T));
  }
  return undefined;
}