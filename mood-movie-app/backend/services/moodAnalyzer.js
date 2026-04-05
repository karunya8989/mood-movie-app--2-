const moodDefinitions = {
  happy: {
    keywords: ["joy", "fun", "happy", "laugh", "comedy", "cheerful", "smile", "good", "great", "light", "glad", "upbeat", "positive", "hilarious", "amused"],
    phrases: [],
    genres: ["Comedy", "Family"],
    genreIds: [35, 10751]
  },
  sad: {
    keywords: ["sad", "cry", "depressed", "tear", "heartbreak", "tragedy", "gloomy", "down", "terrible", "bad", "unhappy", "miserable", "sorrow", "grief", "lonely", "hopeless"],
    phrases: ["feel down", "feeling down", "heartbroken"],
    genres: ["Drama", "Romance"], // 18 is Drama
    genreIds: [18, 10749]
  },
  angry: {
    keywords: ["angry", "frustrate", "frustrated", "mad", "furious", "pissed", "hate", "annoyed", "rage"],
    phrases: ["pissed off"],
    genres: ["Action", "Thriller"],
    genreIds: [28, 53]
  },
  bored: {
    keywords: ["bored", "boring", "dull", "uninteresting", "uninspired"],
    phrases: ["nothing to do"],
    genres: ["Comedy", "Adventure"],
    genreIds: [35, 12]
  },
  romantic: {
    keywords: ["love", "romance", "date", "couple", "kiss", "sweet", "passion", "affection", "heart"],
    phrases: ["in love"],
    genres: ["Romance"],
    genreIds: [10749]
  },
  stressed: {
    keywords: ["tired", "exhausted", "stress", "stressed", "overwhelmed", "busy", "pressure", "tense"],
    phrases: ["burnt out", "burn out", "worn out"],
    genres: ["Comedy", "Family"], 
    genreIds: [35, 10751]
  },
  neutral: {
    keywords: ["meh", "whatever", "idk", "neutral", "okay", "fine", "normal", "average", "ugh"],
    phrases: ["just timepass", "don't know", "dont know", "do not know"],
    genres: ["Documentary", "Comedy"],
    genreIds: [99, 35]
  },
  empty: {
    keywords: ["numb", "empty", "hollow", "blank"],
    phrases: ["i feel nothing", "feel nothing", "don't feel anything", "dont feel anything", "do not feel anything"],
    genres: ["Drama", "Mystery"],
    genreIds: [18, 9648]
  },
  motivated: {
    keywords: ["motivated", "inspired", "driven", "pump", "energize", "focus", "goal"],
    phrases: ["fired up", "ready to go"],
    genres: ["Documentary", "Drama", "History"],
    genreIds: [99, 18, 36]
  },
  anxious: {
    keywords: ["anxious", "panic", "overthinking", "nervous", "worry", "tense", "fear"],
    phrases: ["want to cry but can't", "want to cry but cant", "freaking out"],
    genres: ["Animation", "Comedy"],
    genreIds: [16, 35]
  }
};

exports.analyzeTextToMood = (text) => {
  const normalizedText = text.toLowerCase().trim();
  
  let scores = {};
  Object.keys(moodDefinitions).forEach(mood => scores[mood] = 0);
  
  let matched_keywords = [];
  let sentimentScore = 0; // Negative for sad/angry, Positive for happy/motivated
  
  // Specific Context & Negation Overrides
  if (normalizedText.includes("not happy") || normalizedText.includes("unhappy")) {
      scores.sad += 2;
      matched_keywords.push("not happy");
      sentimentScore -= 2;
  }
  if (normalizedText.includes("not sad")) {
      scores.happy += 2;
      matched_keywords.push("not sad");
      sentimentScore += 2;
  }
  if (normalizedText.includes("not good") || normalizedText.includes("not great")) {
      scores.sad += 1;
      scores.angry += 1;
      matched_keywords.push("not good");
      sentimentScore -= 2;
  }

  // Iterate over moods to check words and phrases
  for (const [mood, data] of Object.entries(moodDefinitions)) {
    // Phrases carry higher weight as they encapsulate context better
    for (const phrase of data.phrases) {
      if (normalizedText.includes(phrase)) {
        scores[mood] += 3;
        matched_keywords.push(phrase);
      }
    }
    
    // Check individual keywords
    for (const word of data.keywords) {
      const regex = new RegExp(`\\b${word}\\b`, "i");
      if (regex.test(normalizedText)) {
        scores[mood] += 1;
        matched_keywords.push(word);
      }
    }
  }

  // Determine sentiment based on some core moods
  sentimentScore += (scores.happy + scores.motivated) - (scores.sad + scores.angry + scores.anxious + scores.stressed);

  // Find the dominant mood
  let dominantMood = "neutral"; // No longer defaulting to 'happy'
  let maxScore = 0;
  let totalScore = 0;

  for (const [mood, score] of Object.entries(scores)) {
    totalScore += score;
    if (score > maxScore) {
      maxScore = score;
      dominantMood = mood;
    }
  }

  // Calculate confidence based on matched words ratio and max match intensity
  let confidence = 0;
  if (maxScore > 0) {
    confidence = Math.min((maxScore / 3) * 0.6 + (maxScore / totalScore) * 0.4, 0.99);
    confidence = parseFloat(confidence.toFixed(2));
  }
  
  // If confidence is too low or no matches -> fallback cleanly to neutral
  if (maxScore === 0 || confidence < 0.3) {
      dominantMood = "neutral";
      if (maxScore === 0) {
        confidence = 0.0;
        matched_keywords.push("fallback_no_match");
      }
  }

  // De-duplicate matched keywords
  matched_keywords = [...new Set(matched_keywords)];
  
  // Output detailed logs for debugging
  console.log("=== Mood Analysis Pipeline ===");
  console.log(`[Input Text] "${text}"`);
  console.log(`[Matched Keywords & Phrases]`, matched_keywords);
  console.log(`[Sentiment Score (Pos/Neg)] ${sentimentScore}`);
  console.log(`[Category Scores]`, scores);
  console.log(`[Final Selection] Mood: ${dominantMood} | Confidence: ${confidence}`);
  console.log("==============================");

  return {
    mood: dominantMood,
    confidence: confidence,
    matched_keywords: matched_keywords,
    recommended_genres: moodDefinitions[dominantMood].genres,
    genreIds: moodDefinitions[dominantMood].genreIds
  };
};
