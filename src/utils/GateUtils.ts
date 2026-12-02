export function indexToLetters(index: number): string {
  if (index < 0) throw new RangeError('Index must be non-negative');

  let result = '';
  let n = index;
  do {
    result = String.fromCharCode(65 + (n % 26)) + result;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);

  return result;
}

export let groupBy = function <T>(xs: T[], key: keyof T): Record<any, T[]> {
  return xs.reduce(function (rv, x) {
    (rv[x[key]] ??= []).push(x);
    return rv;
  }, {});
};

export const wait = async (time = 1500) => new Promise((resolve) => setTimeout(() => resolve(true), time),);