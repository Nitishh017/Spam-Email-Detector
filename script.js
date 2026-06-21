/*
  ==============================
  Spam Email Detector - JavaScript
  ==============================
  
  This script handles:
  1. Spam detection logic (keywords, capitals, links, special chars)
  2. UI updates (score display, result classification)
  3. User interactions (button clicks, clear functionality)
  4. Smooth animations and transitions
*/

// ==============================
// DOM ELEMENT REFERENCES
// ==============================
const emailInput = document.getElementById("emailInput");
const checkButton = document.getElementById("checkButton");
const clearButton = document.getElementById("clearButton");
const resultTag = document.getElementById("resultTag");
const scoreText = document.getElementById("scoreText");
const scoreMarker = document.getElementById("scoreMarker");
const resultDetails = document.getElementById("resultDetails");

// ==============================
// SPAM KEYWORDS LIST
// ==============================
// Common words and phrases frequently found in spam emails
const SPAM_KEYWORDS = [
  "free",
  "win",
  "winner",
  "prize",
  "urgent",
  "offer",
  "money",
  "cash",
  "credit",
  "click here",
  "click",
  "now",
  "limited time",
  "congratulations",
  "guaranteed",
  "100%",
  "bonus",
  "deal",
  "discount",
  "act now",
  "limited offer",
  "exclusive",
  "no cost",
  "risk free",
  "trial",
  "winner selected",
  "claim now",
  "urgent response",
  "verify account",
  "suspended account"
];

// ==============================
// SPAM SCORE CALCULATION
// ==============================
/**
 * Calculates a spam score (0-100) based on multiple indicators
 * @param {string} text - The email content to analyze
 * @returns {Object} - Object containing score (0-100) and reasons array
 */
