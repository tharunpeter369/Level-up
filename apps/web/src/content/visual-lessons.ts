// Pilot visual lessons (Issue #24) and concise Study Cards for Module 2.2 Core topics.
// Every entry is validated by StudyCardSchema from @skillforge/shared (see visual-lessons.test.ts).
import type { StudyCard } from "@skillforge/shared";
import { MODULE_1_CARDS } from "./modules/module-1/index.ts";

const TWO_POINTERS_CARD: StudyCard = {
  moduleNumber: 2,
  slug: "two-pointers",
  title: "Two pointers",
  category: "Type: Searching & comparing pattern (not a sorting algorithm)",
  prerequisites: [
    {
      moduleNumber: 2,
      slug: "arrays-and-hashing",
      label: "Arrays and hashing",
    },
  ],
  oneLiner:
    "Use two simple index numbers (L and R) in one loop to walk a list in RAM from both ends (or slow/fast from the left) — finding matching pairs, checking palindromes, or cleaning duplicates in one pass without sorting or copying the array.",
  analogy:
    "Picture a row of price tags pinned side-by-side on a kitchen wall (your array in RAM), and the chef (CPU) placing a left finger L on the cheapest tag and a right finger R on the priciest tag. To hit total 10: if L + R is too high, slide R one tag left; if too low, slide L one tag right. Neither finger copies the tags, sorts them, or builds a second wall — two fingers, one quick walk.",
  whenToUse:
    "USE when the list is sorted (pair/triplet sums, merging two sorted lists), checking palindromes from both ends, or cleaning/filtering duplicates in-place (slow/fast pointers). DO NOT use inward L/R pointers on an unsorted list when you need original indices — use a hash map instead.",
  complexityOrCost: "Time O(n) · Space O(1)",
  commonTrap:
    "Using inward L/R pointers on an unsorted array (the skipping rule only works when numbers grow left to right), or moving both pointers when the sum does not match.",
  guide: {
    whatIsIt:
      "Start from the physical layer: your list lives inside RAM (your laptop's short-term memory desk, which holds data with zero brain). A pointer here is NOT a scary low-level hardware address. It is just two tiny integer variables in your running function — let L = 0, R = prices.length - 1; — that the CPU keeps on the Stack (or right in a chip register) as slot bookmarks. Each loop step, the CPU reads prices[L] and prices[R], adds them, and slides one bookmark: if (prices[L] + prices[R] > 10) R--; else L++;. What it does NOT do: it does NOT sort the list, does NOT copy items into a second array, and does NOT move data inside RAM — it only changes the two numbers L and R. Why it exists: so the CPU skips huge chunks of impossible pairs safely instead of wasting time or extra RAM.",
    whyItMatters:
      "Without two pointers, a beginner writes a loop inside a loop: pick item 0 and test it against 1, 2, 3, 4, 5… then pick item 1 and test it again. On 10,000 items, the CPU executes about 50 million checks. You could use a Hash Map to go faster, but that allocates extra RAM for a whole lookup table. Two pointers finishes in at most 10,000 steps (one single walk) using zero extra RAM.",
    thinkFirst: [
      {
        question: "Is the array already sorted?",
        ifYes: "Use inward L/R two pointers directly — O(n) time and O(1) extra memory.",
        ifNo: "If you need original indices, use a Hash Map (O(n)). Otherwise sort first (O(n log n)), then run two pointers.",
      },
      {
        question: "Can the array contain duplicate numbers?",
        ifYes:
          "Run L/R directly on the duplicate array (do NOT delete duplicates first). On a match, skip repeats for unique pairs or multiply counts for all index pairs.",
        ifNo: "On a match, simply save [L, R] and move both L++ and R-- inward.",
      },
      {
        question: "Do you need ONLY one matching pair?",
        ifYes: "Return [L, R] immediately on the first match.",
        ifNo: "Keep looping while L < R: save the pair, move both L++ and R--, and collect all pairs or add to count.",
      },
      {
        question: "Are you removing duplicates or filtering items in-place (not finding a pair)?",
        ifYes: "Use same-direction slow/fast pointers both starting from the left.",
        ifNo: "Use opposite-ends L/R pointers starting at 0 and length - 1.",
      },
    ],
    howItWorks: [
      "Make sure the array is sorted from smallest (left) to largest (right).",
      "Create two index variables: L = 0 (left end) and R = list.length - 1 (right end).",
      "While L < R, add list[L] + list[R] and compare the total with your target.",
      "If the total is TOO BIG, move R one step left (R--) to pick a smaller number.",
      "If the total is TOO SMALL, move L one step right (L++) to pick a bigger number.",
      "If the total EQUALS the target, you found the pair — stop and return [L, R].",
    ],
    wordsToKnow: [
      {
        term: "Pointer (L / R)",
        plain: "Just a normal number variable holding a list slot like 0 or 5.",
      },
      {
        term: "Sorted array",
        plain: "Numbers arranged in order from smallest on the left to biggest on the right.",
      },
      {
        term: "Nested loop (brute force)",
        plain: "A loop inside a loop that tries every pair — simple, but very slow.",
      },
      {
        term: "O(n) time",
        plain: "Work grows evenly with list size (one walk across the list).",
      },
      {
        term: "O(1) space",
        plain: "Uses only a couple of variables — no extra array needed.",
      },
      {
        term: "In-place",
        plain: "Changes the same array directly instead of copying it to a new one.",
      },
    ],
    realWorldUse:
      "Merging two sorted log files line by line, comparing two sorted user ID lists without copying memory, or filtering duplicates out of a sorted feed in-place.",
    edgeCases: [
      "Multiple matching pairs (example: target = 6 on [1, 2, 4, 5, 8, 11] → [1, 5] AND [2, 4]): do NOT stop on the first match — save the pair, move BOTH L++ and R--, and keep looping while L < R.",
      "Sorted list with duplicates (example: [1, 1, 2, 4, 5, 5], target = 6): to return UNIQUE pairs skip repeated values after a match; to COUNT all index combinations multiply leftCount × rightCount (or count × (count - 1) / 2 when nums[L] === nums[R]).",
      "Unsorted list asking for original indices: sorting changes positions AND costs O(n log n) — use a hash map instead to keep original indices in O(n).",
      "Empty list or only 1 item (length < 2): L < R is false right away, so return null / empty list safely.",
      "Negative numbers and zeros (example: [-5, -2, 0, 3, 7]): inward L/R pointers work identically as long as the list is sorted from smallest to largest.",
      "No matching pair exists: the loop stops when L meets R — always return null or [] cleanly.",
      "Same-direction vs opposite-ends: pair sum uses opposite ends (L at 0, R at end), while removing duplicates uses same-direction slow/fast pointers starting at the left.",
      "Beyond the basics (senior interviews): two pointers can also walk TWO separate sorted arrays (i and j) to merge them, or use 3 pointers (Dutch National Flag) to sort 0s, 1s, and 2s in one pass.",
    ],
    codeExample: {
      language: "js",
      title: "Find ALL unique pairs whose values add up to target (sorted array)",
      code: `function findAllPairs(nums, target) {
  let L = 0;                 // left marker starts at the smallest number
  let R = nums.length - 1;   // right marker starts at the largest number
  const pairs = [];

  while (L < R) {
    const sum = nums[L] + nums[R];
    if (sum === target) {
      pairs.push([nums[L], nums[R]]);
      L++;
      R--;
      // Skip duplicate values so we do not return the same pair twice
      while (L < R && nums[L] === nums[L - 1]) L++;
      while (L < R && nums[R] === nums[R + 1]) R--;
    } else if (sum > target) R--;  // too big → need a smaller number
    else L++;                      // too small → need a bigger number
  }
  return pairs;
}`,
    },
    fadedCode: {
      title: "findPair (sorted array) — fill the missing line",
      prompt: "When sum > target, which line safely moves toward target = 10?",
      codeBefore: `while (L < R) {
  const sum = nums[L] + nums[R];
  if (sum === target) return [L, R];
  if (sum > target) `,
      codeAfter: `;
  else L++;
}`,
      options: [
        {
          label: "R--",
          isCorrect: true,
          feedback: "Yes! Moving R left picks a smaller number, lowering the sum.",
        },
        {
          label: "L++",
          isCorrect: false,
          feedback: "Moving L right picks a bigger number, making the sum even larger.",
        },
        {
          label: "return null",
          isCorrect: false,
          feedback:
            "Returning null stops the search early — valid pairs may still exist to the left of R.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "Find two numbers that sum to target in an UNSORTED array and return their original indices.",
        choices: ["Two Pointers", "Hash Map", "Sliding Window"],
        answer: "Hash Map",
        why: "Sorting would destroy original indices and cost O(n log n). A Hash Map solves it in O(n).",
      },
      {
        scenario: "Find a pair summing to target in a SORTED array using O(1) extra memory.",
        choices: ["Two Pointers", "Hash Map", "Sliding Window"],
        answer: "Two Pointers",
        why: "Sorted order + O(1) memory is the exact signal for opposite-ends L/R two pointers.",
      },
      {
        scenario: "Find the maximum sum of any 4 side-by-side numbers in an array.",
        choices: ["Two Pointers", "Hash Map", "Sliding Window"],
        answer: "Sliding Window",
        why: "Side-by-side (contiguous) fixed-size slices are classic fixed sliding window.",
      },
      {
        scenario:
          "Remove duplicates from a sorted array in-place (modify the same array, O(1) extra space).",
        choices: ["Opposite-ends L/R", "Same-direction slow/fast", "Sliding Window"],
        answer: "Same-direction slow/fast",
        why: "Both markers walk left to right: fast finds new unique values and slow places them cleanly.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Pair sum in a sorted array",
        "Check if a string is a palindrome (ignoring punctuation)",
        "Remove duplicates from a sorted array in-place",
        "Find unique triplets that sum to zero (3Sum)",
        "Max area between two vertical lines (Container With Most Water)",
      ],
      qa: [
        {
          question: "Why use two pointers instead of a hash map if the array is already sorted?",
          sampleAnswer:
            "Both run in O(n) time, but two pointers uses O(1) extra space (just L and R). A hash map uses O(n) extra memory. If the array is NOT sorted and I need original indices, I pick the hash map.",
        },
        {
          question:
            "What if the sorted array has duplicate numbers and I must return unique answers?",
          sampleAnswer:
            "After saving a matching pair (or triplet), I move L forward while nums[L] equals the previous value, and move R backward while nums[R] equals the previous value. That avoids duplicate answers cleanly in one pass.",
        },
        {
          question: "How do you prove that moving R left never skips the real answer?",
          sampleAnswer:
            "Because the list is sorted, nums[L] is the smallest number still in range. If nums[L] + nums[R] is already greater than target, then pairing nums[R] with any larger number to the right of L will also be too big — so nums[R] can safely be dropped.",
        },
      ],
    },
    quiz: {
      question:
        "List is [1, 2, 4, 5, 8, 11] and target is 10. Right now L is at 1 and R is at 11 (sum = 12). What should you do next?",
      options: [
        {
          label: "Move L right (L++)",
          isCorrect: false,
          feedback:
            "Moving L right picks 2 (a bigger number), so the sum jumps up to 13 — even farther from 10.",
        },
        {
          label: "Move R left (R--)",
          isCorrect: true,
          feedback:
            "12 is bigger than 10, so we need a smaller sum. Moving R left drops 11 and checks 1 + 8 = 9.",
        },
        {
          label: "Move both L and R",
          isCorrect: false,
          feedback:
            "Never move both on a non-match — you could accidentally skip the real answer pair.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Searching & comparing pattern (ഇത് sorting അല്ല)",
        oneLiner:
          "RAM-ൽ അടുത്തടുത്ത് കിടക്കുന്ന ഒരു ലിസ്റ്റിൽ രണ്ട് സാധാരണ index നമ്പറുകൾ (L, R) ഒരു loop-ൽ വെച്ച്, രണ്ട് അറ്റങ്ങളിൽ നിന്നും (അല്ലെങ്കിൽ ഇടത്ത് നിന്ന് slow/fast ആയി) ഒരൊറ്റ നടത്തത്തിൽ ജോഡി കണ്ടെത്താനോ duplicates നീക്കാനോ ഉപയോഗിക്കുന്ന രീതി — ഇത് sorting അല്ല, array copy ചെയ്യുകയുമില്ല.",
        whatIsIt:
          "ആദ്യം ഇത് എവിടെയാണ് നടക്കുന്നത് എന്ന് നോക്കാം: നിങ്ങളുടെ ലിസ്റ്റ് (array) RAM-ലാണ് ഇരിക്കുന്നത് (ഡാറ്റ മാത്രം വെക്കുന്ന മേശ — RAM-ന് സ്വന്തമായി ബുദ്ധിയില്ല). ഇവിടെ 'pointer' എന്നത് പേടിക്കേണ്ട ഹാർഡ്വെയർ അഡ്രസ്സ് ഒന്നുമല്ല! let L = 0, R = prices.length - 1; എന്ന രണ്ട് ചെറിയ നമ്പർ വേരിയബിളുകൾ മാത്രമാണ് — running function-ന്റെ Stack-ൽ (അല്ലെങ്കിൽ CPU chip-നകത്ത്) CPU ഇവ സൂക്ഷിക്കുന്നു. ഓരോ loop-ലും CPU prices[L]-ഉം prices[R]-ഉം വായിച്ച് കൂട്ടുന്നു: if (prices[L] + prices[R] > 10) R--; else L++;. ഇത് ചെയ്യാത്ത കാര്യങ്ങൾ: ഇത് array sort ചെയ്യുന്നില്ല, copy ഉണ്ടാക്കുന്നില്ല, RAM-ലെ ഡാറ്റ നീക്കുന്നില്ല — L, R എന്ന രണ്ട് നമ്പറുകൾ മാത്രമേ മാറ്റുന്നുള്ളൂ. എന്തിന് വേണം: അസാധ്യമായ ജോഡികൾ സുരക്ഷിതമായി ഒഴിവാക്കി CPU സമയവും അധിക RAM-ഉം ലാഭിക്കാൻ.",
        whyItMatters:
          "Two pointers ഇല്ലെങ്കിൽ ഒരു loop-ന് ഉള്ളിൽ മറ്റൊരു loop വെച്ച് എല്ലാ ജോഡികളും ഒന്നൊന്നായി നോക്കേണ്ടി വരും. 10,000 items ഉണ്ടെങ്കിൽ CPU ഏകദേശം 5 കോടി ചെക്കിംഗുകൾ ചെയ്യണം! Hash Map ഉപയോഗിച്ചാൽ വേഗം കൂടും, പക്ഷെ അധിക RAM വേണ്ടി വരും. Two pointers ഒറ്റ നടത്തത്തിൽ (പരമാവധി 10,000 steps) അധിക RAM ഒട്ടുമില്ലാതെ തീർക്കുന്നു.",
        analogy:
          "അടുക്കളയിലെ ഭിത്തിയിൽ വില അനുസരിച്ച് ക്രമീകരിച്ചു തൂക്കിയ price tag-ുകൾ (RAM-ലെ array) സങ്കൽപ്പിക്കുക. പാചകക്കാരൻ (CPU) ഇടത് വിരൽ L ഏറ്റവും വില കുറഞ്ഞതിലും വലത് വിരൽ R ഏറ്റവും വില കൂടിയതിലും വെക്കുന്നു. ആകെത്തുക 10 ആക്കാൻ: തുക കൂടുതലാണെങ്കിൽ R ഇടത്തോട്ട് നീക്കുക; കുറവാണെങ്കിൽ L വലത്തോട്ട് നീക്കുക. Tag-ുകൾ മാറ്റിവെക്കുകയോ പുതിയ ഭിത്തി പണിയുകയോ ചെയ്യുന്നില്ല — രണ്ട് വിരലുകൾ മാത്രം, ഒരൊറ്റ നടത്തം.",
        realWorldUse:
          "ക്രമീകരിച്ച രണ്ട് log ഫയലുകൾ ഒന്നിച്ചു ചേർക്കൽ (merge), അധിക മെമ്മറി ഇല്ലാതെ രണ്ട് sorted user ID ലിസ്റ്റുകൾ താരതമ്യം ചെയ്യൽ, sorted ഫീഡിലെ duplicates നീക്കൽ.",
        thinkFirst: [
          {
            question: "ലിസ്റ്റ് ഇതിനകം sorted ആണോ?",
            ifYes: "L/R two pointers നേരെ ഉപയോഗിക്കാം — O(n) സമയവും O(1) മെമ്മറിയും.",
            ifNo: "Original index വേണമെങ്കിൽ Hash Map ഉപയോഗിക്കുക (O(n)). അല്ലെങ്കിൽ ആദ്യം sort ചെയ്ത് (O(n log n)) two pointers ഉപയോഗിക്കുക.",
          },
          {
            question: "ലിസ്റ്റിൽ duplicate നമ്പറുകൾ ഉണ്ടാകാമോ?",
            ifYes:
              "ആദ്യം duplicates നീക്കരുത്! Match കിട്ടുമ്പോൾ unique ജോഡികൾക്ക് ആവർത്തിച്ചവ skip ചെയ്യുക, അല്ലെങ്കിൽ എല്ലാ ജോഡികൾക്കും count ഗുണിക്കുക.",
            ifNo: "Match കിട്ടുമ്പോൾ [L, R] save ചെയ്ത് L++, R-- രണ്ടും മുന്നോട്ട് നീക്കുക.",
          },
          {
            question: "ഒരു ജോഡി മാത്രം മതിയോ?",
            ifYes: "ആദ്യ match കിട്ടുമ്പോൾ തന്നെ return [L, R] ചെയ്തു നിർത്തുക.",
            ifNo: "L < R ഉള്ളിടത്തോളം തുടരുക — ജോഡി save ചെയ്ത് L++, R-- രണ്ടും നീക്കി എല്ലാം ശേഖരിക്കുക.",
          },
          {
            question: "ജോഡി കണ്ടെത്തുകയല്ല, duplicates നീക്കുകയോ filter ചെയ്യുകയോ ആണോ?",
            ifYes: "രണ്ട് അറ്റങ്ങളിൽ നിന്നല്ല — ഇടത്ത് നിന്ന് തുടങ്ങുന്ന slow/fast pointers ഉപയോഗിക്കുക.",
            ifNo: "ഇടത് അറ്റത്ത് L ഉം വലത് അറ്റത്ത് R ഉം വെച്ച് opposite-ends രീതി ഉപയോഗിക്കുക.",
          },
        ],
        howItWorks: [
          "ആദ്യം ലിസ്റ്റ് ചെറുതിൽ നിന്ന് വലുതിലേക്ക് ക്രമീകരിച്ചിട്ടുണ്ടെന്ന് (sorted) ഉറപ്പാക്കുക.",
          "L = 0 (ഇടത് അറ്റം), R = അവസാന സ്ഥാനം എന്ന് രണ്ട് വേരിയബിളുകൾ വെക്കുക.",
          "L < R ഉള്ളിടത്തോളം list[L] + list[R] കൂട്ടി target-മായി താരതമ്യം ചെയ്യുക.",
          "തുക target-നേക്കാൾ കൂടുതലാണെങ്കിൽ R ഒന്ന് ഇടത്തോട്ട് നീക്കുക (R--).",
          "തുക target-നേക്കാൾ കുറവാണെങ്കിൽ L ഒന്ന് വലത്തോട്ട് നീക്കുക (L++).",
          "തുക തുല്യമായാൽ ജോഡി കിട്ടി — ഒരു ജോഡി മതിയെങ്കിൽ നിർത്തുക, എല്ലാ ജോഡികളും വേണമെങ്കിൽ save ചെയ്ത് L++, R-- രണ്ടും നീക്കുക.",
        ],
        wordsToKnow: [
          {
            term: "Pointer (L / R)",
            plain: "ലിസ്റ്റിലെ 0 അല്ലെങ്കിൽ 5 പോലുള്ള സ്ഥാനം ഓർത്തു വെക്കുന്ന സാധാരണ നമ്പർ വേരിയബിൾ.",
          },
          {
            term: "Sorted array",
            plain: "ചെറുത് ഇടത്തും വലുത് വലത്തും വരുന്ന വിധം ക്രമീകരിച്ച നമ്പർ ലിസ്റ്റ്.",
          },
          {
            term: "Nested loop (brute force)",
            plain: "ഒരു loop-ന് ഉള്ളിൽ മറ്റൊരു loop വെച്ച് എല്ലാ ജോഡികളും നോക്കുന്ന വേഗത കുറഞ്ഞ രീതി.",
          },
          {
            term: "O(n) time",
            plain: "ലിസ്റ്റിന്റെ വലിപ്പത്തിനനുസരിച്ച് ഒറ്റ നടത്തത്തിൽ തീരുന്ന ജോലി.",
          },
          {
            term: "O(1) space",
            plain: "രണ്ട് വേരിയബിൾ മാത്രം മതി — അധിക array വേണ്ട.",
          },
          {
            term: "In-place",
            plain: "പുതിയ copy ഉണ്ടാക്കാതെ അതേ array-ൽ തന്നെ മാറ്റം വരുത്തൽ.",
          },
        ],
        whenToUse:
          "Sorted array-ൽ pair/triplet sum, palindrome പരിശോധന, രണ്ട് sorted ലിസ്റ്റുകൾ merge ചെയ്യൽ, അല്ലെങ്കിൽ slow/fast pointers വെച്ച് in-place ആയി duplicates നീക്കൽ. Unsorted array-ൽ original index വേണമെങ്കിൽ ഇത് ഉപയോഗിക്കരുത് — hash map ഉപയോഗിക്കുക.",
        complexityOrCost: "സമയം O(n) · അധിക മെമ്മറി O(1)",
        commonTrap:
          "Unsorted array-ൽ L/R ഉപയോഗിക്കുന്നത് (നമ്പറുകൾ ക്രമത്തിലല്ലെങ്കിൽ skipping rule തെറ്റും), അല്ലെങ്കിൽ match ആകാത്തപ്പോൾ L, R രണ്ടും ഒരുമിച്ച് നീക്കുന്നത്.",
        edgeCases: [
          "ഒന്നിലധികം ജോഡികൾ (target = 6 → [1, 5], [2, 4]): ആദ്യ match-ൽ നിർത്തരുത് — save ചെയ്ത് L++ ഉം R-- ഉം നീക്കി തുടരുക.",
          "Duplicates ഉള്ള sorted array: ആദ്യം duplicates നീക്കരുത്! Unique ജോഡികൾ വേണമെങ്കിൽ match-ന് ശേഷം ആവർത്തിച്ച നമ്പറുകൾ skip ചെയ്യുക; എല്ലാ index ജോഡികളും എണ്ണണമെങ്കിൽ leftCount × rightCount (തുല്യമാണെങ്കിൽ c × (c - 1) / 2) ഉപയോഗിക്കുക.",
          "Unsorted array-ൽ original index വേണമെങ്കിൽ: sorting സ്ഥാനം മാറ്റുകയും O(n log n) സമയം എടുക്കുകയും ചെയ്യും — hash map ഉപയോഗിക്കുക.",
          "Empty array അല്ലെങ്കിൽ 1 item മാത്രം (length < 2): സുരക്ഷിതമായി null അല്ലെങ്കിൽ [] തിരികെ നൽകുക.",
          "Negative നമ്പറുകളും പൂജ്യവും: ലിസ്റ്റ് sorted ആണെങ്കിൽ അതേ രീതിയിൽ തന്നെ പ്രവർത്തിക്കും.",
          "ജോഡി കിട്ടിയില്ലെങ്കിൽ: loop കഴിയുമ്പോൾ null അല്ലെങ്കിൽ [] തിരികെ നൽകുക.",
          "Opposite-ends (L/R) vs Same-direction (slow/fast): pair sum-ന് രണ്ട് അറ്റങ്ങളിൽ നിന്ന് തുടങ്ങുക; duplicate നീക്കാൻ ഇടത്ത് നിന്ന് ഒരുമിച്ച് തുടങ്ങുക.",
          "അടുത്ത നില (senior interviews): രണ്ട് വ്യത്യസ്ത sorted array-കൾ merge ചെയ്യാൻ (i, j) അല്ലെങ്കിൽ 0, 1, 2 ഒരുമിച്ച് sort ചെയ്യാൻ 3 pointers (Dutch National Flag) ഉപയോഗിക്കാം.",
        ],
        interview: {
          howItIsAsked: [
            "Sorted array-ൽ target-ന് തുല്യമായ ജോഡി കണ്ടെത്തുക",
            "ഒരു string palindrome ആണോ എന്ന് പരിശോധിക്കുക",
            "Sorted array-ലെ duplicates in-place ആയി നീക്കുക",
            "തുക 0 ആകുന്ന unique 3 നമ്പറുകൾ (3Sum) കണ്ടെത്തുക",
            "രണ്ട് വരകൾക്കിടയിലെ പരമാവധി വിസ്തീർണ്ണം (Container With Most Water)",
          ],
          qa: [
            {
              question: "Array ഇതിനകം sorted ആണെങ്കിൽ hash map-ന് പകരം two pointers എന്തിന്?",
              sampleAnswer:
                "രണ്ടും O(n) സമയത്ത് തീരും, പക്ഷെ two pointers-ന് O(1) അധിക മെമ്മറി മാത്രമേ വേണ്ടൂ. Hash map O(n) മെമ്മറി എടുക്കും. Unsorted array-ൽ original index വേണമെങ്കിൽ hash map തിരഞ്ഞെടുക്കുക.",
            },
            {
              question: "Sorted array-ൽ duplicates ഉണ്ടെങ്കിൽ unique ജോഡികൾ എങ്ങനെ കിട്ടും?",
              sampleAnswer:
                "Match കിട്ടിയ ജോഡി save ചെയ്ത ശേഷം, ഒരേ നമ്പർ ആവർത്തിക്കുന്നിടത്തോളം L മുന്നോട്ടും R പിന്നോട്ടും skip ചെയ്യുക. അങ്ങനെ duplicate ജോഡികൾ ഒറ്റ നടത്തത്തിൽ ഒഴിവാക്കാം.",
            },
            {
              question: "R ഇടത്തോട്ട് നീക്കുമ്പോൾ ശരിയായ ഉത്തരം നഷ്ടമാകില്ലെന്ന് എങ്ങനെ ഉറപ്പിക്കാം?",
              sampleAnswer:
                "ലിസ്റ്റ് sorted ആയതിനാൽ L എന്നത് ഇനി ബാക്കിയുള്ളതിൽ ഏറ്റവും ചെറിയ നമ്പറാണ്. nums[L] + nums[R] ഇപ്പോഴേ target-നേക്കാൾ കൂടുതലാണെങ്കിൽ, അതിനേക്കാൾ വലിയ ഏത് നമ്പറുമായി nums[R] കൂട്ടിയാലും വീണ്ടും വലുതാകും. അതിനാൽ nums[R] സുരക്ഷിതമായി ഒഴിവാക്കാം.",
            },
          ],
        },
        fadedCode: {
          title: "findPair (sorted array) — വിട്ട ലൈൻ തിരഞ്ഞെടുക്കുക",
          prompt: "sum > target ആകുമ്പോൾ target = 10-ലേക്ക് അടുക്കാൻ ഏത് ലൈൻ ഉപയോഗിക്കണം?",
          codeBefore: `while (L < R) {
  const sum = nums[L] + nums[R];
  if (sum === target) return [L, R];
  if (sum > target) `,
          codeAfter: `;
  else L++;
}`,
          options: [
            {
              label: "R--",
              isCorrect: true,
              feedback: "അതെ! R ഇടത്തോട്ട് നീക്കുമ്പോൾ ചെറിയ നമ്പർ കിട്ടും, അതിനാൽ sum കുറയും.",
            },
            {
              label: "L++",
              isCorrect: false,
              feedback: "L വലത്തോട്ട് നീക്കുമ്പോൾ വലിയ നമ്പർ കിട്ടും, sum വീണ്ടും കൂടും.",
            },
            {
              label: "return null",
              isCorrect: false,
              feedback: "അത് loop നേരത്തെ നിർത്തും — ശരിയായ ജോഡി ഇനിയും മുന്നിലുണ്ടാകാം.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "UNSORTED array-ൽ തുക target ആകുന്ന രണ്ട് നമ്പറുകളുടെ original index കണ്ടെത്തുക.",
            choices: ["Two Pointers", "Hash Map", "Sliding Window"],
            answer: "Hash Map",
            why: "Sorting ചെയ്താൽ original index നഷ്ടമാകും. Hash Map O(n) സമയത്ത് കൃത്യമായി പരിഹരിക്കും.",
          },
          {
            scenario: "SORTED array-ൽ O(1) അധിക മെമ്മറി മാത്രം വെച്ച് target ജോഡി കണ്ടെത്തുക.",
            choices: ["Two Pointers", "Hash Map", "Sliding Window"],
            answer: "Two Pointers",
            why: "Sorted array + O(1) മെമ്മറി — ഇതാണ് opposite-ends L/R two pointers-ന്റെ കൃത്യമായ സൂചന.",
          },
          {
            scenario: "അടുത്തടുത്ത് കിടക്കുന്ന (contiguous) ഏത് 4 നമ്പറുകളുടെയും പരമാവധി തുക കണ്ടെത്തുക.",
            choices: ["Two Pointers", "Hash Map", "Sliding Window"],
            answer: "Sliding Window",
            why: "ഒരേ വലിപ്പത്തിലുള്ള അടുത്തടുത്ത slice — ഇത് fixed sliding window ആണ്.",
          },
          {
            scenario:
              "Sorted array-ൽ നിന്ന് duplicates പുതിയ array ഇല്ലാതെ (in-place, O(1) space) നീക്കുക.",
            choices: ["Opposite-ends L/R", "Same-direction slow/fast", "Sliding Window"],
            answer: "Same-direction slow/fast",
            why: "രണ്ട് marker-കളും ഇടത്ത് നിന്ന് വലത്തോട്ട് പോകുന്നു: fast പുതിയ value കണ്ടെത്തി slow സ്ഥാനത്ത് എഴുതുന്നു.",
          },
        ],
        quiz: {
          question:
            "ലിസ്റ്റ് [1, 2, 4, 5, 8, 11], target = 10. ഇപ്പോൾ L = 1, R = 11 (sum = 12). അടുത്തതായി എന്ത് ചെയ്യണം?",
          options: [
            {
              label: "L വലത്തോട്ട് നീക്കുക (L++)",
              isCorrect: false,
              feedback: "L വലത്തോട്ട് നീക്കിയാൽ 2 കിട്ടും, അപ്പോൾ sum 13 ആകും — 10-ൽ നിന്ന് കൂടുതൽ ദൂരേക്ക് പോകും.",
            },
            {
              label: "R ഇടത്തോട്ട് നീക്കുക (R--)",
              isCorrect: true,
              feedback:
                "12 എന്നത് 10-നേക്കാൾ വലുതാണ്, അതിനാൽ ചെറിയ sum വേണം. R ഇടത്തോട്ട് നീക്കി 1 + 8 = 9 പരിശോധിക്കാം.",
            },
            {
              label: "L ഉം R ഉം ഒരുമിച്ച് നീക്കുക",
              isCorrect: false,
              feedback: "Match ആകാത്തപ്പോൾ രണ്ടും ഒരുമിച്ച് നീക്കിയാൽ ശരിയായ ജോഡി അബദ്ധത്തിൽ വിട്ടുപോകും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "array",
    title: "Pair sum on a sorted array (target = 10)",
    goal: "Watch BOTH moves: R moves left when the sum is too big, and L moves right when the sum is too small.",
    values: [1, 2, 4, 5, 8, 11],
    steps: [
      {
        badge: "1 · Start",
        caption:
          "Place marker L at slot [0] (smallest value: 1) and marker R at slot [5] (largest value: 11). The dashed box shows the pairs still worth checking.",
        window: { start: 0, end: 5, label: "Active range", tone: "primary" },
        highlights: [
          { index: 0, tone: "primary", tag: "min" },
          { index: 5, tone: "primary", tag: "max" },
        ],
        pointers: [
          { index: 0, label: "L", tone: "primary" },
          { index: 5, label: "R", tone: "primary" },
        ],
        metrics: [
          { label: "L + R", value: "1 + 11 = ?", tone: "neutral" },
          { label: "Target", value: "10", tone: "neutral" },
        ],
        predict: {
          prompt:
            "1 + 11 = 12, which is BIGGER than target 10. Before clicking Next, which marker should move?",
          options: [
            {
              label: "Move L right (L++)",
              isCorrect: false,
              feedback: "L++ picks 2, making the sum 13 (even bigger). We need a smaller sum!",
            },
            {
              label: "Move R left (R--)",
              isCorrect: true,
              feedback: "12 > 10, so move R left to drop 11 and pick a smaller number (8).",
            },
          ],
        },
      },
      {
        badge: "2 · Too big",
        caption:
          "1 + 11 = 12, which is BIGGER than 10. Since 1 is already the smallest number left, 11 can never pair with anything here. Move R one step left to rule out 11.",
        window: { start: 0, end: 5, label: "12 > 10 · shrink R", tone: "warn" },
        highlights: [
          { index: 0, tone: "primary", tag: "keep" },
          { index: 5, tone: "warn", tag: "drop" },
        ],
        pointers: [
          { index: 0, label: "L", tone: "primary" },
          { index: 5, label: "R", tone: "warn" },
        ],
        metrics: [
          { label: "Sum", value: "12 > 10", tone: "warn" },
          { label: "Move", value: "R-- (5 → 4)", tone: "warn" },
        ],
        predict: {
          prompt: "After R moves to 8, sum is 1 + 8 = 9 (smaller than 10). What should move next?",
          options: [
            {
              label: "Move L right (L++)",
              isCorrect: true,
              feedback: "9 < 10, so move L right from 1 to 2 to make the sum bigger (2 + 8 = 10)!",
            },
            {
              label: "Move R left (R--)",
              isCorrect: false,
              feedback: "R-- picks 5, shrinking the sum to 6 — farther from 10.",
            },
          ],
        },
      },
      {
        badge: "3 · Too small",
        caption:
          "Now L is 1 and R is 8. 1 + 8 = 9, which is SMALLER than 10. Since 8 is the largest number left, 1 can never reach 10. Move L one step right to rule out 1.",
        window: { start: 0, end: 4, label: "9 < 10 · move L", tone: "primary" },
        highlights: [
          { index: 0, tone: "warn", tag: "drop" },
          { index: 4, tone: "primary", tag: "keep" },
        ],
        pointers: [
          { index: 0, label: "L", tone: "warn" },
          { index: 4, label: "R", tone: "primary" },
        ],
        metrics: [
          { label: "Sum", value: "9 < 10", tone: "primary" },
          { label: "Move", value: "L++ (0 → 1)", tone: "primary" },
        ],
      },
      {
        badge: "4 · Match",
        caption:
          "Now L is at slot [1] (value 2) and R is at slot [4] (value 8). 2 + 8 = 10 — exact match! Return indices [1, 4].",
        window: { start: 1, end: 4, label: "Found target 10", tone: "ok" },
        highlights: [
          { index: 1, tone: "ok", tag: "match" },
          { index: 4, tone: "ok", tag: "match" },
        ],
        pointers: [
          { index: 1, label: "L", tone: "ok" },
          { index: 4, label: "R", tone: "ok" },
        ],
        metrics: [
          { label: "Sum", value: "2 + 8 = 10", tone: "ok" },
          { label: "Answer", value: "[1, 4]", tone: "ok" },
        ],
      },
      {
        badge: "5 · Why it wins",
        caption:
          "Done in only 3 checks! A nested-loop brute force could check up to 15 pairs on this tiny 6-item list. On 10,000 items, the speedup is huge.",
        highlights: [
          { index: 1, tone: "ok", tag: "2" },
          { index: 4, tone: "ok", tag: "8" },
        ],
        pointers: [
          { index: 1, label: "L", tone: "ok" },
          { index: 4, label: "R", tone: "ok" },
        ],
        metrics: [
          { label: "Two pointers", value: "3 checks", tone: "ok" },
          { label: "Brute force", value: "up to 15 pairs", tone: "neutral" },
        ],
      },
    ],
  },
  extraVisuals: [
    {
      kind: "array",
      title: "Bonus 1 · Find ALL matching pairs (target = 6)",
      goal: "When you hit a match, save it and move BOTH L++ and R-- so you keep finding every pair in one pass.",
      values: [1, 2, 4, 5, 8, 11],
      steps: [
        {
          badge: "1 · Too big",
          caption: "L at 1, R at 11 → 12 > 6. Move R left to shrink the sum.",
          window: { start: 0, end: 5, label: "12 > 6 · R--", tone: "warn" },
          highlights: [
            { index: 0, tone: "primary" },
            { index: 5, tone: "warn", tag: "drop" },
          ],
          pointers: [
            { index: 0, label: "L", tone: "primary" },
            { index: 5, label: "R", tone: "warn" },
          ],
          metrics: [
            { label: "Saved", value: "[]", tone: "neutral" },
            { label: "Target", value: "6", tone: "neutral" },
          ],
        },
        {
          badge: "2 · Too big",
          caption: "L at 1, R at 8 → 9 > 6. Still too big — move R left again.",
          window: { start: 0, end: 4, label: "9 > 6 · R--", tone: "warn" },
          highlights: [
            { index: 0, tone: "primary" },
            { index: 4, tone: "warn", tag: "drop" },
          ],
          pointers: [
            { index: 0, label: "L", tone: "primary" },
            { index: 4, label: "R", tone: "warn" },
          ],
          metrics: [
            { label: "Saved", value: "[]", tone: "neutral" },
            { label: "Sum", value: "9 > 6", tone: "warn" },
          ],
        },
        {
          badge: "3 · Pair 1",
          caption: "L at 1, R at 5 → 6 === 6! Save [1, 5] and do NOT stop — move BOTH L++ and R--.",
          window: { start: 0, end: 3, label: "Save [1, 5]", tone: "ok" },
          highlights: [
            { index: 0, tone: "ok", tag: "save" },
            { index: 3, tone: "ok", tag: "save" },
          ],
          pointers: [
            { index: 0, label: "L", tone: "ok" },
            { index: 3, label: "R", tone: "ok" },
          ],
          metrics: [
            { label: "Saved", value: "[[1,5]]", tone: "ok" },
            { label: "Next", value: "L++ and R--", tone: "primary" },
          ],
        },
        {
          badge: "4 · Pair 2",
          caption:
            "L at 2, R at 4 → 6 === 6! Save [2, 4] and move both inward again. Now L crosses R, so STOP!",
          window: { start: 1, end: 2, label: "Save [2, 4]", tone: "ok" },
          highlights: [
            { index: 1, tone: "ok", tag: "save" },
            { index: 2, tone: "ok", tag: "save" },
          ],
          pointers: [
            { index: 1, label: "L", tone: "ok" },
            { index: 2, label: "R", tone: "ok" },
          ],
          metrics: [
            { label: "Answer", value: "[[1,5], [2,4]]", tone: "ok" },
            { label: "Passes", value: "1 pass O(n)", tone: "ok" },
          ],
        },
      ],
    },
    {
      kind: "array",
      title: "Bonus 2 · Same-direction slow/fast (remove duplicates)",
      goal: "Both markers start at the left: fast scouts for new unique values, slow marks where to place them.",
      values: [1, 1, 2, 2, 3],
      steps: [
        {
          badge: "1 · Start",
          caption: "Both slow and fast begin at the left. Slot [0] (value 1) is always unique.",
          highlights: [{ index: 0, tone: "ok", tag: "keep" }],
          pointers: [
            { index: 0, label: "slow", tone: "ok" },
            { index: 1, label: "fast", tone: "primary" },
          ],
          metrics: [{ label: "Unique count", value: "1", tone: "ok" }],
        },
        {
          badge: "2 · Skip copy",
          caption: "fast sees 1, which matches slow (1). Skip it — move only fast right.",
          highlights: [
            { index: 0, tone: "ok", tag: "keep" },
            { index: 1, tone: "warn", tag: "dup" },
          ],
          pointers: [
            { index: 0, label: "slow", tone: "ok" },
            { index: 1, label: "fast", tone: "warn" },
          ],
          metrics: [{ label: "Action", value: "Skip duplicate 1", tone: "warn" }],
        },
        {
          badge: "3 · New value",
          caption: "fast finds 2 (different from 1). Move slow right and write 2 into slot [1].",
          values: [1, 2, 2, 2, 3],
          highlights: [
            { index: 0, tone: "ok", tag: "keep" },
            { index: 1, tone: "ok", tag: "write" },
            { index: 2, tone: "primary" },
          ],
          pointers: [
            { index: 1, label: "slow", tone: "ok" },
            { index: 2, label: "fast", tone: "primary" },
          ],
          metrics: [{ label: "Unique count", value: "2", tone: "ok" }],
        },
        {
          badge: "4 · Done",
          caption:
            "fast finds 3, writes it to slot [2]. First 3 slots are [1, 2, 3] — zero extra array!",
          values: [1, 2, 3, 2, 3],
          window: { start: 0, end: 2, label: "Unique prefix", tone: "ok" },
          highlights: [
            { index: 0, tone: "ok" },
            { index: 1, tone: "ok" },
            { index: 2, tone: "ok" },
          ],
          pointers: [
            { index: 2, label: "slow", tone: "ok" },
            { index: 4, label: "fast", tone: "primary" },
          ],
          metrics: [
            { label: "Result", value: "[1, 2, 3]", tone: "ok" },
            { label: "Extra space", value: "O(1)", tone: "ok" },
          ],
        },
      ],
    },
  ],
};

const SLIDING_WINDOW_CARD: StudyCard = {
  moduleNumber: 2,
  slug: "sliding-window-fixed-and-variable",
  title: "Sliding window (fixed & variable)",
  category: "Type: Subarray & substring counting pattern",
  prerequisites: [
    {
      moduleNumber: 2,
      slug: "two-pointers",
      label: "Two pointers",
    },
  ],
  oneLiner:
    "Slide a tiny moving frame (just two index numbers L and R in your loop, not a copied array) across side-by-side items in RAM — updating the running total by adding the new right item and dropping the old left item.",
  analogy:
    "Picture 6 fence posts standing side-by-side in a row (your array in RAM). You hold a cardboard cutout showing 3 posts at a time, while your notebook holds just one number: the current sum. When you step 1 post right, you do NOT re-count the 2 posts still inside the frame or build a new fence — you only cross out the post that left on the left and add the new post that entered on the right.",
  whenToUse:
    "Questions asking for the max sum, average, longest, or shortest CONTIGUOUS (side-by-side) subarray or substring.",
  complexityOrCost: "Time O(n) · Space O(1) or O(k)",
  commonTrap:
    "Forgetting to subtract the item leaving the left side, or using sliding window when the problem asks for non-contiguous items.",
  guide: {
    whatIsIt:
      "Physical layer first: the full array sits side-by-side in RAM (short-term memory — zero brain). A sliding window is NOT a new sliced array copied into RAM every step! It lives as just two tiny index variables (L and R) plus one running sum variable on your function's Stack, updated directly by the CPU inside a single loop: sum += nums[R]; sum -= nums[R - k];. What it does NOT do: it does NOT call slice() (which wastes RAM allocating copies), does NOT sort, and cannot jump across non-neighboring items. Why it exists: because adjacent windows share almost all the same numbers, reusing the old total saves the CPU from repeating the exact same additions thousands of times.",
    whyItMatters:
      "Without a sliding window, checking every 1,000-item slice inside a 100,000-item array forces the CPU to run 100 million additions (O(n × k) work). Sliding the frame updates just 2 slots per step — cutting that down to 100,000 steps (one single O(n) pass) with zero extra array copies in RAM.",
    thinkFirst: [
      {
        question: "Must the items be contiguous (side-by-side with no gaps)?",
        ifYes: "Sliding window fits great — keep L and R as the moving slice edges.",
        ifNo: "Do NOT use sliding window. Use a Hash Map, Two Pointers, or DP instead.",
      },
      {
        question: "Is the window size fixed (always k items)?",
        ifYes: "Sum the first k items once, then slide by +newRight and -oldLeft each step.",
        ifNo: "Use a variable window: expand R to meet the rule, then shrink L while valid.",
      },
      {
        question: "Can the array have negative numbers?",
        ifYes:
          "Fixed window still works (just init best to the first window sum, NOT 0). Variable 'sum >= target' breaks — switch to prefix sums.",
        ifNo: "Both fixed and variable sliding windows work reliably in O(n).",
      },
    ],
    howItWorks: [
      "Sum the first k items (from slot 0 to k - 1). Save that as both sum and best.",
      "Move the window one slot right: add the new right item (nums[R]).",
      "Subtract the old left item that just fell outside the window (nums[L]).",
      "Compare the updated sum with best and keep whichever is larger.",
      "Repeat until R reaches the end of the array, then return best.",
    ],
    wordsToKnow: [
      {
        term: "Contiguous",
        plain: "Items sitting right next to each other with no gaps in between.",
      },
      {
        term: "Subarray / Substring",
        plain: "A connected slice inside an array or piece of text.",
      },
      {
        term: "Fixed window (size k)",
        plain: "The slice always holds the exact same count of items, like 3 at a time.",
      },
      {
        term: "O(n × k) vs O(n)",
        plain: "Re-adding k items every step is slow; updating just 2 items finishes in one walk.",
      },
    ],
    realWorldUse:
      "API rate limiters ('max 100 requests in the last 60 seconds'), moving averages on stock/sensor dashboards, and detecting bursts of errors in live logs.",
    edgeCases: [
      "k larger than array length or k <= 0: handle early before building the first window.",
      "Negative numbers: do NOT initialize best = 0 (if every window sum is negative, 0 would be a wrong answer — start with the first window sum).",
      "Duplicate characters or values (variable window): use a frequency Map, not just a boolean, when shrinking the left side.",
      "Negative values with variable-size 'sum >= target': sliding window breaks because shrinking left might make the sum bigger instead of smaller.",
    ],
    codeExample: {
      language: "js",
      title: "Maximum sum of any k side-by-side numbers",
      code: `function maxWindowSum(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i]; // build first window
  let best = sum;

  for (let R = k; R < nums.length; R++) {
    sum += nums[R];       // add the new item entering on the right
    sum -= nums[R - k];   // drop the old item leaving on the left
    if (sum > best) best = sum;
  }
  return best;
}`,
    },
    fadedCode: {
      title: "maxWindowSum (fixed window k) — fill the missing line",
      prompt:
        "After adding the new right item nums[R], which line keeps the window size equal to k?",
      codeBefore: `for (let R = k; R < nums.length; R++) {
  sum += nums[R];
  `,
      codeAfter: `
  if (sum > best) best = sum;
}`,
      options: [
        {
          label: "sum -= nums[R - k];",
          isCorrect: true,
          feedback:
            "Yes! Dropping the item that just fell off the left edge keeps the window at exact size k in O(1).",
        },
        {
          label: "sum -= nums[0];",
          isCorrect: false,
          feedback:
            "That always subtracts slot 0 instead of the moving left edge — wrong on every slide after the first!",
        },
        {
          label: "sum = 0;",
          isCorrect: false,
          feedback:
            "Wiping sum to 0 throws away the overlapping items still inside the frame and breaks the running total.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "Find the maximum sum of any 5 side-by-side (contiguous) numbers in an array.",
        choices: ["Fixed Sliding Window", "Two Pointers", "Hash Map"],
        answer: "Fixed Sliding Window",
        why: "Contiguous fixed-size k slices are the classic fixed sliding window (+newRight, -oldLeft).",
      },
      {
        scenario: "Find the longest substring with no repeating characters.",
        choices: ["Fixed Sliding Window", "Variable Sliding Window", "Binary Search"],
        answer: "Variable Sliding Window",
        why: "Expand R to include new characters and shrink L whenever a duplicate enters the window.",
      },
      {
        scenario:
          "Find two numbers summing to target in an UNSORTED array and return their indices.",
        choices: ["Fixed Sliding Window", "Variable Sliding Window", "Hash Map"],
        answer: "Hash Map",
        why: "The pair does not have to be side-by-side, so a Hash Map finds complements in O(n).",
      },
      {
        scenario: "Find a pair summing to target in a SORTED array using O(1) extra memory.",
        choices: ["Variable Sliding Window", "Opposite-ends Two Pointers", "Hash Map"],
        answer: "Opposite-ends Two Pointers",
        why: "Sorted order plus non-contiguous pair lookup fits inward L/R two pointers.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Maximum sum / average of subarray of size k",
        "Longest substring without repeating characters",
        "Smallest subarray with sum >= target",
        "Find all anagrams of a pattern inside a string",
      ],
      qa: [
        {
          question: "How do you know a problem is sliding window instead of two pointers?",
          sampleAnswer:
            "Sliding window is for CONTIGUOUS (side-by-side) subarrays or substrings where you track a running count, sum, or character map. Opposite-end two pointers usually checks sorted pairs or compares ends.",
        },
        {
          question:
            "Why can you NOT use a variable sliding window for 'shortest subarray with sum >= k' if there are negative numbers?",
          sampleAnswer:
            "Because shrinking the left side is only guaranteed to reduce the sum when numbers are non-negative. Negative numbers break that guarantee — use prefix sums with a monotonic deque or hash map instead.",
        },
      ],
    },
    quiz: {
      question:
        "Our window of size 3 holds [2, 1, 5] with sum = 8. Next number on the right is 1. How do we get the new sum?",
      options: [
        {
          label: "8 - 2 + 1 = 7",
          isCorrect: true,
          feedback:
            "Subtract the 2 leaving on the left and add the 1 entering on the right. No need to re-add 1 + 5!",
        },
        {
          label: "8 + 1 = 9",
          isCorrect: false,
          feedback: "That forgets to drop the 2 on the left, so the window would hold 4 items.",
        },
        {
          label: "Re-add all three: 1 + 5 + 1",
          isCorrect: false,
          feedback:
            "That gives the right number, but wastes time re-adding items inside the window.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Subarray & substring counting pattern",
        oneLiner:
          "RAM-ൽ അടുത്തടുത്ത് കിടക്കുന്ന items-ന് മുകളിലൂടെ രണ്ട് സാധാരണ index നമ്പറുകൾ (L, R) ഒരു ചട്ടക്കൂട് പോലെ നീക്കി, പുതിയ വലത് item കൂട്ടി പഴയ ഇടത് item കുറച്ച് ഒറ്റ നടത്തത്തിൽ തുക കണ്ടെത്തുന്ന രീതി — പുതിയ array copy ചെയ്യുന്നില്ല.",
        whatIsIt:
          "ആദ്യം physical layer നോക്കാം: മുഴുവൻ array-യും RAM-ൽ അടുത്തടുത്ത് ഇരിക്കുന്നു. Sliding window എന്നാൽ ഓരോ ഘട്ടത്തിലും slice() ചെയ്ത് പുതിയ array ഉണ്ടാക്കുകയല്ല! running function-ന്റെ Stack-ൽ L, R എന്ന രണ്ട് index നമ്പറുകളും sum എന്ന ഒരു വേരിയബിളും മാത്രമാണ് ഉള്ളത്. CPU ഓരോ loop-ലും sum += nums[R]; sum -= nums[R - k]; എന്ന് 2 ചെറിയ മാറ്റങ്ങൾ മാത്രം ചെയ്യുന്നു. ഇത് ചെയ്യാത്തത്: ഇത് പുതിയ array copy ചെയ്യുന്നില്ല, sort ചെയ്യുന്നില്ല, വിട്ടുവിട്ടുള്ള (non-contiguous) items-ൽ ഉപയോഗിക്കാനും കഴിയില്ല.",
        whyItMatters:
          "Sliding window ഇല്ലെങ്കിൽ 1,00,000 items-ൽ 1,000 വലിപ്പമുള്ള ഓരോ slice-ഉം വീണ്ടും വീണ്ടും കൂട്ടാൻ CPU-ന് 10 കോടി കണക്കുകൂട്ടൽ വേണ്ടി വരും (O(n × k)). Window നീക്കുമ്പോൾ ഓരോ step-ലും 2 items മാത്രം അപ്ഡേറ്റ് ചെയ്യുന്നതിനാൽ 1,00,000 steps-ൽ (O(n)) അധിക RAM ഇല്ലാതെ തീർക്കാം.",
        analogy:
          "വരിവരിയായി നിൽക്കുന്ന 6 വേലിത്തൂണുകൾ (RAM-ലെ array) സങ്കൽപ്പിക്കുക. ഒരു സമയം 3 തൂണുകൾ മാത്രം കാണുന്ന ഒരു കാർഡ്ബോർഡ് ഫ്രെയിമും തുക എഴുതിയ ഒരു നോട്ട്ബുക്കും നിങ്ങളുടെ കയ്യിലുണ്ട്. 1 തൂൺ വലത്തോട്ട് നീങ്ങുമ്പോൾ നടുവിലുള്ള 2 തൂണുകൾ വീണ്ടും എണ്ണുകയല്ല — ഇടത്തേക്ക് പുറത്തുപോയ തൂൺ കുറച്ച്, വലത്തുനിന്ന് കയറിയ പുതിയ തൂൺ മാത്രം കൂട്ടിയാൽ മതി.",
        realWorldUse:
          "API rate limiters ('കഴിഞ്ഞ 60 സെക്കൻഡിൽ പരമാവധി 100 requests'), സ്റ്റോക്ക്/സെൻസർ ഡാഷ്ബോർഡുകളിലെ moving average, live logs-ലെ error burst കണ്ടെത്തൽ.",
        thinkFirst: [
          {
            question: "Items അടുത്തടുത്ത് (contiguous, ഇടവേളയില്ലാതെ) ആകണോ?",
            ifYes: "Sliding window നന്നായി യോജിക്കും — L ഉം R ഉം moving edges ആയി വെക്കുക.",
            ifNo: "Sliding window ഉപയോഗിക്കരുത്. Hash Map, Two Pointers, അല്ലെങ്കിൽ DP ഉപയോഗിക്കുക.",
          },
          {
            question: "Window വലിപ്പം സ്ഥിരമാണോ (എപ്പോഴും k items)?",
            ifYes: "ആദ്യ k items ഒരിക്കൽ കൂട്ടി, പിന്നെ ഓരോ തവണയും +newRight, -oldLeft ചെയ്യുക.",
            ifNo: "Variable window ഉപയോഗിക്കുക: നിബന്ധന തികയ്ക്കാൻ R വലുതാക്കുക, valid ആയിരിക്കെ L ചുരുക്കുക.",
          },
          {
            question: "Array-യിൽ negative നമ്പറുകൾ ഉണ്ടാകാമോ?",
            ifYes:
              "Fixed window പ്രവർത്തിക്കും (best = ആദ്യ window sum എന്ന് തുടങ്ങുക, 0 അല്ല). Variable 'sum >= target' തകരും — prefix sums ഉപയോഗിക്കുക.",
            ifNo: "Fixed ഉം variable ഉം രണ്ടും O(n) സമയത്ത് സുരക്ഷിതമായി പ്രവർത്തിക്കും.",
          },
        ],
        howItWorks: [
          "ആദ്യ k items (സ്ഥാനം 0 മുതൽ k - 1 വരെ) കൂട്ടി sum ഉം best ഉം ആയി സൂക്ഷിക്കുക.",
          "Window 1 സ്ഥാനം വലത്തോട്ട് നീക്കുക: പുതുതായി കയറിയ വലത് item (nums[R]) കൂട്ടുക.",
          "ഇടതുവശത്ത് പുറത്തുപോയ പഴയ item (nums[L]) കുറയ്ക്കുക.",
          "പുതിയ sum ഉം best ഉം താരതമ്യം ചെയ്ത് വലുത് സൂക്ഷിക്കുക.",
          "R array-യുടെ അവസാനമെത്തുന്നതുവരെ തുടരുക, ശേഷം best തിരികെ നൽകുക.",
        ],
        wordsToKnow: [
          {
            term: "Contiguous",
            plain: "ഇടവേളയില്ലാതെ പരസ്പരം അടുത്തടുത്ത് കിടക്കുന്ന items.",
          },
          {
            term: "Subarray / Substring",
            plain: "ഒരു array-യുടെയോ text-ന്റെയോ ഉള്ളിലെ തുടർച്ചയായ കഷ്ണം.",
          },
          {
            term: "Fixed window (size k)",
            plain: "എപ്പോഴും ഒരേ എണ്ണം items (ഉദാ: 3) ഉൾക്കൊള്ളുന്ന ചട്ടക്കൂട്.",
          },
          {
            term: "O(n × k) vs O(n)",
            plain:
              "ഓരോ തവണയും k items വീണ്ടും കൂട്ടുന്നത് slow ആണ്; 2 items മാത്രം മാറ്റുന്നത് ഒറ്റ നടത്തത്തിൽ തീരും.",
          },
        ],
        whenToUse:
          "അടുത്തടുത്ത് കിടക്കുന്ന (contiguous) subarray അല്ലെങ്കിൽ substring-ന്റെ പരമാവധി തുക, ശരാശരി, ഏറ്റവും നീളമുള്ളത് അല്ലെങ്കിൽ ചെറിയത് കണ്ടെത്താൻ. വിട്ടുവിട്ടുള്ള items-ന് ഉപയോഗിക്കരുത്.",
        complexityOrCost: "സമയം O(n) · അധിക മെമ്മറി O(1) അല്ലെങ്കിൽ O(k)",
        commonTrap:
          "ഇടതുവശത്ത് നിന്ന് പുറത്തുപോകുന്ന item കുറയ്ക്കാൻ മറക്കുന്നത്, അല്ലെങ്കിൽ contiguous അല്ലാത്ത ചോദ്യങ്ങളിൽ sliding window ഉപയോഗിക്കുന്നത്.",
        edgeCases: [
          "k array വലിപ്പത്തേക്കാൾ വലുതാണെങ്കിലോ k <= 0 ആണെങ്കിലോ ആദ്യ window തുടങ്ങുന്നതിന് മുൻപേ കൈകാര്യം ചെയ്യുക.",
          "Negative നമ്പറുകൾ: best = 0 എന്ന് തുടങ്ങരുത് (എല്ലാ sum ഉം negative ആയാൽ 0 തെറ്റാകും — ആദ്യ window sum വെച്ച് തുടങ്ങുക).",
          "Duplicate അക്ഷരങ്ങൾ/വിലകൾ (variable window): ഇടതുവശം ചുരുക്കുമ്പോൾ boolean അല്ല, frequency Map ഉപയോഗിക്കുക.",
          "Negative നമ്പറുകൾ + variable 'sum >= target': ഇടതുവശം ചുരുക്കിയാൽ sum കൂടാൻ സാധ്യതയുള്ളതിനാൽ sliding window തകരും.",
        ],
        interview: {
          howItIsAsked: [
            "Size k ആയ subarray-യുടെ പരമാവധി തുക / ശരാശരി",
            "ആവർത്തിക്കാത്ത അക്ഷരങ്ങളുള്ള ഏറ്റവും നീളമുള്ള substring",
            "തുക target-നേക്കാൾ വലുതോ തുല്യമോ ആയ ഏറ്റവും ചെറിയ subarray",
            "ഒരു string-നുള്ളിലെ എല്ലാ anagrams-ഉം കണ്ടെത്തുക",
          ],
          qa: [
            {
              question: "Two pointers-ന് പകരം sliding window ആണെന്ന് എങ്ങനെ തിരിച്ചറിയാം?",
              sampleAnswer:
                "അടുത്തടുത്ത (contiguous) subarrays അല്ലെങ്കിൽ substrings-ൽ running sum, count, അല്ലെങ്കിൽ character map ട്രാക്ക് ചെയ്യാനാണ് sliding window. Opposite-ends two pointers സാധാരണയായി sorted ജോഡികൾക്കോ അറ്റങ്ങൾ താരതമ്യം ചെയ്യാനോ ആണ്.",
            },
            {
              question:
                "Negative നമ്പറുകൾ ഉണ്ടെങ്കിൽ 'sum >= k' എന്ന variable sliding window എന്തുകൊണ്ട് പ്രവർത്തിക്കില്ല?",
              sampleAnswer:
                "എല്ലാ നമ്പറുകളും non-negative ആയാൽ മാത്രമേ ഇടതുവശം ചുരുക്കുമ്പോൾ sum കുറയുമെന്ന് ഉറപ്പുള്ളൂ. Negative നമ്പറുകൾ ആ നിയമം തകർക്കും — പകരം prefix sums with monotonic deque അല്ലെങ്കിൽ hash map ഉപയോഗിക്കുക.",
            },
          ],
        },
        fadedCode: {
          title: "maxWindowSum (fixed window k) — വിട്ട ലൈൻ തിരഞ്ഞെടുക്കുക",
          prompt: "വലത്തുനിന്ന് nums[R] കൂട്ടിയ ശേഷം window വലിപ്പം k ആയി നിർത്താൻ ഏത് ലൈൻ വേണം?",
          codeBefore: `for (let R = k; R < nums.length; R++) {
  sum += nums[R];
  `,
          codeAfter: `
  if (sum > best) best = sum;
}`,
          options: [
            {
              label: "sum -= nums[R - k];",
              isCorrect: true,
              feedback:
                "അതെ! ഇടതുവശത്ത് പുറത്തുപോയ item കുറയ്ക്കുന്നത് window വലിപ്പം കൃത്യം k ആയി O(1)-ൽ നിർത്തുന്നു.",
            },
            {
              label: "sum -= nums[0];",
              isCorrect: false,
              feedback: "അത് എപ്പോഴും 0-ാം സ്ഥാനം മാത്രമേ കുറയ്ക്കൂ — അടുത്ത slide മുതൽ ഉത്തരം തെറ്റും!",
            },
            {
              label: "sum = 0;",
              isCorrect: false,
              feedback: "sum പൂജ്യമാക്കിയാൽ ഇപ്പോഴും ഫ്രെയിമിലുള്ള items-ന്റെ തുക കൂടി നഷ്ടപ്പെടും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "അടുത്തടുത്ത് കിടക്കുന്ന (contiguous) ഏത് 5 നമ്പറുകളുടെയും പരമാവധി തുക കണ്ടെത്തുക.",
            choices: ["Fixed Sliding Window", "Two Pointers", "Hash Map"],
            answer: "Fixed Sliding Window",
            why: "സ്ഥിരമായ വലിപ്പം k ഉള്ള അടുത്തടുത്ത slice — ഇതാണ് fixed sliding window.",
          },
          {
            scenario: "ആവർത്തിക്കാത്ത അക്ഷരങ്ങളുള്ള ഏറ്റവും നീളമുള്ള substring കണ്ടെത്തുക.",
            choices: ["Fixed Sliding Window", "Variable Sliding Window", "Binary Search"],
            answer: "Variable Sliding Window",
            why: "പുതിയ അക്ഷരം ചേർക്കാൻ R നീക്കി, duplicate വരുമ്പോൾ L ചുരുക്കുക.",
          },
          {
            scenario: "UNSORTED array-ൽ തുക target ആകുന്ന രണ്ട് നമ്പറുകളുടെ index കണ്ടെത്തുക.",
            choices: ["Fixed Sliding Window", "Variable Sliding Window", "Hash Map"],
            answer: "Hash Map",
            why: "അടുത്തടുത്ത നമ്പറുകളല്ല ചോദിക്കുന്നത്, അതിനാൽ Hash Map O(n)-ൽ പരിഹരിക്കും.",
          },
          {
            scenario: "SORTED array-ൽ O(1) അധിക മെമ്മറി വെച്ച് target ജോഡി കണ്ടെത്തുക.",
            choices: ["Variable Sliding Window", "Opposite-ends Two Pointers", "Hash Map"],
            answer: "Opposite-ends Two Pointers",
            why: "Sorted order + ജോഡി കണ്ടെത്തൽ — ഇത് opposite-ends L/R two pointers ആണ്.",
          },
        ],
        quiz: {
          question:
            "Size 3 ഉള്ള window [2, 1, 5] (sum = 8). അടുത്ത വലത് നമ്പർ 1 ആണ്. പുതിയ sum എങ്ങനെ കിട്ടും?",
          options: [
            {
              label: "8 - 2 + 1 = 7",
              isCorrect: true,
              feedback: "ഇടതുവശത്ത് പുറത്തുപോയ 2 കുറച്ച് വലതുവശത്ത് വന്ന 1 കൂട്ടുക. 1 + 5 വീണ്ടും കൂട്ടേണ്ടതില്ല!",
            },
            {
              label: "8 + 1 = 9",
              isCorrect: false,
              feedback: "ഇവിടെ ഇടതുവശത്തെ 2 കുറയ്ക്കാൻ മറന്നു, അപ്പോൾ window-ൽ 4 items ആകും.",
            },
            {
              label: "മൂന്നും വീണ്ടും കൂട്ടുക: 1 + 5 + 1",
              isCorrect: false,
              feedback: "ഉത്തരം ശരിയാകുമെങ്കിലും നടുവിലുള്ള items വീണ്ടും കൂട്ടി സമയം പാഴാക്കുന്നു.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "array",
    title: "Fixed window of size 3 (max sum)",
    goal: "Slide right by 1 each step: add the incoming value, subtract the outgoing value.",
    values: [2, 1, 5, 1, 3, 2],
    steps: [
      {
        badge: "1 · Initial",
        caption:
          "Build the first window from slot [0] to [2]: 2 + 1 + 5 = 8. Save this as our starting best = 8.",
        mlCaption: "ആദ്യ window [0] മുതൽ [2] വരെ: 2 + 1 + 5 = 8. ഇത് തുടക്കത്തിലെ best = 8 ആയി സൂക്ഷിക്കാം.",
        window: { start: 0, end: 2, label: "Window k=3", tone: "primary" },
        highlights: [
          { index: 0, tone: "primary" },
          { index: 1, tone: "primary" },
          { index: 2, tone: "primary" },
        ],
        pointers: [
          { index: 0, label: "L", tone: "primary" },
          { index: 2, label: "R", tone: "primary" },
        ],
        metrics: [
          { label: "Sum", value: "8", tone: "primary" },
          { label: "Best", value: "8", tone: "ok" },
        ],
        predict: {
          prompt:
            "Next we slide 1 slot right so 2 leaves and 1 enters. What is the new sum without re-adding everything?",
          options: [
            {
              label: "8 - 2 + 1 = 7",
              isCorrect: true,
              feedback: "Subtract the outgoing 2 on the left and add the incoming 1 on the right!",
            },
            {
              label: "8 + 1 = 9",
              isCorrect: false,
              feedback:
                "That forgets to drop the 2 leaving on the left — window would hold 4 items.",
            },
          ],
        },
      },
      {
        badge: "2 · Slide",
        caption:
          "Slide right by 1: 2 leaves on the left (-2) and 1 enters on the right (+1). 8 - 2 + 1 = 7. Best stays 8.",
        mlCaption:
          "1 സ്ഥാനം വലത്തോട്ട് നീക്കാം: ഇടത് 2 പോകും (-2), വലത് 1 കയറും (+1). 8 - 2 + 1 = 7. Best ഇപ്പോഴും 8.",
        window: { start: 1, end: 3, label: "Window k=3", tone: "primary" },
        highlights: [
          { index: 0, tone: "bad", tag: "-2" },
          { index: 3, tone: "ok", tag: "+1" },
        ],
        pointers: [
          { index: 1, label: "L", tone: "primary" },
          { index: 3, label: "R", tone: "primary" },
        ],
        metrics: [
          { label: "Sum", value: "7", tone: "neutral" },
          { label: "Best", value: "8", tone: "ok" },
        ],
        predict: {
          prompt:
            "Now sum is 7 and best is 8. Next slide drops 1 and adds 3 (new sum = 9). Should best change?",
          options: [
            {
              label: "Yes — update best = 9",
              isCorrect: true,
              feedback: "9 beats 8, so best updates to 9!",
            },
            {
              label: "No — keep best = 8",
              isCorrect: false,
              feedback: "We want the MAXIMUM sum, and 9 is bigger than 8.",
            },
          ],
        },
      },
      {
        badge: "3 · New best",
        caption:
          "Slide right again: drop 1 (-1) and add 3 (+3). 7 - 1 + 3 = 9. That beats 8, so update best = 9!",
        mlCaption:
          "വീണ്ടും വലത്തോട്ട് നീക്കാം: 1 കുറയ്ക്കും (-1), 3 കൂട്ടും (+3). 7 - 1 + 3 = 9. 8-നേക്കാൾ വലുത് — best = 9!",
        window: { start: 2, end: 4, label: "Best window", tone: "ok" },
        highlights: [
          { index: 1, tone: "bad", tag: "-1" },
          { index: 2, tone: "ok" },
          { index: 3, tone: "ok" },
          { index: 4, tone: "ok", tag: "+3" },
        ],
        pointers: [
          { index: 2, label: "L", tone: "ok" },
          { index: 4, label: "R", tone: "ok" },
        ],
        metrics: [
          { label: "Sum", value: "9", tone: "ok" },
          { label: "Best", value: "9", tone: "ok" },
        ],
      },
      {
        badge: "4 · Done",
        caption:
          "Final slide drops 5 (-5) and adds 2 (+2): 9 - 5 + 2 = 6. Return best = 9 in one single pass.",
        mlCaption:
          "അവസാന slide: 5 പോകും (-5), 2 കയറും (+2): 9 - 5 + 2 = 6. ഒരൊറ്റ നടത്തത്തിൽ best = 9 തിരികെ നൽകാം.",
        window: { start: 3, end: 5, label: "Final slice", tone: "neutral" },
        highlights: [
          { index: 2, tone: "bad", tag: "-5" },
          { index: 5, tone: "primary", tag: "+2" },
        ],
        pointers: [
          { index: 3, label: "L", tone: "neutral" },
          { index: 5, label: "R", tone: "neutral" },
        ],
        metrics: [
          { label: "Sum", value: "6", tone: "neutral" },
          { label: "Best", value: "9", tone: "ok" },
        ],
      },
    ],
  },
};

export const STUDY_CARDS: readonly StudyCard[] = [
  // Module 1: CS Fundamentals (all 27 topics)
  ...MODULE_1_CARDS,

  // Module 2.2 Core topics: Two pointers & Sliding window have full guides/SVGs/ML.
  // The remaining 15 of 17 M2 cards stay short study cards (no full guide/category/translations.ml) until the M2 Stage 2 build.
  {
    moduleNumber: 2,
    slug: "arrays-and-hashing",
    title: "Arrays and hashing",
    prerequisites: [
      {
        moduleNumber: 1,
        slug: "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
        label: "Memory: stack, heap & GC",
      },
    ],
    oneLiner:
      "Store data in a row of numbered RAM lockers (Array) or a labeled lookup table on the Heap (Hash Map: const seen = new Map(); seen.set(id, true)) so the CPU finds any value in 1 jump instead of scanning the whole list again.",
    analogy:
      "Picture a coat check inside a hall (your app's RAM — holds data, zero brain). An array is hangers 0, 1, 2… side-by-side: instant if you know the slot number, slow if you check every coat for a name. A hash map is a ticket desk that turns 'Asha' directly into her exact locker number in 1 step. It is NOT a database on SSD and does NOT keep items sorted — it trades a little extra Heap RAM for instant 1-step lookups so your loop finishes in O(n) instead of O(n²) (nested-loop checks).",
    whenToUse:
      "Duplicate checks, frequency counts, anagrams, grouping keys, or 'find complement' problems.",
    complexityOrCost: "Time O(n) · Space O(n)",
    commonTrap:
      "Mutating keys after inserting into a map, or forgetting duplicate indices (e.g. Two Sum using same cell twice).",
  },
  TWO_POINTERS_CARD,
  SLIDING_WINDOW_CARD,
  {
    moduleNumber: 2,
    slug: "prefix-sums",
    title: "Prefix sums",
    prerequisites: [
      {
        moduleNumber: 2,
        slug: "arrays-and-hashing",
        label: "Arrays and hashing",
      },
    ],
    oneLiner:
      "Walk the array once and save running totals in a small helper array in RAM (prefix[i + 1] = prefix[i] + nums[i]) so the CPU answers any slice sum with one subtraction instead of re-looping.",
    analogy:
      "Picture a car's odometer keeping a running mile count (stored in RAM as a small extra array, not altering the road itself). To find the miles between marker 2 and marker 5, you do NOT re-drive the stretch — you just subtract: odometer[5] - odometer[2]. It does NOT change the original array and cannot handle frequent edits cleanly without rebuilding; it exists so repeated sum queries stop forcing the CPU to re-add the same slots over and over.",
    whenToUse:
      "Repeated range sum queries, subarray sum equals K (with a hash map), or equilibrium index.",
    complexityOrCost: "Build O(n) · Query O(1)",
    commonTrap: "Off-by-one errors from skipping the leading 0 prefix (empty subarray).",
  },
  {
    moduleNumber: 2,
    slug: "stacks-and-monotonic-stacks",
    title: "Stacks and monotonic stacks",
    prerequisites: [
      {
        moduleNumber: 1,
        slug: "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
        label: "Memory: stack, heap & GC",
      },
    ],
    oneLiner:
      "Keep unresolved items in a simple JS array on the Heap using only push() and pop() (last-in, first-out) so the CPU closes matching brackets or spots the next bigger number in one single pass.",
    analogy:
      "Picture a cafeteria plate pile on the counter: you only put a plate on top (stack.push(i)) and take the top plate off (stack.pop()). Clear up the mix-up: this is your OWN array sitting in Heap RAM — NOT the OS/thread's tiny Call Stack that runs your functions! It does NOT let you peek at the bottom directly, and exists so open questions stay neatly lined up until the next matching item knocks them off — avoiding slow nested loops.",
    whenToUse:
      "Parentheses, undo history, next greater/smaller element, daily temperatures, histogram area.",
    complexityOrCost: "Time O(n) amortized · Space O(n)",
    commonTrap: "Storing values instead of indices when you also need distances or widths.",
  },
  {
    moduleNumber: 2,
    slug: "binary-search-including-rotated-arrays-and-binary-search-on-the-answer",
    title: "Binary search",
    prerequisites: [
      {
        moduleNumber: 2,
        slug: "arrays-and-hashing",
        label: "Arrays and hashing",
      },
    ],
    oneLiner:
      "When a sorted array sits side-by-side in RAM, jump straight to the middle slot (mid = Math.floor((L + R) / 2)) and throw away half the remaining range every loop step — finding 1 item in 1,000,000 in just 20 checks.",
    analogy:
      "Picture flipping open a numbered paper dictionary sitting flat on your desk (sorted array in RAM where the CPU can jump straight to any page in 1 step). Check the middle page: if your word comes earlier, throw away the entire right half! It does NOT sort unsorted data, does NOT work on linked lists (no instant middle jump), and exists so a search over millions of items finishes in ~20 CPU steps instead of 1,000,000.",
    whenToUse:
      "Sorted arrays, rotated sorted arrays, or finding the minimum feasible speed/capacity ('search on answer').",
    complexityOrCost: "Time O(log n) · Space O(1)",
    commonTrap: "Infinite loops from wrong mid rounding or mixing < with <= loop bounds.",
  },
  {
    moduleNumber: 2,
    slug: "linked-lists-reversal-fast-slow-pointers-merging",
    title: "Linked lists",
    prerequisites: [
      {
        moduleNumber: 1,
        slug: "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
        label: "Memory: stack, heap & GC",
      },
    ],
    oneLiner:
      "Chain separate objects scattered across Heap RAM where each object holds a value and a next bookmark (node.next = otherNode) — letting your loop insert, delete, or rewire links without shifting every item over.",
    analogy:
      "Picture a treasure hunt of separate envelopes scattered around a warehouse (Heap RAM), where each envelope only holds a clue pointing to the next envelope — unlike an array's tight side-by-side lockers. Linked lists do NOT let the CPU jump straight to item #50 (you must follow 50 clues one by one!), and they use extra RAM per clue. They exist so splicing or unlinking train cars updates just one reference without sliding millions of neighbors.",
    whenToUse: "In-place reversal, cycle detection, finding the middle, or merging sorted lists.",
    complexityOrCost: "Time O(n) · Space O(1)",
    commonTrap:
      "Overwriting next before saving it, or forgetting null checks on head and head.next.",
  },
  {
    moduleNumber: 2,
    slug: "recursion-and-backtracking-subsets-permutations-combinations-n-queens",
    title: "Recursion and backtracking",
    prerequisites: [
      {
        moduleNumber: 1,
        slug: "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
        label: "Memory: stack, heap & GC",
      },
    ],
    oneLiner:
      "Have a function call itself to try one choice at a time (path.push(x); dfs(); path.pop()) — leaning on the thread's Call Stack in RAM to remember where to step back when a branch hits a dead end.",
    analogy:
      "Picture exploring a maze with a stack of sticky notes in your pocket (your thread's Call Stack in RAM — real memory that holds one note per active call, zero magic!). At each fork, write down your turn, step forward, and when you hit a wall, peel off the note, erase your chalk mark (path.pop()), and try the next doorway. It does NOT run branches in parallel and crashes with StackOverflow if you forget a stop rule (base case).",
    whenToUse:
      "Subsets, permutations, combinations, word search, Sudoku, or constraint satisfaction.",
    complexityOrCost: "Typically exponential (O(2^n) or O(n!))",
    commonTrap:
      "Forgetting to copy the current path array when saving a valid answer (saving a mutated reference).",
  },
  {
    moduleNumber: 2,
    slug: "trees-dfs-bfs-traversals-bst-operations-lowest-common-ancestor-diameter-serialization",
    title: "Trees (DFS & BFS)",
    prerequisites: [
      {
        moduleNumber: 2,
        slug: "linked-lists-reversal-fast-slow-pointers-merging",
        label: "Linked lists",
      },
      {
        moduleNumber: 2,
        slug: "recursion-and-backtracking-subsets-permutations-combinations-n-queens",
        label: "Recursion and backtracking",
      },
    ],
    oneLiner:
      "Connect Heap objects in a top-down family chart (node.left and node.right, with zero loops) so your code either dives deep down one branch (DFS using the Call Stack) or scans row by row (BFS using a Queue array in RAM).",
    analogy:
      "Picture a company org chart pinned on the wall (nodes live as scattered objects on Heap RAM connected by left/right references — NOT a flat sorted array and NOT a database on disk!). DFS acts like a manager asking each team lead for a bottom-up summary; BFS visits everyone floor by floor using a waiting line (queue). Trees exist because branching lookups skip huge subtrees instead of scanning every single record.",
    whenToUse: "Depth/height, diameter, LCA, BST validation, level-order views, and serialization.",
    complexityOrCost: "Time O(n) · Space O(h) DFS / O(w) BFS",
    commonTrap:
      "Forgetting the null base case or passing global bounds wrong when validating a BST.",
  },
  {
    moduleNumber: 2,
    slug: "heaps-and-priority-queues-top-k-merge-k-sorted-lists-two-heap-median",
    title: "Heaps and priority queues",
    prerequisites: [
      {
        moduleNumber: 2,
        slug: "trees-dfs-bfs-traversals-bst-operations-lowest-common-ancestor-diameter-serialization",
        label: "Trees (DFS & BFS)",
      },
    ],
    oneLiner:
      "Store items in a compact tree packed inside a plain RAM array so the smallest (or biggest) item always floats to slot [0] in O(1) — updating in O(log k) without re-sorting the entire list.",
    analogy:
      "Picture an ER triage desk that always hands the doctor the most urgent patient first instead of re-sorting the whole waiting room every time someone walks in. Clear up the #1 mix-up: a Binary Heap (priority queue) is a sorted-top data structure inside an array — completely DIFFERENT from the 'Heap memory' area in RAM where JS stores objects! It does NOT keep the entire list sorted, only the #1 front item, saving massive CPU work on Top-K streams.",
    whenToUse:
      "Top-K frequent/largest, merging K sorted streams, running median (two heaps), or Dijkstra.",
    complexityOrCost: "Push/Pop O(log k) · Peek O(1)",
    commonTrap: "Using a max-heap when a size-K min-heap solves Top-K in O(n log k).",
  },
  {
    moduleNumber: 2,
    slug: "intervals-merge-insert-meeting-rooms",
    title: "Intervals",
    prerequisites: [
      {
        moduleNumber: 2,
        slug: "arrays-and-hashing",
        label: "Arrays and hashing",
      },
    ],
    oneLiner:
      "Sort [start, end] pairs in RAM by start time first (intervals.sort((a, b) => a[0] - b[0])) so any overlapping range is guaranteed to touch the very last merged block in your output array.",
    analogy:
      "Picture sliding paper meeting strips across a whiteboard timeline from left to right (RAM array sorted by start minute). Because strips arrive in order, you only ever check whether the new strip touches the single active strip at the right edge — never every earlier strip! Sorting does NOT merge anything by itself; you still loop once to fuse touching ends, turning messy O(n²) pairwise checks (nested-loop checks) into one clean pass.",
    whenToUse: "Merge/insert intervals, overlapping meetings, or minimum rooms/removals.",
    complexityOrCost: "Time O(n log n) sort · Space O(n)",
    commonTrap:
      "Checking only start times instead of comparing next.start against the running max end.",
  },
  {
    moduleNumber: 2,
    slug: "greedy-algorithms",
    title: "Greedy algorithms",
    prerequisites: [
      {
        moduleNumber: 2,
        slug: "intervals-merge-insert-meeting-rooms",
        label: "Intervals",
      },
    ],
    oneLiner:
      "Make the single best-looking step right now inside a loop (often after sorting in RAM) and never look back — working ONLY when you can prove a local shortcut never ruins the final answer.",
    analogy:
      "Picture filling a day's calendar by always booking the meeting that ends earliest — leaving the maximum free hours for whatever comes next. The CPU does NOT build a giant backup table in RAM or backtrack to test every combination; it commits on the spot. That makes greedy blazing fast (O(n) or O(n log n)), but dangerous if guessed blindly: one counterexample (like weird coin sizes [1, 3, 4] for target 6) breaks it silently.",
    whenToUse:
      "Jump game, gas station, interval scheduling, stock buy/sell II, or Huffman-like merges.",
    complexityOrCost: "Usually O(n) or O(n log n)",
    commonTrap:
      "Guessing greedy when a counterexample exists (classic trap: arbitrary coin denominations).",
  },
  {
    moduleNumber: 2,
    slug: "graphs-bfs-dfs-grid-problems-connected-components-cycle-detection-topological-sort-union-find-dijkstra",
    title: "Graphs (BFS, DFS, Topo, Dijkstra)",
    prerequisites: [
      {
        moduleNumber: 2,
        slug: "trees-dfs-bfs-traversals-bst-operations-lowest-common-ancestor-diameter-serialization",
        label: "Trees (DFS & BFS)",
      },
    ],
    oneLiner:
      "Represent connected things (roads, users, tasks) as an object/Map of neighbor lists in Heap RAM (adj.get(u)) and keep a visited Set in RAM so loops and cycles never trap the CPU forever.",
    analogy:
      "Picture a city subway map: stations are nodes, tracks are edges, and unlike a tree, tracks can loop back in circles! The map lives in Heap RAM as neighbor lists, while a checklist (visited Set) marks every station you already entered. Without that checklist, BFS/DFS walks in circles forever until RAM or the Call Stack crashes. BFS spreads ring-by-ring (shortest hops); DFS follows one street until it ends.",
    whenToUse:
      "Grids/islands, shortest path, prerequisites (topo sort), connectivity (Union-Find), cycle detection.",
    complexityOrCost: "Time O(V + E) unweighted · O(E log V) Dijkstra",
    commonTrap:
      "Marking visited on dequeue instead of enqueue in BFS (causing duplicate queue entries).",
  },
  {
    moduleNumber: 2,
    slug: "dynamic-programming-1d-2d-grid-0-1-and-unbounded-knapsack-lis-lcs-edit-distance-stock-problems-state-machine",
    title: "Dynamic programming",
    prerequisites: [
      {
        moduleNumber: 2,
        slug: "recursion-and-backtracking-subsets-permutations-combinations-n-queens",
        label: "Recursion and backtracking",
      },
      {
        moduleNumber: 2,
        slug: "arrays-and-hashing",
        label: "Arrays and hashing",
      },
    ],
    oneLiner:
      "Save the answer to each smaller subproblem inside a plain array or Map in RAM (if (memo.has(k)) return memo.get(k)) so the CPU computes each state once instead of repeating identical branches millions of times.",
    analogy:
      "Picture tallying a giant receipt by jotting each aisle's subtotal on a sticky note on the counter (your dp array or memo Map in RAM). When a later step asks for aisle 3 again, you read the note in 1 instant instead of re-counting every item! DP is NOT magic AI and NOT guessing — it simply trades a tiny bit of RAM (to store solved answers) to stop exponential CPU blowups.",
    whenToUse:
      "Overlapping subproblems + optimal substructure: count ways, min/max cost, knapsack, LCS, edit distance.",
    complexityOrCost: "Time O(states × transition)",
    commonTrap: "Picking an unclear state definition before writing the recurrence and base cases.",
  },
  {
    moduleNumber: 2,
    slug: "tries",
    title: "Tries (prefix trees)",
    prerequisites: [
      {
        moduleNumber: 2,
        slug: "trees-dfs-bfs-traversals-bst-operations-lowest-common-ancestor-diameter-serialization",
        label: "Trees (DFS & BFS)",
      },
    ],
    oneLiner:
      "Store words letter-by-letter as linked node objects in Heap RAM (node.children[ch]) so shared prefixes like ca- in cat and car are stored once — letting autocomplete check only the word's length, not the entire dictionary.",
    analogy:
      "Picture thumb tabs cut into a paper dictionary narrowing C → CA → CAT one letter at a time. A Trie lives inside Heap RAM (not a SQL table on disk), and unlike a Hash Map, it can list every word starting with 'ca' without scanning all 100,000 words! It trades extra RAM for child maps and needs an isEnd marker so typing 'ca' does not falsely look like a saved word.",
    whenToUse: "Autocomplete, spell-checking, prefix lookup, or word search on a board.",
    complexityOrCost: "Insert/Search O(L) where L = word length",
    commonTrap: "Forgetting the isEnd flag and mistakenly treating every prefix as a stored word.",
  },
  {
    moduleNumber: 2,
    slug: "bit-manipulation",
    title: "Bit manipulation",
    prerequisites: [
      {
        moduleNumber: 1,
        slug: "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
        label: "Memory: stack, heap & GC",
      },
    ],
    oneLiner:
      "Flip individual 0/1 switches inside a number directly in the CPU's built-in circuits (x ^ x === 0, n & (n - 1)) — packing flags or canceling duplicate numbers using zero extra RAM.",
    analogy:
      "Picture a tiny row of physical light switches right inside the CPU chip itself (no extra arrays, no Heap allocations, zero trips to SSD!). Flipping the same switch twice with XOR (a ^ a) always snaps it back to 0, leaving the lone unpaired number standing. In JavaScript, bitwise ops do NOT handle huge 64-bit numbers — they chop values to 32-bit signed integers, which surprises beginners.",
    whenToUse: "Single number (XOR), power of two, counting set bits, or compact bitmask subsets.",
    complexityOrCost: "Time O(1) or O(number of bits) · Space O(1)",
    commonTrap:
      "JavaScript bitwise ops truncate numbers to signed 32-bit integers, and operator precedence surprises.",
  },
  {
    moduleNumber: 2,
    slug: "design-problems-lru-cache-lfu-cache-min-stack-data-stream-problems",
    title: "Data structure design (LRU, LFU, Min Stack)",
    prerequisites: [
      {
        moduleNumber: 2,
        slug: "arrays-and-hashing",
        label: "Arrays and hashing",
      },
      {
        moduleNumber: 2,
        slug: "linked-lists-reversal-fast-slow-pointers-merging",
        label: "Linked lists",
      },
    ],
    oneLiner:
      "Snap two simple in-RAM structures together (for example, a Hash Map for instant key lookup + a Doubly Linked List for usage order) so every get, put, and eviction finishes in O(1) inside one process.",
    analogy:
      "Picture an office desk (your app's Heap RAM — NOT a separate Redis server over the network!) handling hot folders. A sticky-note index sheet (Hash Map) points straight to any folder in 1 jump, while a neat stack ordered by last use (Doubly Linked List) lets you toss the oldest folder off the back in 1 click. Neither structure can do both jobs alone — combining them keeps every operation instant, as long as both stay in sync.",
    whenToUse:
      "LRU/LFU cache, Min Stack, randomized set, or streaming median/rate limiter designs.",
    complexityOrCost: "Target O(1) per op for caches & stacks",
    commonTrap:
      "Stale pointers between the map and doubly linked list when evicting or updating an existing key.",
  },
];

const CARD_BY_KEY = new Map<string, StudyCard>(
  STUDY_CARDS.map((card) => [`${String(card.moduleNumber)}:${card.slug}`, card]),
);

export function getStudyCard(moduleNumber: number, slug: string): StudyCard | undefined {
  return CARD_BY_KEY.get(`${String(moduleNumber)}:${slug}`);
}
