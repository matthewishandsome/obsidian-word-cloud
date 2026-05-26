// Common English stop words — words too frequent to be meaningful in a word cloud
export const STOP_WORDS: Set<string> = new Set([
  // Articles & determiners
  "a", "an", "the", "this", "that", "these", "those", "some", "any", "every",
  "all", "both", "each", "few", "more", "most", "other", "such", "no", "nor",
  "not", "only", "own", "same", "so", "than", "too", "very",

  // Pronouns
  "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your",
  "yours", "yourself", "yourselves", "he", "him", "his", "himself", "she",
  "her", "hers", "herself", "it", "its", "itself", "they", "them", "their",
  "theirs", "themselves", "what", "which", "who", "whom", "whose",

  // Prepositions
  "in", "of", "on", "at", "to", "for", "with", "by", "from", "into", "through",
  "during", "before", "after", "above", "below", "between", "out", "off", "over",
  "under", "again", "then", "here", "there", "when", "where", "why", "how",
  "about", "against", "along", "around", "up", "down", "per",

  // Conjunctions
  "and", "but", "or", "yet", "as", "because", "since", "although", "though",
  "while", "if", "unless", "until", "once", "either", "neither", "whether",

  // Auxiliary & common verbs
  "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
  "having", "do", "does", "did", "doing", "will", "would", "could", "should",
  "may", "might", "must", "shall", "can", "need", "dare", "ought", "used",
  "get", "got", "make", "made", "go", "going", "come", "came", "said", "say",
  "know", "think", "see", "look", "want", "give", "use", "find", "tell",
  "seem", "feel", "keep", "let", "put", "mean", "become", "leave", "show",

  // Common adverbs
  "also", "just", "even", "still", "back", "well", "way", "much", "new",
  "now", "like", "first", "last", "long", "great", "little", "own", "right",
  "big", "high", "small", "large", "next", "early", "young", "important",
  "public", "private", "real", "best", "free", "sure", "ever", "never",
  "always", "often", "already", "really", "actually", "simply", "quite",
  "rather", "however", "therefore", "thus", "hence", "indeed", "instead",
  "meanwhile", "otherwise", "perhaps", "maybe", "probably",

  // Numbers & misc
  "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "many", "few", "several", "number", "part", "place", "case",

  // Markdown artifacts
  "note", "notes", "todo", "task", "done", "yes", "no",
]);