function calculateSpamScore(text) {
  // Trim whitespace - if empty, return zero score
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      score: 0,
      reasons: ["No text provided. Please paste email content to analyze."]
    };
  }

  const reasons = [];
  let score = 0;
  const lower = trimmed.toLowerCase(); // Convert to lowercase for keyword matching

  // ==============================
  // 1. KEYWORD-BASED SCORING
  // ==============================
  // Count how many spam keywords appear in the text
  let keywordHits = 0;

  SPAM_KEYWORDS.forEach((keyword) => {
    // Create regex pattern (handle multi-word keywords like "click here")
    const pattern = new RegExp(keyword.replace(/\s+/g, "\\s+"), "gi");
    const matches = lower.match(pattern);
    if (matches) {
      keywordHits += matches.length;
    }
  });

  // Each keyword hit adds 6 points, capped at 40 points total
  const keywordScore = Math.min(keywordHits * 6, 40);
  if (keywordScore > 0) {
    reasons.push(
      `Found ${keywordHits} spam keyword(s) (e.g., "free", "win", "offer", "urgent").`
    );
  }
  score += keywordScore;

  // ==============================
  // 2. EXCESSIVE CAPITAL LETTERS
  // ==============================
  // Calculate the ratio of uppercase to total letters
  const letters = trimmed.match(/[a-zA-Z]/g) || [];
  const upperLetters = trimmed.match(/[A-Z]/g) || [];

  if (letters.length > 0) {
    const upperRatio = upperLetters.length / letters.length; // 0.0 to 1.0

    // If more than 40% of letters are uppercase, add points
    if (upperRatio > 0.4) {
      const capsScore = Math.min(upperRatio * 30, 20); // Max 20 points
      score += capsScore;
      reasons.push(
        `High use of CAPITAL letters (${Math.round(
          upperRatio * 100
        )}% of all letters).`
      );
    }
  }

  // ==============================
  // 3. LINK DETECTION
  // ==============================
  // Count URLs and links (http://, https://, www.)
  const linkMatches = trimmed.match(/https?:\/\/|www\./gi) || [];
  const linkCount = linkMatches.length;

  if (linkCount > 0) {
    const linkScore = Math.min(linkCount * 10, 20); // Max 20 points
    score += linkScore;
    reasons.push(`Contains ${linkCount} link(s) (URLs detected).`);
  }

  // ==============================
  // 4. SPECIAL CHARACTERS
  // ==============================
  // Count attention-grabbing special characters
  const specialMatches = trimmed.match(/[!$%@*#]/g) || [];
  const specialCount = specialMatches.length;

  // If more than 5 special characters, add points
  if (specialCount > 5) {
    const specialScore = Math.min((specialCount - 5) * 2, 20); // Max 20 points
    score += specialScore;
    reasons.push(
      `Contains many special characters (${specialCount} instances of !, $, %, @, *, #).`
    );
  }

  // ==============================
  // FINAL SCORE CALCULATION
  // ==============================
  // Ensure score is between 0 and 100
  score = Math.max(0, Math.min(score, 100));

  // If no reasons found, add a default message
  if (reasons.length === 0) {
    reasons.push("No strong spam indicators detected. Email appears safe.");
  }

  return {
    score,
    reasons
  };
}

// ==============================
// UI UPDATE FUNCTION
// ==============================
/**
 * Updates the UI to display spam detection results
 * @param {Object} scoreInfo - Object containing score and reasons
 */
function updateResult(scoreInfo) {
  const score = scoreInfo.score;
  const reasons = scoreInfo.reasons;

  // Determine if email is spam (threshold: 50/100)
  const isSpam = score >= 50;

  // ==============================
  // UPDATE RESULT TAG
  // ==============================
  // Remove all status classes
  resultTag.classList.remove("safe", "spam", "waiting");
  
  if (isSpam) {
    resultTag.classList.add("spam");
    resultTag.querySelector(".status-text").textContent = "Spam Email 🚫";
  } else {
    resultTag.classList.add("safe");
    resultTag.querySelector(".status-text").textContent = "Not Spam ✅";
  }

  // ==============================
  // UPDATE SCORE DISPLAY
  // ==============================
  const scoreLabel = isSpam ? "Likely spam" : "Likely safe";
  scoreText.textContent = `${score}/100`;

  // ==============================
  // UPDATE SCORE MARKER POSITION
  // ==============================
  // Move the marker along the bar (0% = left, 100% = right)
  // Using requestAnimationFrame for smooth animation
  requestAnimationFrame(() => {
    scoreMarker.style.transform = `translateX(${score}%)`;
  });

  // ==============================
  // UPDATE DETAILS SECTION
  // ==============================
  resultDetails.classList.remove("muted");
  
  // Create formatted reasons list
  const reasonsHTML = `
    <p class="details-text">
      <strong>Analysis Summary:</strong>
    </p>
    <ul style="margin-top: 12px; padding-left: 20px; color: var(--text-secondary); line-height: 1.8;">
      ${reasons.map((reason) => `<li>${reason}</li>`).join("")}
    </ul>
    <p style="margin-top: 16px; color: var(--text-muted); font-size: 0.9rem;">
      <strong>Final Score:</strong> ${score}/100 - ${scoreLabel}
    </p>
  `;
  
  resultDetails.innerHTML = reasonsHTML;
}

// ==============================
// RESET FUNCTION
// ==============================
/**
 * Resets the UI to initial state
 */
function resetResult() {
  emailInput.value = "";
  
  resultTag.classList.remove("safe", "spam");
  resultTag.classList.add("waiting");
  resultTag.querySelector(".status-text").textContent = "Waiting for analysis...";
  
  scoreText.textContent = "0/100";
  scoreMarker.style.transform = "translateX(0%)";
  
  resultDetails.classList.add("muted");
  resultDetails.innerHTML = '<p class="details-text muted">No analysis performed yet. Paste an email and click "Check for Spam" to begin.</p>';
}

// ==============================
// EVENT LISTENERS
// ==============================

// Check button click handler
checkButton.addEventListener("click", () => {
  const text = emailInput.value;
  const scoreInfo = calculateSpamScore(text);
  updateResult(scoreInfo);
  
  // Scroll to result section smoothly
  document.getElementById("resultBox").scrollIntoView({ 
    behavior: "smooth", 
    block: "nearest" 
  });
});

// Clear button click handler
clearButton.addEventListener("click", () => {
  resetResult();
  emailInput.focus();
});

// Allow Enter key to trigger check (Ctrl+Enter or Cmd+Enter)
emailInput.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    checkButton.click();
  }
});

// Initialize: Set up the result tag structure if needed
if (!resultTag.querySelector(".status-text")) {
  const statusText = document.createElement("span");
  statusText.className = "status-text";
  statusText.textContent = "Waiting for analysis...";
  resultTag.appendChild(statusText);
  resultTag.classList.add("waiting");
}

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});
