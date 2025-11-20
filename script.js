// Simple front-end-only logic for the demo experience.
// No backend, everything stays in the browser.

const DEMO_USER = {
  username: "wavehero",
  password: "savethesea",
};

const STORAGE_KEY = "saveTheSea_demo_user";

const defaultUserState = () => ({
  username: DEMO_USER.username,
  points: 0,
  grams: 0,
  activity: [],
  redemptions: [],
});

// DOM elements
const loginForm = document.getElementById("login-form");
const loginUsername = document.getElementById("login-username");
const loginPassword = document.getElementById("login-password");
const authPanel = document.getElementById("auth-panel");
const userPanel = document.getElementById("user-panel");
const logoutBtn = document.getElementById("logout-btn");
const gramsInput = document.getElementById("grams-input");
const addPlasticForm = document.getElementById("add-plastic-form");
const addFeedback = document.getElementById("add-feedback");
const userPointsEl = document.getElementById("user-points");
const userKgEl = document.getElementById("user-kg");
const activityList = document.getElementById("activity-list");
const redemptionsList = document.getElementById("redemptions-list");
const statKg = document.getElementById("stat-kg");
const statPoints = document.getElementById("stat-points");
const statUsers = document.getElementById("stat-users");
const toastEl = document.getElementById("toast");
const loginNavBtn = document.getElementById("login-nav-btn");
const getStartedBtn = document.getElementById("get-started-btn");
const rewardsGrid = document.getElementById("rewards-grid");
const filterCategory = document.getElementById("filter-category");
const filterType = document.getElementById("filter-type");

// Reward catalog
const rewards = [
  {
    id: 1,
    name: "10% Off OceanView Café",
    category: "Discounts",
    type: "Food",
    cost: 80,
    note: "Enjoy a healthy snack with a sea view.",
  },
  {
    id: 2,
    name: "Free Reusable Water Bottle",
    category: "Special Offers",
    type: "Electronics",
    cost: 120,
    note: "Stay hydrated and ditch single-use plastic.",
  },
  {
    id: 3,
    name: "Movie Night by the Beach",
    category: "Coupons",
    type: "Events",
    cost: 150,
    note: "Outdoor cinema with eco-documentaries.",
  },
  {
    id: 4,
    name: "Eco Clothing Store 15% Off",
    category: "Discounts",
    type: "Clothes",
    cost: 90,
    note: "Reward your wardrobe with sustainable fashion.",
  },
  {
    id: 5,
    name: "5% Cashback at Partner Stores",
    category: "Cashbacks",
    type: "Electronics",
    cost: 200,
    note: "Get money back on eco-gadgets.",
  },
  {
    id: 6,
    name: "Free Vegan Dessert",
    category: "Coupons",
    type: "Food",
    cost: 60,
    note: "Because saving the sea is sweet.",
  },
];

let currentUser = null;

// Helpers

function loadUser() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  try {
    const parsed = JSON.parse(stored);
    return parsed.username === DEMO_USER.username ? parsed : null;
  } catch {
    return null;
  }
}

function saveUser() {
  if (!currentUser) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2300);
}

function switchToUserView() {
  authPanel.style.display = "none";
  userPanel.style.display = "block";
}

function switchToAuthView() {
  authPanel.style.display = "block";
  userPanel.style.display = "none";
}

