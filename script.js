const inputEl = document.getElementById("scam-input");
const charCountEl = document.getElementById("char-count");
const scanBtn = document.getElementById("scan-btn");
const demoBtn = document.getElementById("demo-btn");
const clearBtn = document.getElementById("clear-btn");

const resultPanel = document.getElementById("result-panel");
const riskTitle = document.getElementById("risk-title");
const riskScoreEl = document.getElementById("risk-score");
const meterFill = document.getElementById("meter-fill");
const riskDesc = document.getElementById("risk-desc");
const signalsList = document.getElementById("signals-list");

const SAMPLE_SCAM =
  "URGENT ALERT: Your bank account will be blocked within 2 hours! Verify your KYC and share your OTP immediately at http://bit.ly/bank-verify-now to claim your ₹25,000 bonus.";

const RULES = [
  {
    points: 25,
    label: "Urgency or pressure tactics (e.g., 'urgent', 'within 2 hours', 'blocked', 'suspended')",
    regex: /\b(urgent|immediately|within\s+\d+\s*(hours?|mins?|minutes?)|blocked|suspended|account\s+locked|act\s+now|final\s+notice)\b/i,
  },
  {
    points: 30,
    label: "Requests sensitive info like OTP, PIN, password, CVV, or KYC details",
    regex: /\b(otp|one[\s-]?time\s+password|pin|password|cvv|kyc|card\s+number|bank\s+details)\b/i,
  },
  {
    points: 20,
    label: "Too-good-to-be-true reward, lottery, refund, or free money bait",
    regex: /\b(lottery|winner|won\s+₹|won\s+\$|prize|cashback|refund|free\s+gift|bonus|claim\s+now)\b/i,
  },
  {
    points: 15,
    label: "Shortened link or raw IP/unsecured HTTP link detected",
    regex: /(https?:\/\/(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|rb\.gy)\S*|http:\/\/\S+|\bhttps?:\/\/\d{1,3}(\.\d{1,3}){3}\b)/i,
  },
  {
    points: 10,
    label: "Excessive ALL CAPS or multiple exclamation marks used for alarm",
    regex: /([!]{2,}|\b[A-Z]{5,}\b)/,
  },
];

inputEl.addEventListener("input", () => {
  charCountEl.textContent = `${inputEl.value.length} chars`;
});

demoBtn.addEventListener("click", () => {
  inputEl.value = SAMPLE_SCAM;
  charCountEl.textContent = `${inputEl.value.length} chars`;
  runScan();
});

clearBtn.addEventListener("click", () => {
  inputEl.value = "";
  charCountEl.textContent = "0 chars";
  resultPanel.classList.add("hidden");
  signalsList.innerHTML = "";
});

scanBtn.addEventListener("click", runScan);

function runScan() {
  const text = inputEl.value.trim();
  if (!text) {
    inputEl.focus();
    return;
  }

  let score = 0;
  const matched = [];

  for (const rule of RULES) {
    if (rule.regex.test(text)) {
      score += rule.points;
      matched.push(rule.label);
    }
  }

  score = Math.min(score, 100);
  renderResult(score, matched);
}

function renderResult(score, matched) {
  resultPanel.classList.remove("hidden");
  riskScoreEl.textContent = score;
  meterFill.style.width = `${score}%`;
  signalsList.innerHTML = "";

  if (score >= 55) {
    riskTitle.textContent = "High Scam Risk";
    riskTitle.style.color = "#fb7185";
    meterFill.style.background = "#fb7185";
    riskDesc.textContent =
      "Strong scam or phishing patterns spotted. Avoid clicking links, sharing codes, or acting quickly without verifying independently.";
  } else if (score >= 25) {
    riskTitle.textContent = "Moderate / Caution";
    riskTitle.style.color = "#fbbf24";
    meterFill.style.background = "#fbbf24";
    riskDesc.textContent =
      "Some caution signals showed up. Double-check the sender and official website before responding.";
  } else {
    riskTitle.textContent = "Low Risk (No Common Red Flags Found)";
    riskTitle.style.color = "#34d399";
    meterFill.style.background = "#34d399";
    riskDesc.textContent =
      "No obvious scam patterns matched in this text, though staying cautious with unfamiliar senders is always smart.";
  }

  if (matched.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No common scam keywords, urgent threats, or risky link patterns detected.";
    signalsList.appendChild(li);
  } else {
    matched.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `⚠️ ${item}`;
      signalsList.appendChild(li);
    });
  }
}
