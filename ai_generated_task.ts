export function factorial(n: number): bigint {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error("factorial: n must be a non-negative integer");
  }
  let result = 1n;
  for (let i = 2; i <= n; i++) {
    result *= BigInt(i);
  }
  return result;
}

export function printFactorialsFrom1To(max: number): void {
  if (!Number.isInteger(max) || max < 1 || max > 100) {
    throw new Error("max must be an integer in the range [1, 100]");
  }
  for (let i = 1; i <= max; i++) {
    try {
      const f = factorial(i);
      console.log(`${i}! = ${f.toString()}`);
    } catch (err) {
      if (err instanceof Error) {
        console.error(`Failed to compute ${i}!: ${err.message}`);
      } else {
        console.error(`Failed to compute ${i}!: ${err}`);
      }
    }
  }
}

try {
  printFactorialsFrom1To(100);
} catch (e) {
  if (e instanceof Error) {
    console.error(`Error: ${e.message}`);
  } else {
    console.error(`Error: ${e}`);
  }
}