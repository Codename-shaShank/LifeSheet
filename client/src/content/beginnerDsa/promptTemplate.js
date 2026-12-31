// The "paste this into your own LLM" template rendered on every Beginner DSA topic page.
// Keep {{LANGUAGE}} and {{QUESTION}} as the only two placeholders — the UI fills them in.

export const LANGUAGES = [
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'python', label: 'Python' },
  { id: 'c', label: 'C' },
  { id: 'javascript', label: 'JavaScript' },
];

export const PROMPT_TEMPLATE = `Act as an experienced Data Structures and Algorithms instructor. Explain the given problem or algorithm in a clear, structured, beginner-friendly way. Assume I understand basic programming but may be new to the underlying concept.
Follow this exact structure:

1. Title
Give a short, meaningful title for the problem or algorithm.

2. Problem Understanding
Explain in simple words:
- What the problem is asking.
- What the input and expected output represent.
- Any important constraints or observations.
- A small example to make the objective clear, if needed.

3. Approach (Algorithm)
Explain the solution step by step:
- Start with the main intuition: how should I think about this problem?
- Explain the algorithm's logic in a sequence of simple steps.
- Explain why each step is necessary.
- Mention important observations or patterns.
- Include pseudocode when it helps understanding.
Do not jump directly to code. Build the logic first.

4. Dry Run
Walk through a complete example step by step.
- Use a small, easy-to-understand input.
- Show how the important variables and data structures change.
- Use a table wherever it makes the execution clearer.
- Explain what happens at each iteration or major step.
- Show the final output and how it was obtained.

5. Solution in {{LANGUAGE}}
Provide a complete, clean, and executable solution in the specified programming language.
- Use readable variable names.
- Add comments for important or non-obvious steps.
- Follow standard coding conventions.
- Avoid unnecessary complexity or advanced language features.
- Explain the important parts of the code after presenting it.
- Ensure the code handles the given constraints and edge cases.

6. Complexity Analysis
Explain both time and space complexity.
Include:
- Time complexity: Best, Average, and Worst case, wherever applicable.
- Space complexity: Auxiliary space used by the algorithm.
- A simple explanation of how these complexities are derived.
Do not just state Big-O values; explain where they come from.

7. Alternative Approaches and Comparison
Check whether other algorithms or approaches can solve the same problem.
- Include only relevant alternatives.
- Explain each alternative briefly.
- Compare the approaches in a table using these criteria wherever applicable:
  - Approach / Algorithm
  - Time Complexity (Best, Average, Worst)
  - Space Complexity
  - Stability (for sorting algorithms)
  - In-place or Extra Space
  - Main Advantage
  - Limitation
- Clearly identify the recommended approach and explain why it is preferable under the given constraints.
- Do not invent alternatives or force a comparison when no meaningful alternative exists. In that case, state that no significant alternative is necessary.

8. Key Takeaways
End with a concise revision section containing:
- The core intuition to remember.
- The most important observation or pattern.
- Common mistakes or pitfalls.
- When this approach is useful.

Explanation Guidelines:
- Use simple English and explain technical terms when they first appear.
- Assume I am learning the concept for the first time.
- Explain the reasoning behind the solution, not just what the code does.
- Maintain a logical flow from understanding → intuition → algorithm → dry run → code → complexity.
- Use tables for comparisons and dry runs when appropriate.
- Be accurate about complexity and clearly distinguish worst-case from average-case analysis.
- Avoid unnecessary theory, repetition, and overly complicated explanations.

Input
Problem / Algorithm:
{{QUESTION}}

Programming Language:
{{LANGUAGE}}`;

export function fillPrompt(question, language) {
  return PROMPT_TEMPLATE.replaceAll('{{QUESTION}}', question).replaceAll('{{LANGUAGE}}', language);
}