function formatDateTime(dt) {
  return dt.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Rendering

function renderUserState() {
  if (!currentUser) {
    userPointsEl.textContent = "0";
    userKgEl.textContent = "0 g";
    return;
  }
  userPointsEl.textContent = currentUser.points;
  userKgEl.textContent = `${currentUser.grams} g`;

  // Hero demo stats
  statKg.textContent = `${(currentUser.grams / 1000).toFixed(2)} kg`;
  statPoints.textContent = `${currentUser.points} pts`;
  statUsers.textContent = "1"; // demo

  // Activity
  activityList.innerHTML = "";
  if (!currentUser.activity.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No activity yet — add your first plastic drop!";
    activityList.appendChild(li);
  } else {
    currentUser.activity
      .slice()
      .reverse()
      .forEach((entry) => {
        const li = document.createElement("li");
        li.textContent = `${entry.points} pts from ${entry.grams} g · ${entry.when}`;
        activityList.appendChild(li);
      });
  }

  // Redemptions
  redemptionsList.innerHTML = "";
  if (!currentUser.redemptions.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "You haven’t redeemed anything yet.";
    redemptionsList.appendChild(li);
  } else {
    currentUser.redemptions
      .slice()
      .reverse()
      .forEach((entry) => {
        const li = document.createElement("li");
        li.textContent = `${entry.rewardName} · ${entry.points} pts · code: ${entry.code}`;
        redemptionsList.appendChild(li);
      });
  }

  renderRewards();
}

function renderRewards() {
  const catFilter = filterCategory.value;
  const typeFilter = filterType.value;

  rewardsGrid.innerHTML = "";
  rewards.forEach((reward) => {
    if (catFilter !== "all" && reward.category !== catFilter) return;
    if (typeFilter !== "all" && reward.type !== typeFilter) return;

    const card = document.createElement("article");
    card.className = "reward-card";

    const title = document.createElement("div");
    title.className = "reward-title";
    title.textContent = reward.name;

    const meta = document.createElement("div");
    meta.className = "reward-meta";
    meta.innerHTML = `<span>${reward.category}</span><span>${reward.type}</span>`;

    const cost = document.createElement("div");
    cost.className = "reward-cost";
    cost.textContent = `Cost: ${reward.cost} points`;

    const note = document.createElement("div");
    note.className = "reward-note";
    note.textContent = reward.note;

    const actions = document.createElement("div");
    actions.className = "reward-actions";

    const btn = document.createElement("button");
    btn.className = "btn small primary";
    btn.textContent = "Redeem";
    btn.type = "button";

    const disabled = !currentUser || currentUser.points < reward.cost;
    if (disabled) {
      card.classList.add("disabled");
      btn.disabled = true;
      btn.textContent = currentUser ? "Not enough points" : "Login to redeem";
    }

    btn.addEventListener("click", () => {
      if (!currentUser) {
        showToast("Please log in first to redeem rewards.");
        return;
      }
      if (currentUser.points < reward.cost) {
        showToast("You don’t have enough points yet.");
        return;
      }

      currentUser.points -= reward.cost;
      const code = `SEA-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const entry = {
        rewardId: reward.id,
        rewardName: reward.name,
        points: reward.cost,
        code,
        when: formatDateTime(new Date()),
      };
      currentUser.redemptions.push(entry);
      saveUser();
      renderUserState();
      showToast(`Redeemed: ${reward.name}! Code: ${code}`);
    });

    actions.appendChild(btn);

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(cost);
    card.appendChild(note);
    card.appendChild(actions);

    rewardsGrid.appendChild(card);
  });

  if (!rewardsGrid.children.length) {
    const div = document.createElement("div");
    div.textContent = "No rewards match your filters.";
    rewardsGrid.appendChild(div);
  }
}

// Event handlers

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = loginUsername.value.trim();
    const pass = loginPassword.value.trim();

    if (user === DEMO_USER.username && pass === DEMO_USER.password) {
      currentUser = loadUser() || defaultUserState();
      saveUser();
      switchToUserView();
      renderUserState();
      showToast("Logged in as demo user.");
    } else {
      showToast("Invalid credentials. Use wavehero / savethesea.");
    }
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    switchToAuthView();
    showToast("Logged out.");
  });
}

if (addPlasticForm) {
  addPlasticForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!currentUser) {
      showToast("Please log in first.");
      return;
    }
    const grams = Number(gramsInput.value);
    if (!grams || grams <= 0) {
      addFeedback.textContent = "Please enter a positive weight.";
      return;
    }
    const pointsEarned = Math.floor(grams / 50);
    if (pointsEarned <= 0) {
      addFeedback.textContent =
        "You need at least 50 g of plastic to earn 1 point.";
      return;
    }

    currentUser.grams += grams;
    currentUser.points += pointsEarned;
    currentUser.activity.push({
      grams,
      points: pointsEarned,
      when: formatDateTime(new Date()),
    });
    saveUser();
    renderUserState();
    addFeedback.textContent = `Great job! You earned ${pointsEarned} point${
      pointsEarned !== 1 ? "s" : ""
    } for ${grams} g of plastic.`;
    gramsInput.value = "";
    showToast("Plastic added and points updated.");
  });
}

if (loginNavBtn) {
  loginNavBtn.addEventListener("click", () => {
    document.getElementById("dashboard").scrollIntoView({ behavior: "smooth" });
  });
}

if (getStartedBtn) {
  getStartedBtn.addEventListener("click", () => {
    document.getElementById("dashboard").scrollIntoView({ behavior: "smooth" });
  });
}

if (filterCategory && filterType) {
  filterCategory.addEventListener("change", renderRewards);
  filterType.addEventListener("change", renderRewards);
}

// Init
(function init() {
  currentUser = loadUser();
  if (currentUser) {
    switchToUserView();
  } else {
    switchToAuthView();
  }
  renderUserState();
})();
