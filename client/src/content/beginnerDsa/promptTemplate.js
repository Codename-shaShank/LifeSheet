// The "paste this into your own LLM" template rendered on every Beginner DSA topic page.
// {{TITLE}}, {{QUESTION}} and {{LANGUAGE}} are the placeholders — the UI fills them in.

export const LANGUAGES = [
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'python', label: 'Python' },
  { id: 'c', label: 'C' },
  { id: 'javascript', label: 'JavaScript' },
];

// LANGUAGE → the short token used in YouTube search queries (no spaces, lowercase-ish).
const YT_LANG_SLUG = {
  cpp: 'C%2B%2B',
  java: 'Java',
  python: 'python',
  c: 'C',
  javascript: 'JavaScript',
};

export function youtubeSearchUrl(title, languageId) {
  const lang = YT_LANG_SLUG[languageId] ?? '';
  const raw = lang ? `${title} in ${lang} dsa for beginners` : `${title} dsa for beginners`;
  return `https://www.youtube.com/results?search_query=${raw.replace(/ /g, '+')}`;
}

export const PROMPT_TEMPLATE = `Act as an experienced Data Structures and Algorithms instructor. I am studying the topic/algorithm titled "{{TITLE}}". Explain THAT specific topic/algorithm — not a generic solution to the problem — in a clear, structured, beginner-friendly way. Assume I understand basic programming but may be new to the underlying concept.

If the problem below is a general one (for example "sort an array") but the title names a specific algorithm (for example "Selection Sort"), your explanation, dry run and code must use that named algorithm, even if it is not the most efficient way to solve the problem.

Follow this exact structure:

1. Title
Give a short, meaningful title — usually the same as "{{TITLE}}".

2. Problem Understanding
Explain in simple words:
- What the problem/algorithm is asking or doing.
- What the input and expected output represent.
- Any important constraints or observations.
- A small example to make the objective clear, if needed.

3. Approach (Algorithm)
Explain the solution step by step, using the named algorithm "{{TITLE}}":
- Start with the main intuition: how should I think about this?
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
Provide a complete, clean, and executable solution in the specified programming language, implementing the named algorithm "{{TITLE}}".
- Use readable variable names.
- Add comments for important or non-obvious steps.
- Follow standard coding conventions.
- Avoid unnecessary complexity or advanced language features.
- Explain the important parts of the code after presenting it.
- Ensure the code handles the given constraints and edge cases.

6. Complexity Analysis
Explain both time and space complexity for the named algorithm "{{TITLE}}".
Include:
- Time complexity: Best, Average, and Worst case, wherever applicable.
- Space complexity: Auxiliary space used by the algorithm.
- A simple explanation of how these complexities are derived.
Do not just state Big-O values; explain where they come from.

7. Alternative Approaches and Comparison
Briefly mention other well-known algorithms that solve the same problem and compare them with "{{TITLE}}".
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
- State when "{{TITLE}}" is the preferred choice and when a different algorithm would be better.
- Do not invent alternatives or force a comparison when no meaningful alternative exists. In that case, state that no significant alternative is necessary.

8. Key Takeaways
End with a concise revision section containing:
- The core intuition to remember about "{{TITLE}}".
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
Topic / Algorithm:
{{TITLE}}

Problem statement (as given to me):
{{QUESTION}}

Programming Language:
{{LANGUAGE}}`;

export function fillPrompt(title, question, language) {
  return PROMPT_TEMPLATE
    .replaceAll('{{TITLE}}', title)
    .replaceAll('{{QUESTION}}', question)
    .replaceAll('{{LANGUAGE}}', language);
}
