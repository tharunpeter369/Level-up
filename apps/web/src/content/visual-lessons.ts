// Pilot visual lessons (Issue #24) and concise Study Cards for Module 2.2 Core topics.
// Every entry is validated by StudyCardSchema from @skillforge/shared (see visual-lessons.test.ts).
import type { StudyCard } from "@skillforge/shared";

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

const POSTGRES_INDEX_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "indexes-b-trees-composite-and-covering-indexes-when-an-index-doesn-t-help",
  title: "Postgres index vs full scan",
  category: "Type: Database speed-up tool (fast lookup)",
  oneLiner:
    "A B-tree index is a lookup shortcut inside Postgres (like a book's index) so searching a table jumps straight to the right rows instead of reading every single page.",
  analogy:
    "To find the word 'Transaction' in a 600-page textbook, you flip to the alphabetical index at the back (2 seconds) instead of reading every chapter from page 1 (2 hours).",
  whenToUse:
    "Columns you frequently search in WHERE, match in JOIN, or sort in ORDER BY — especially when a query returns a small slice of rows.",
  complexityOrCost: "B-tree O(log n) vs Seq Scan O(n)",
  commonTrap:
    "Wrapping an indexed column in a function like LOWER(email) hides it from a normal index, and indexing every column slows down writes.",
  guide: {
    whatIsIt:
      "Postgres stores table rows in 8 KB disk blocks called 'pages'. A B-tree index is a small, sorted lookup tree that stores each column value alongside the exact page pointer (called ctid) where that full row lives.",
    whyItMatters:
      "Without an index, Postgres has no choice except a Sequential Scan (Seq Scan): read every page from start to finish just in case the row is at the bottom. An index cuts 2,000 disk page reads down to 4.",
    thinkFirst: [
      {
        question: "Does your WHERE filter return a small slice of rows (high selectivity)?",
        ifYes: "Add a B-tree index on the filter column — expect an Index Scan (fast!).",
        ifNo: "If 80–95% of rows match (like status = 'active'), Postgres may skip the index and run a Seq Scan.",
      },
      {
        question: "Is the query slow because of a function on the column (like LOWER(email))?",
        ifYes:
          "A plain index on email will be skipped — add an expression index on LOWER(email) or store normalized lowercase.",
        ifNo: "A regular index matches the column directly.",
      },
      {
        question: "Is this table mostly reads or heavy writes?",
        ifYes: "Keep targeted indexes for your top queries (avoid indexing every column).",
        ifNo: "Be extra selective — every index slows down INSERT, UPDATE, and DELETE.",
      },
    ],
    howItWorks: [
      "Start at the top (root) page of the sorted B-tree.",
      "Compare your search value ('ada@example.com') to decide which branch to follow.",
      "Follow 1–2 branch pages until you land on the exact leaf page.",
      "Read the row pointer (ctid) stored on that leaf and jump straight to the matching table page.",
    ],
    wordsToKnow: [
      {
        term: "Page (8 KB)",
        plain: "A small chunk of disk where Postgres packs table rows together.",
      },
      {
        term: "B-tree index",
        plain: "A sorted lookup tree (like a book's A–Z index) that jumps straight to a row.",
      },
      {
        term: "Seq Scan",
        plain: "Reading every single page in the table from start to finish.",
      },
      {
        term: "ctid",
        plain: "Postgres's exact room-and-seat address for one row inside a page.",
      },
      {
        term: "O(log n)",
        plain:
          "Doubling the table only adds 1 extra jump — stays super fast even at millions of rows.",
      },
      {
        term: "Leftmost prefix",
        plain: "In an index on (a, b), Postgres can use it for a alone or a + b, not b alone.",
      },
    ],
    realWorldUse:
      "Fast login lookups by email, loading a user's newest orders sorted by created_at, and powering search filters inside apps like SkillForge.",
    edgeCases: [
      "Small tables (a few hundred rows): Postgres often picks Seq Scan on purpose because reading 1–2 pages beats loading an index.",
      "Low selectivity (example: boolean column or 95% status = 'active'): index hops cost more than scanning straight through.",
      "Function wrapping (example: WHERE LOWER(email) = ...): normal index on email is skipped unless you create an expression index on LOWER(email).",
      "Composite index order matters: index on (user_id, created_at) speeds up queries on user_id or both, NOT created_at alone.",
      "Write overhead: every INSERT, UPDATE, and DELETE must also update every index on that table.",
    ],
    codeExample: {
      language: "sql",
      title: "Add an index and check the real query plan",
      code: `CREATE INDEX idx_users_email ON users (email);

-- Ask Postgres to show how it executed the query:
EXPLAIN ANALYZE
SELECT id, name FROM users WHERE email = 'ada@example.com';
-- Look for "Index Scan" instead of "Seq Scan"!`,
    },
    interview: {
      howItIsAsked: [
        "Why is my SQL query still doing a Seq Scan even with an index?",
        "How should I order columns in a composite index?",
        "What is a covering index (Index-Only Scan)?",
        "Why not just put an index on every column?",
      ],
      qa: [
        {
          question: "How do you order columns in a composite index (a, b)?",
          sampleAnswer:
            "Put equality filters (WHERE user_id = ...) first, and range/sort filters (WHERE created_at > ... ORDER BY created_at) after. That matches the leftmost prefix rule so Postgres narrows directly to the user's rows in sorted order.",
        },
        {
          question: "What is the trade-off of adding lots of indexes?",
          sampleAnswer:
            "Reads get much faster, but writes (INSERT/UPDATE/DELETE) get slower and disk usage grows because Postgres must keep every index in sync on every write.",
        },
      ],
    },
    quiz: {
      question:
        "95% of your users have status = 'active'. Why might Postgres skip your index on status?",
      options: [
        {
          label: "The index is broken",
          isCorrect: false,
          feedback:
            "The index still works — Postgres simply chooses the faster plan automatically.",
        },
        {
          label: "Scanning the table once is faster than jumping around for almost every row",
          isCorrect: true,
          feedback:
            "When nearly all rows match, bouncing between the index and table reads more pages than one straight scan.",
        },
        {
          label: "Postgres never indexes text columns",
          isCorrect: false,
          feedback: "Postgres indexes text columns all the time (like email or username).",
        },
      ],
    },
  },
  visual: {
    kind: "compare",
    title: "Find user by email in 100,000 rows",
    goal: "Compare pages touched when querying without vs with a B-tree index.",
    leftLabel: "Sequential scan",
    rightLabel: "B-tree index",
    steps: [
      {
        badge: "Start",
        caption: "Query runs: SELECT * FROM users WHERE email = 'ada@example.com'.",
        left: {
          title: "Open heap page 0",
          detail: "Must inspect rows one by one",
          metric: "1 / 2,000 pages",
          progress: 6,
          tone: "warn",
        },
        right: {
          title: "Read root page",
          detail: "Follow branch matching 'a..m'",
          metric: "1 / 4 pages",
          progress: 25,
          tone: "primary",
        },
      },
      {
        badge: "Midway",
        caption:
          "The index narrows 100,000 rows down to one leaf page in 2 hops. The scan is still reading.",
        left: {
          title: "Reading middle pages",
          detail: "No ordering shortcut available",
          metric: "1,100 / 2,000 pages",
          progress: 55,
          tone: "warn",
        },
        right: {
          title: "Read leaf page",
          detail: "Locate exact row pointer (ctid)",
          metric: "3 / 4 pages",
          progress: 75,
          tone: "primary",
        },
      },
      {
        badge: "Result",
        caption:
          "Index finishes after 4 page reads (~0.1 ms). Seq scan read the entire table (~25 ms).",
        left: {
          title: "Finished full scan",
          detail: "Read every page to be sure",
          metric: "2,000 pages · ~25 ms",
          progress: 100,
          tone: "bad",
        },
        right: {
          title: "Fetched matching row",
          detail: "Jumped directly to heap page",
          metric: "4 pages · ~0.1 ms",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

const ROW_LOCKING_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "row-locking-deadlocks-and-concurrency-control-select-for-update-optimistic-vs-pessimistic-locking",
  title: "Row locking (SELECT ... FOR UPDATE)",
  category: "Type: Database safety tool (prevents double writes)",
  oneLiner:
    "Row locking is a safety lock inside Postgres that makes two simultaneous requests take turns on the same row so they never overwrite or oversell data.",
  analogy:
    "Two cashiers updating the last item on a paper sheet: handing over one pen means the first cashier finishes crossing out '1 → 0' before the second cashier even reads it.",
  whenToUse:
    "Money balances, last-item inventory checkouts, coupon limits, or rules like 'only one active study timer per user'.",
  complexityOrCost: "Brief wait on hot rows · guarantees accurate data",
  commonTrap:
    "Transaction A locks row 1 then row 2 while Transaction B locks row 2 then row 1 — they wait on each other forever (a deadlock). Always lock rows in the same order.",
  guide: {
    whatIsIt:
      "A 'race condition' happens when two requests read the same old value at the same millisecond and both save an update based on stale data. SELECT ... FOR UPDATE tells Postgres: lock this row for my transaction until I commit or roll back.",
    whyItMatters:
      "Wrapping queries inside BEGIN ... COMMIT alone does NOT stop two requests from both reading stock = 1 at the same time. Without a lock, two customers can buy the last 1 shoe.",
    thinkFirst: [
      {
        question: "Can two requests read and update the exact same row at the same time?",
        ifYes:
          "You need concurrency protection (FOR UPDATE, atomic UPDATE ... WHERE, or a version column).",
        ifNo: "A normal transaction is enough without blocking concurrent readers.",
      },
      {
        question: "Do conflicts happen often on this row (like a flash sale on 1 item)?",
        ifYes: "Use pessimistic locking (SELECT ... FOR UPDATE) or an atomic conditional UPDATE.",
        ifNo: "Use optimistic locking (version column) so reads never wait on locks.",
      },
      {
        question: "Are you locking more than one row inside the same transaction?",
        ifYes: "Always lock rows in one fixed order (such as ascending id) to prevent deadlocks.",
        ifNo: "Locking a single row cannot deadlock with itself — still keep the transaction short.",
      },
    ],
    howItWorks: [
      "Request A starts a transaction and runs SELECT ... FOR UPDATE on the item row.",
      "Postgres puts a temporary lock on that row owned by Request A.",
      "Request B arrives at the same moment and tries the same SELECT ... FOR UPDATE — Postgres pauses B cleanly.",
      "Request A checks stock (1), subtracts 1, updates stock = 0, and COMMITs — releasing the lock.",
      "Request B now wakes up, reads the fresh stock = 0, and safely returns 'Out of stock'.",
    ],
    wordsToKnow: [
      {
        term: "Transaction",
        plain: "A group of SQL steps that all succeed together or all undo together.",
      },
      {
        term: "Race condition",
        plain: "Two requests run at the same moment and accidentally overwrite each other.",
      },
      {
        term: "Row lock",
        plain: "A short 'wait your turn' hold placed on one row until COMMIT finishes.",
      },
      {
        term: "Deadlock",
        plain: "Two requests each hold a lock the other wants, so both wait forever.",
      },
    ],
    realWorldUse:
      "Ticket booking seats, flash-sale inventory checkout, wallet balance transfers, and enforcing one active study timer per user.",
    edgeCases: [
      "Deadlock: Transaction A locks row 1 then row 2 while Transaction B locks row 2 then row 1. Always lock rows in a fixed order (like ascending id) to prevent this.",
      "Holding a lock during slow external API calls (payments/email): never do HTTP calls inside a locked transaction — keep transactions super short.",
      "Missing row (id does not exist): handle empty result cleanly before updating.",
      "High-contention row: use SKIP LOCKED for job queues or atomic UPDATE ... WHERE stock > 0 when you don't need to hold a read lock.",
    ],
    codeExample: {
      language: "sql",
      title: "Safe last-item checkout inside a transaction",
      code: `BEGIN;

-- Locks this product row until COMMIT or ROLLBACK
SELECT stock FROM products WHERE id = $1 FOR UPDATE;

-- Only runs if stock > 0 in your app logic
UPDATE products SET stock = stock - 1 WHERE id = $1;

COMMIT;`,
    },
    interview: {
      howItIsAsked: [
        "How do you prevent overselling the last item in stock?",
        "Pessimistic locking (FOR UPDATE) vs optimistic locking (version column)?",
        "What causes a database deadlock and how do you stop it?",
      ],
      qa: [
        {
          question: "When would you pick pessimistic locking vs optimistic locking?",
          sampleAnswer:
            "Pessimistic locking (SELECT ... FOR UPDATE) is best when conflicts happen often (like a flash sale on 1 item). Optimistic locking (UPDATE ... WHERE version = $old) is better when conflicts are rare and you want zero blocking during reads.",
        },
        {
          question: "How do you prevent deadlocks in production?",
          sampleAnswer:
            "Acquire locks on multiple rows in a consistent order (for example, sorted by primary key id), keep transactions short without external API calls, and add safe retry logic for Postgres deadlock error 40P01.",
        },
      ],
    },
    quiz: {
      question:
        "Two buyers click 'Buy' at the exact same moment for the last 1 shoe. Request A uses BEGIN + plain SELECT (no FOR UPDATE). What can happen?",
      options: [
        {
          label: "Both see stock = 1 and both orders succeed (oversold!)",
          isCorrect: true,
          feedback:
            "Normal reads never block each other in Postgres. You need FOR UPDATE (or an atomic WHERE stock > 0 update).",
        },
        {
          label: "Postgres automatically stops Request B because of BEGIN",
          isCorrect: false,
          feedback:
            "BEGIN groups queries, but a plain SELECT does not lock the row against another reader.",
        },
        {
          label: "Request A is deleted",
          isCorrect: false,
          feedback:
            "Nothing gets deleted — the bug is that both updates succeed and you charge two people for 1 shoe.",
        },
      ],
    },
  },
  visual: {
    kind: "compare",
    title: "Two checkouts for the last 1 item",
    goal: "Watch what happens with no lock vs SELECT ... FOR UPDATE inside a transaction.",
    leftLabel: "No lock (race)",
    rightLabel: "FOR UPDATE lock",
    steps: [
      {
        badge: "Read",
        caption: "Both requests arrive at the same millisecond and read stock = 1.",
        left: {
          title: "A & B read stock = 1",
          detail: "Nothing stops both proceeding",
          metric: "2 readers in parallel",
          progress: 35,
          tone: "warn",
        },
        right: {
          title: "A locks row; B waits",
          detail: "Row lock blocks B until commit",
          metric: "1 active writer",
          progress: 35,
          tone: "primary",
        },
      },
      {
        badge: "Write",
        caption:
          "Without a lock, both decrement stock. With FOR UPDATE, A commits first and releases the lock.",
        left: {
          title: "Both write stock = 0",
          detail: "B overwrites A's update",
          metric: "2 orders placed!",
          progress: 75,
          tone: "bad",
        },
        right: {
          title: "A commits stock = 0",
          detail: "Lock released; B reads fresh 0",
          metric: "1 order committed",
          progress: 75,
          tone: "ok",
        },
      },
      {
        badge: "Outcome",
        caption:
          "A regular transaction alone does not block concurrent reads — FOR UPDATE enforces the turn-taking.",
        left: {
          title: "Oversold inventory",
          detail: "Double sale bug in prod",
          metric: "stock = 0 · 2 charged",
          progress: 100,
          tone: "bad",
        },
        right: {
          title: "Consistent state",
          detail: "B cleanly returns Out of Stock",
          metric: "stock = 0 · 1 charged",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

const URL_ENTER_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "what-happens-when-you-type-a-url-and-press-enter-end-to-end",
  title: "What happens when you type a URL",
  category: "Type: Networking flow (how a web page loads)",
  oneLiner:
    "This is the full journey a web page takes after you press Enter: find the server's number (DNS), open a locked pipe (TCP + TLS), ask for the page (HTTP), and draw it (DOM).",
  analogy:
    "It is like ordering a parcel to a friend's house: look up their street address in a phonebook (DNS), knock and verify it's really them (TCP + TLS), ask for the package (HTTP GET), and unbox it on your table (browser render).",
  whenToUse:
    "Classic interview question that checks if you understand how the whole web connects — from browser cache down to server and back to pixels.",
  complexityOrCost: "Typical cold load: 3–5 network round trips before HTML arrives",
  commonTrap:
    "Jumping straight to 'browser sends HTTP request' and skipping DNS cache, TCP handshake, or TLS encryption.",
  guide: {
    whatIsIt:
      "Every website lives on a computer identified by a number called an IP address (like 93.184.216.34). Humans type friendly names (example.com). This flow explains every single handoff between pressing Enter and seeing pixels.",
    whyItMatters:
      "Once you understand these 6 stops, slow websites stop being magic — you instantly know whether lag comes from DNS lookup, TLS handshake, slow backend API, or heavy JavaScript rendering.",
    thinkFirst: [
      {
        question: "Is this a repeat visit with browser/DNS cache warm?",
        ifYes:
          "Some hops (DNS, static assets, or 304 checks) are skipped so the page loads much faster.",
        ifNo: "Expect the full cold path: DNS lookup → TCP/TLS handshake → HTTP GET → HTML → render.",
      },
      {
        question: "Is the URL served over HTTPS (or HSTS enforced)?",
        ifYes: "TLS handshake runs right after TCP and before sending cookies/headers.",
        ifNo: "Traffic travels in plain text — browsers warn users and anyone on the Wi-Fi can read it.",
      },
      {
        question: "Is the page slow before ANY HTML arrives (high TTFB)?",
        ifYes: "Debug DNS, TLS, CDN cache miss, or your slow backend API / database query.",
        ifNo: "HTML arrived fast — inspect render-blocking CSS or heavy JS inside DevTools.",
      },
    ],
    howItWorks: [
      "Parse & check cache: Browser reads the URL and checks if it already saved the page or IP locally.",
      "DNS lookup: Turns the human domain name into the server's real IP address.",
      "TCP + TLS handshake: Opens a reliable connection and locks it with HTTPS encryption.",
      "HTTP request: Sends GET / with your headers and cookies inside the encrypted pipe.",
      "HTTP response: Server (or CDN) sends back status 200 OK plus HTML (and links to CSS/JS).",
      "Render: Browser reads HTML/CSS into trees (DOM + CSSOM), runs JS, and paints pixels.",
    ],
    wordsToKnow: [
      {
        term: "IP address",
        plain: "A server's real street number on the internet, like 93.184.216.34.",
      },
      {
        term: "DNS",
        plain: "The internet's phonebook that turns example.com into its IP address.",
      },
      {
        term: "TCP handshake (SYN/ACK)",
        plain: "A quick 3-step 'hello, can you hear me?' before sending data safely.",
      },
      {
        term: "TLS 1.3 (1-RTT)",
        plain: "The lock that encrypts HTTPS traffic in 1 back-and-forth trip (round trip).",
      },
      {
        term: "CDN",
        plain: "A closer copy of a website stored near your city so pages load faster.",
      },
      {
        term: "HSTS",
        plain: "A browser rule saying 'always use safe HTTPS for this site, never plain HTTP'.",
      },
      {
        term: "DOM + CSSOM",
        plain: "The browser's internal map of page structure (HTML) and styling (CSS).",
      },
    ],
    realWorldUse:
      "Debugging slow page loads in Chrome DevTools, configuring CDNs and HTTPS certificates, and understanding why API caching headers matter.",
    edgeCases: [
      "Cached DNS / HTTP response: repeat visits often skip network calls or validate with ETag / 304 Not Modified.",
      "HTTP redirects (301/302) or HSTS upgrade (http → https): adds an extra jump before the real page HTML loads.",
      "Render-blocking CSS or heavy synchronous JS: delays first paint even after HTML finishes downloading.",
      "CDN edge hit vs origin miss: static assets and cached HTML return fast from a nearby CDN server without reaching your main backend.",
    ],
    codeExample: {
      language: "http",
      title: "What actually travels inside the encrypted HTTPS pipe",
      code: `GET / HTTP/1.1
Host: example.com
Accept: text/html

--- server responds ---
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
<!doctype html><html>...</html>`,
    },
    interview: {
      howItIsAsked: [
        "What happens when you type a URL and press Enter?",
        "How would you debug a website that feels slow to load?",
        "Why does HTTPS need TLS before HTTP?",
      ],
      qa: [
        {
          question: "How do you answer 'What happens when you type a URL' clearly in 60 seconds?",
          sampleAnswer:
            "I walk through 6 hops in order: (1) browser parses URL and checks caches, (2) DNS resolves domain to IP, (3) TCP + TLS handshake opens an encrypted pipe, (4) browser sends HTTP GET, (5) CDN or origin returns HTML (200 OK), and (6) browser builds DOM/CSSOM, runs JS, and paints pixels.",
        },
        {
          question:
            "If a page takes 4 seconds before anything appears, which hop do you check first?",
          sampleAnswer:
            "Open the browser Network tab waterfall: high DNS/TLS time points to network or missing keep-alive/CDN; high TTFB (Time To First Byte) points to a slow backend query; slow paint after HTML arrives points to large CSS/JS blocking render.",
        },
      ],
    },
    quiz: {
      question:
        "Why does the browser finish the TLS handshake BEFORE sending your HTTP GET request and cookies?",
      options: [
        {
          label: "To keep login cookies and tokens hidden from anyone sniffing the Wi-Fi",
          isCorrect: true,
          feedback:
            "Locking the pipe first makes sure private cookies and headers travel encrypted.",
        },
        {
          label: "Because DNS requires TLS to read HTML",
          isCorrect: false,
          feedback:
            "DNS happens earlier to find the server IP — TLS encrypts the connection to that server.",
        },
        {
          label: "To make the screen larger",
          isCorrect: false,
          feedback: "TLS is strictly for security and encryption, not layout.",
        },
      ],
    },
  },
  visual: {
    kind: "flow",
    title: "From Enter key to painted pixels",
    goal: "Follow each hop from browser cache through DNS, TCP/TLS, server response, and DOM render.",
    nodes: [
      { id: "browser", label: "Browser", sublabel: "Cache & DOM", col: 0, row: 0 },
      { id: "dns", label: "DNS", sublabel: "Domain → IP", col: 1, row: 0 },
      { id: "tcp", label: "TCP + TLS", sublabel: "Handshake", col: 2, row: 0 },
      { id: "server", label: "Origin / CDN", sublabel: "HTTP handler", col: 3, row: 0 },
      { id: "render", label: "Paint", sublabel: "HTML/CSS/JS", col: 2, row: 1 },
    ],
    edges: [
      { id: "e-dns", from: "browser", to: "dns", label: "lookup" },
      { id: "e-tcp", from: "dns", to: "tcp", label: "IP" },
      { id: "e-http", from: "tcp", to: "server", label: "HTTPS GET" },
      { id: "e-resp", from: "server", to: "render", label: "200 HTML" },
      { id: "e-paint", from: "render", to: "browser", label: "pixels" },
    ],
    steps: [
      {
        badge: "1 · Parse",
        caption:
          "Browser parses the URL, checks HSTS and local caches, and sees it needs the server's IP address.",
        activeNodeIds: ["browser"],
        activeEdgeIds: [],
        nodeStates: [{ id: "browser", tone: "primary", tag: "parse URL" }],
        metrics: [{ label: "Step", value: "Local cache check", tone: "neutral" }],
      },
      {
        badge: "2 · DNS",
        caption:
          "DNS resolver walks cache → root → TLD → authoritative server to turn the hostname into an IP.",
        activeNodeIds: ["browser", "dns"],
        activeEdgeIds: ["e-dns"],
        packet: { edgeId: "e-dns", label: "query", tone: "primary" },
        nodeStates: [{ id: "dns", tone: "primary", tag: "resolve IP" }],
        metrics: [{ label: "Output", value: "93.184.216.34", tone: "primary" }],
      },
      {
        badge: "3 · Handshake",
        caption:
          "Browser opens a TCP connection (SYN/SYN-ACK/ACK) and verifies the TLS certificate to encrypt traffic.",
        activeNodeIds: ["dns", "tcp"],
        activeEdgeIds: ["e-tcp"],
        packet: { edgeId: "e-tcp", label: "SYN/TLS", tone: "warn" },
        nodeStates: [{ id: "tcp", tone: "warn", tag: "encrypted" }],
        metrics: [{ label: "Security", value: "TLS 1.3 · 1-RTT", tone: "ok" }],
      },
      {
        badge: "4 · Request",
        caption:
          "Over the encrypted tunnel, the browser sends GET / with headers and cookies to the CDN or origin.",
        activeNodeIds: ["tcp", "server"],
        activeEdgeIds: ["e-http"],
        packet: { edgeId: "e-http", label: "GET /", tone: "primary" },
        nodeStates: [{ id: "server", tone: "primary", tag: "handle" }],
        metrics: [{ label: "Method", value: "HTTPS GET", tone: "primary" }],
      },
      {
        badge: "5 · Response",
        caption:
          "Server streams back 200 OK with HTML, caching headers, and links to CSS/JS assets.",
        activeNodeIds: ["server", "render"],
        activeEdgeIds: ["e-resp"],
        packet: { edgeId: "e-resp", label: "HTML", tone: "ok" },
        nodeStates: [{ id: "render", tone: "ok", tag: "parse DOM" }],
        metrics: [{ label: "Status", value: "200 OK", tone: "ok" }],
      },
      {
        badge: "6 · Render",
        caption:
          "Browser builds DOM + CSSOM, runs JS, lays out elements, and paints the page on screen.",
        activeNodeIds: ["render", "browser"],
        activeEdgeIds: ["e-paint"],
        packet: { edgeId: "e-paint", label: "frame", tone: "ok" },
        nodeStates: [{ id: "browser", tone: "ok", tag: "visible!" }],
        metrics: [{ label: "Result", value: "First Contentful Paint", tone: "ok" }],
      },
    ],
  },
};

export const STUDY_CARDS: readonly StudyCard[] = [
  // Module 1 pilot visual lessons
  POSTGRES_INDEX_CARD,
  ROW_LOCKING_CARD,
  URL_ENTER_CARD,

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
