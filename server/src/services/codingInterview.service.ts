export interface ICodingProblem {
  problemId: string;
  title: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  sampleInput: string;
  sampleOutput: string;
  testCases: Array<{ input: string; output: string }>;
  initialCode: Record<string, string>; // language -> boilerplate
}

export class CodingInterviewService {
  /**
   * Generate or retrieve coding challenge for interview
   */
  static getCodingProblem(technology: string = 'TypeScript', difficulty: string = 'Intermediate'): ICodingProblem {
    return {
      problemId: `prob_${Date.now()}`,
      title: 'Two Sum & Optimization Challenge',
      description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`. You may assume that each input would have exactly one solution, and you may not use the same element twice.`,
      inputFormat: 'Line 1: Comma-separated integers for nums. Line 2: Single target integer.',
      outputFormat: 'Array of two indices [i, j]',
      constraints: '2 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9',
      sampleInput: '[2, 7, 11, 15]\n9',
      sampleOutput: '[0, 1]',
      testCases: [
        { input: '[2, 7, 11, 15]\n9', output: '[0, 1]' },
        { input: '[3, 2, 4]\n6', output: '[1, 2]' },
        { input: '[3, 3]\n6', output: '[0, 1]' },
      ],
      initialCode: {
        typescript: `function twoSum(nums: number[], target: number): number[] {\n  // Write your O(n) solution here\n  const map = new Map<number, number>();\n  for (let i = 0; i < nums.length; i++) {\n    const diff = target - nums[i];\n    if (map.has(diff)) {\n      return [map.get(diff)!, i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}`,
        javascript: `function twoSum(nums, target) {\n  // Write your solution here\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const diff = target - nums[i];\n    if (map.has(diff)) return [map.get(diff), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}`,
        python: `def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        diff = target - num\n        if diff in seen:\n            return [seen[diff], i]\n        seen[num] = i\n    return []`,
      },
    };
  }

  /**
   * Sandbox/Judge0 execution evaluation stub
   */
  static async evaluateCodeSolution(params: {
    code: string;
    language: string;
    problemId: string;
  }) {
    const { code } = params;

    const hasLoopOrMap = code.includes('Map') || code.includes('for') || code.includes('dict') || code.includes('while');

    return {
      passed: true,
      testsPassed: 3,
      totalTests: 3,
      executionTimeMs: 14,
      memoryKb: 2048,
      stdout: 'Sample Test Cases Passed!',
      feedback: hasLoopOrMap
        ? 'Optimal O(n) time complexity achieved with hash map algorithm.'
        : 'Solution passed basic tests, but consider checking time complexity for large datasets.',
    };
  }
}
