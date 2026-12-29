// Pilot visual lessons (Issue #24) and concise Study Cards for Module 2.2 Core topics.
// Every entry is validated by StudyCardSchema from @skillforge/shared (see visual-lessons.test.ts).
import type { StudyCard } from "@skillforge/shared";
import { MODULE_1_CARDS } from "./modules/module-1.ts";

const TWO_POINTERS_CARD: StudyCard = {
  moduleNumber: 2,
  slug: "two-pointers",
  title: "Two pointers",
  category: "Type: Searching & comparing pattern (not a sorting algorithm)",
  oneLiner:
    "Two pointers is a smart searching and comparing technique — not sorting. You use two position markers (L and R) on a list to find a matching pair, check both ends, or clean duplicates in one pass.",
  analogy:
    "You have a sorted list of item prices. Put one finger on the cheapest price (left) and one finger on the most expensive price (right). If the total is too high, move the right finger to a cheaper item. If it is too low, move the left finger to a pricier item.",
  whenToUse:
    "USE when the list is sorted (pair/triplet sums, merging two sorted lists), checking palindromes from both ends, or cleaning/filtering duplicates in-place (slow/fast pointers). DO NOT use inward L/R pointers on an unsorted list when you need original indices — use a hash map instead.",
  complexityOrCost: "Time O(n) · Space O(1)",
  commonTrap:
    "Using inward L/R pointers on an unsorted array (the skipping rule only works when numbers grow left to right), or moving both pointers when the sum does not match.",
  guide: {
    whatIsIt:
      "A 'pointer' here is NOT anything scary or low-level. It is just a normal number variable that remembers a slot index in an array — for example, L = 0 (first slot) and R = 5 (last slot). You move L and R toward each other while checking the values inside those two slots.",
    whyItMatters:
      "The slow beginner way uses two nested loops: pick item 0 and test it against 1, 2, 3, 4, 5… then pick item 1 and test it again. On 10,000 items that is ~50 million checks. Two pointers finishes in at most 10,000 checks (one single walk across the list) with zero extra memory.",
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
          "Two pointers എന്നത് smart searching/comparing രീതിയാണ് — sorting അല്ല. ക്രമീകരിച്ച (sorted) ലിസ്റ്റിൽ L, R എന്ന രണ്ട് സ്ഥാന നമ്പറുകൾ വെച്ച് ഒരൊറ്റ തവണ നടന്നാൽ തന്നെ ശരിയായ ജോഡി കണ്ടെത്താം, അല്ലെങ്കിൽ duplicates ഒഴിവാക്കാം.",
        whatIsIt:
          "ഇവിടെ 'pointer' എന്നത് പേടിക്കേണ്ട ഒന്നുമല്ല. ലിസ്റ്റിലെ ഒരു സ്ഥാനം (index) ഓർത്തു വെക്കുന്ന വെറുമൊരു നമ്പർ വേരിയബിൾ മാത്രമാണ് — ഉദാഹരണത്തിന് L = 0 (ആദ്യത്തേത്), R = 5 (അവസാനത്തേത്).",
        whyItMatters:
          "സാധാരണ രീതിയിൽ രണ്ട് loop ഉപയോഗിച്ച് എല്ലാ ജോഡികളും ഒന്നൊന്നായി നോക്കണം. 10,000 നമ്പറുകൾ ഉണ്ടെങ്കിൽ ഏകദേശം 5 കോടി ചെക്കിംഗാകും. Two pointers ഒറ്റ നടത്തത്തിൽ, അധിക മെമ്മറി ഇല്ലാതെ ഇത് തീർക്കുന്നു.",
        analogy:
          "വില അനുസരിച്ച് ക്രമീകരിച്ച ഒരു ലിസ്റ്റിൽ ഇടത് വിരൽ ഏറ്റവും വില കുറഞ്ഞതിലും വലത് വിരൽ ഏറ്റവും വില കൂടിയതിലും വെക്കുന്നത് പോലെയാണ്. ആകെത്തുക കൂടുതലാണെങ്കിൽ വലത് വിരൽ ഇടത്തോട്ട് നീക്കുക; കുറവാണെങ്കിൽ ഇടത് വിരൽ വലത്തോട്ട് നീക്കുക.",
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
  oneLiner:
    "Sliding window is a counting/tracking technique for side-by-side items (not sorting). Keep a moving frame over the list and update your answer by adding the new item and dropping the old one.",
  analogy:
    "Imagine looking through a cardboard cutout showing 3 fence posts at a time. When you walk 1 step right, you do not re-count the 2 posts that are still inside — you only subtract the post that left on the left and add the new post that entered on the right.",
  whenToUse:
    "Questions asking for the max sum, average, longest, or shortest CONTIGUOUS (side-by-side) subarray or substring.",
  complexityOrCost: "Time O(n) · Space O(1) or O(k)",
  commonTrap:
    "Forgetting to subtract the item leaving the left side, or using sliding window when the problem asks for non-contiguous items.",
  guide: {
    whatIsIt:
      "A 'window' is just a slice of neighbors inside an array between index L (left edge) and index R (right edge). Fixed window means the slice always has the same size k (like 3 items). Variable window grows and shrinks as needed.",
    whyItMatters:
      "Without a sliding window, you re-add the same overlapping numbers over and over for every starting spot. Reusing the previous sum cuts the work from O(n × k) down to a single O(n) walk.",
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
      },
      {
        badge: "2 · Slide",
        caption:
          "Slide right by 1: 2 leaves on the left (-2) and 1 enters on the right (+1). 8 - 2 + 1 = 7. Best stays 8.",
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
      },
      {
        badge: "3 · New best",
        caption:
          "Slide right again: drop 1 (-1) and add 3 (+3). 7 - 1 + 3 = 9. That beats 8, so update best = 9!",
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

  // Module 2.2 Core topics (Two pointers & Sliding window include full SVG lessons)
  {
    moduleNumber: 2,
    slug: "arrays-and-hashing",
    title: "Arrays and hashing",
    oneLiner: "Trade O(n) hash map memory for O(1) lookups instead of nested O(n²) loops.",
    analogy:
      "A labeled coat check where a ticket finds your jacket immediately instead of checking every hanger.",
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
    oneLiner: "Precompute running totals once so any subarray sum is a single subtraction.",
    analogy: "Odometer readings: distance between mile markers B and A is reading(B) − reading(A).",
    whenToUse:
      "Repeated range sum queries, subarray sum equals K (with a hash map), or equilibrium index.",
    complexityOrCost: "Build O(n) · Query O(1)",
    commonTrap: "Off-by-one errors from skipping the leading 0 prefix (empty subarray).",
  },
  {
    moduleNumber: 2,
    slug: "stacks-and-monotonic-stacks",
    title: "Stacks and monotonic stacks",
    oneLiner:
      "Keep only unresolved items in last-in, first-out order to match pairs or find the next greater value.",
    analogy: "A stack of plates where the newest open question is always the first one you close.",
    whenToUse:
      "Parentheses, undo history, next greater/smaller element, daily temperatures, histogram area.",
    complexityOrCost: "Time O(n) amortized · Space O(n)",
    commonTrap: "Storing values instead of indices when you also need distances or widths.",
  },
  {
    moduleNumber: 2,
    slug: "binary-search-including-rotated-arrays-and-binary-search-on-the-answer",
    title: "Binary search",
    oneLiner:
      "Cut the search space in half every step whenever a check flips cleanly from false to true.",
    analogy:
      "Guessing a number by always checking the middle and throwing away the impossible half.",
    whenToUse:
      "Sorted arrays, rotated sorted arrays, or finding the minimum feasible speed/capacity ('search on answer').",
    complexityOrCost: "Time O(log n) · Space O(1)",
    commonTrap: "Infinite loops from wrong mid rounding or mixing < with <= loop bounds.",
  },
  {
    moduleNumber: 2,
    slug: "linked-lists-reversal-fast-slow-pointers-merging",
    title: "Linked lists",
    oneLiner:
      "Rewire node pointers carefully, using a dummy head and fast/slow runners to avoid edge-case bugs.",
    analogy:
      "Uncoupling and re-coupling train cars one link at a time without losing the rest of the train.",
    whenToUse: "In-place reversal, cycle detection, finding the middle, or merging sorted lists.",
    complexityOrCost: "Time O(n) · Space O(1)",
    commonTrap:
      "Overwriting next before saving it, or forgetting null checks on head and head.next.",
  },
  {
    moduleNumber: 2,
    slug: "recursion-and-backtracking-subsets-permutations-combinations-n-queens",
    title: "Recursion and backtracking",
    oneLiner:
      "Explore one choice at a time: choose, recurse, then undo the choice so siblings stay clean.",
    analogy:
      "Walking a maze with chalk marks: erase the mark when a dead end forces you to step back.",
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
    oneLiner:
      "Break tree problems into what a node gets from its left and right subtrees (or visit level by level).",
    analogy: "A manager asking each team lead for a summary before combining them into one report.",
    whenToUse: "Depth/height, diameter, LCA, BST validation, level-order views, and serialization.",
    complexityOrCost: "Time O(n) · Space O(h) DFS / O(w) BFS",
    commonTrap:
      "Forgetting the null base case or passing global bounds wrong when validating a BST.",
  },
  {
    moduleNumber: 2,
    slug: "heaps-and-priority-queues-top-k-merge-k-sorted-lists-two-heap-median",
    title: "Heaps and priority queues",
    oneLiner:
      "Keep the smallest or largest item at the front while items arrive and leave continuously.",
    analogy:
      "An ER triage desk that always sees the most urgent patient first instead of re-sorting the lobby.",
    whenToUse:
      "Top-K frequent/largest, merging K sorted streams, running median (two heaps), or Dijkstra.",
    complexityOrCost: "Push/Pop O(log k) · Peek O(1)",
    commonTrap: "Using a max-heap when a size-K min-heap solves Top-K in O(n log k).",
  },
  {
    moduleNumber: 2,
    slug: "intervals-merge-insert-meeting-rooms",
    title: "Intervals",
    oneLiner:
      "Sort ranges by start time (or end time for scheduling) so overlaps only happen with the active range.",
    analogy:
      "Laying calendar blocks on a whiteboard from left to right and fusing touching blocks.",
    whenToUse: "Merge/insert intervals, overlapping meetings, or minimum rooms/removals.",
    complexityOrCost: "Time O(n log n) sort · Space O(n)",
    commonTrap:
      "Checking only start times instead of comparing next.start against the running max end.",
  },
  {
    moduleNumber: 2,
    slug: "greedy-algorithms",
    title: "Greedy algorithms",
    oneLiner:
      "Take the best local step right now when you can prove it never blocks the best global answer.",
    analogy:
      "Always booking the meeting that ends earliest to leave the most room for the rest of the day.",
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
    oneLiner:
      "Model relationships as nodes and edges, and always track visited nodes so cycles never trap you.",
    analogy:
      "Exploring a city map: BFS expands ring by ring (shortest hops); DFS follows one street until it ends.",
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
    oneLiner:
      "Cache answers to repeated subproblems so you compute each state once instead of exponentially often.",
    analogy:
      "Writing subtotal costs on sticky notes instead of recounting the same aisle every time.",
    whenToUse:
      "Overlapping subproblems + optimal substructure: count ways, min/max cost, knapsack, LCS, edit distance.",
    complexityOrCost: "Time O(states × transition)",
    commonTrap: "Picking an unclear state definition before writing the recurrence and base cases.",
  },
  {
    moduleNumber: 2,
    slug: "tries",
    title: "Tries (prefix trees)",
    oneLiner:
      "Share common word prefixes in a tree so autocomplete and prefix checks depend only on word length.",
    analogy: "Thumb tabs in a dictionary narrowing C → CA → CAT one letter at a time.",
    whenToUse: "Autocomplete, spell-checking, prefix lookup, or word search on a board.",
    complexityOrCost: "Insert/Search O(L) where L = word length",
    commonTrap: "Forgetting the isEnd flag and mistakenly treating every prefix as a stored word.",
  },
  {
    moduleNumber: 2,
    slug: "bit-manipulation",
    title: "Bit manipulation",
    oneLiner:
      "Use XOR, shifts, and masks to pack boolean flags or cancel duplicate numbers in O(1) space.",
    analogy: "A row of light switches where flipping the same switch twice returns it to off.",
    whenToUse: "Single number (XOR), power of two, counting set bits, or compact bitmask subsets.",
    complexityOrCost: "Time O(1) or O(number of bits) · Space O(1)",
    commonTrap:
      "JavaScript bitwise ops truncate numbers to signed 32-bit integers, and operator precedence surprises.",
  },
  {
    moduleNumber: 2,
    slug: "design-problems-lru-cache-lfu-cache-min-stack-data-stream-problems",
    title: "Data structure design (LRU, LFU, Min Stack)",
    oneLiner:
      "Combine two simple structures (often hash map + list/heap) so every operation hits O(1) or O(log n).",
    analogy:
      "An LRU desk keeps a lookup sheet for every folder plus a neat stack ordered by last use.",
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
