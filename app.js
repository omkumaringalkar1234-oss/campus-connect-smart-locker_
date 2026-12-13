
const API_URL = "https://campus-connect-auth.omkumaringalkar1234.workers.dev";

const DEMO_OTP = "246810";

let currentUser = null;
let authToken = null;
let isAdmin = false;
let pendingAction = null;
let pendingItemId = null;
let pendingDeposit = null;
let lockerOccupied = false;
let passwordChangeRequired = false;

let items = [
  {id:1,name:"Blue water bottle",category:"Accessories",location:"Near the library",description:"Blue reusable bottle with a black cap.",icon:"▱",status:"available",depositor:"Aarav S.",collector:"—"},
  {id:2,name:"Scientific calculator",category:"Electronics",location:"Engineering block, floor 1",description:"Black scientific calculator. Found after class.",icon:"▦",status:"available",depositor:"Riya P.",collector:"—"},
  {id:3,name:"Notebook",category:"Stationery",location:"Outside classroom 204",description:"Single-subject notebook with a green cover.",icon:"▤",status:"available",depositor:"Kabir M.",collector:"—"}
];

let activity = [];
let logs = [];
let complaints = [];
let complaintItemId = null;

const $ = id => document.getElementById(id);

// =====================================
// TOAST MESSAGE
// =====================================

function toast(message) {
  const t = $("toast");
  t.textContent = message;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
}

// =====================================
// PASSWORD CHANGE SCREEN
// =====================================

function createPasswordChangeScreen() {
  if ($("passwordChangeBackdrop")) return;

  const screen = document.createElement("div");
  screen.id = "passwordChangeBackdrop";

  screen.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 99999;
    background: rgba(10, 20, 40, 0.75);
    display: none;
    align-items: center;
    justify-content: center;
    padding: 20px;
  `;

  screen.innerHTML = `
    <div style="
      background: white;
      color: #222;
      width: 100%;
      max-width: 420px;
      padding: 28px;
      border-radius: 14px;
      box-shadow: 0 10px 40px rgba(0,0,0,.2);
    ">
      <h2 style="margin-top:0">Change your password</h2>

      <p id="passwordChangeMessage">
        Please enter your current password and choose a new password.
      </p>

      <form id="passwordChangeForm">

        <label for="currentPassword">Current password</label>
        <input
          id="currentPassword"
          type="password"
          required
          maxlength="128"
          autocomplete="current-password"
          style="display:block;width:100%;padding:12px;margin:8px 0 16px;box-sizing:border-box"
        >

        <label for="newPassword">New password</label>
        <input
          id="newPassword"
          type="password"
          required
          minlength="12"
          maxlength="128"
          autocomplete="new-password"
          style="display:block;width:100%;padding:12px;margin:8px 0 16px;box-sizing:border-box"
        >

        <label for="confirmNewPassword">Confirm new password</label>
        <input
          id="confirmNewPassword"
          type="password"
          required
          minlength="12"
          maxlength="128"
          autocomplete="new-password"
          style="display:block;width:100%;padding:12px;margin:8px 0 16px;box-sizing:border-box"
        >

        <p id="passwordChangeError" style="color:#c0392b"></p>

        <button
          id="passwordChangeSubmit"
          type="submit"
          style="width:100%;padding:12px;border:0;border-radius:8px;background:#2457d6;color:white;cursor:pointer"
        >
          Update password
        </button>

        <button
          id="passwordChangeCancel"
          type="button"
          style="display:none;width:100%;padding:10px;margin-top:10px"
        >
          Cancel
        </button>

      </form>
    </div>
  `;

  document.body.appendChild(screen);

  $("passwordChangeForm").addEventListener(
    "submit",
    changePassword
  );

  $("passwordChangeCancel").addEventListener("click", () => {
    if (!passwordChangeRequired) {
      screen.style.display = "none";
      $("passwordChangeForm").reset();
      $("passwordChangeError").textContent = "";
    }
  });
}

function openChangePassword(required = false) {
  passwordChangeRequired = required;

  createPasswordChangeScreen();

  $("passwordChangeBackdrop").style.display = "flex";
  $("passwordChangeForm").reset();
  $("passwordChangeError").textContent = "";

  $("passwordChangeCancel").style.display =
    required ? "none" : "block";

  $("passwordChangeMessage").textContent = required
    ? "You must change your password before continuing."
    : "Enter your current password and choose a new password.";
}

// =====================================
// CONNECT TO CLOUDFLARE CHANGE PASSWORD
// =====================================

async function changePassword(e) {
  e.preventDefault();

  const currentPassword = $("currentPassword").value;
  const newPassword = $("newPassword").value;
  const confirmPassword = $("confirmNewPassword").value;

  const button = $("passwordChangeSubmit");
  const errorBox = $("passwordChangeError");

  errorBox.textContent = "";

  if (
    newPassword.length < 12 ||
    newPassword.length > 128
  ) {
    errorBox.textContent =
      "Your new password must contain 12–128 characters.";
    return;
  }

  if (newPassword !== confirmPassword) {
    errorBox.textContent =
      "The new passwords do not match.";
    return;
  }

  if (currentPassword === newPassword) {
    errorBox.textContent =
      "Your new password must be different from your current password.";
    return;
  }

  if (!authToken) {
    errorBox.textContent =
      "Your session has expired. Please log in again.";
    return;
  }

  button.disabled = true;
  button.textContent = "Updating...";

  try {
    const response = await fetch(
      `${API_URL}/change-password`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authToken}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Password change failed."
      );
    }

    passwordChangeRequired = false;

    $("passwordChangeBackdrop").style.display = "none";
    $("passwordChangeForm").reset();

    toast("Password changed successfully!");

  } catch (error) {
    console.error("Password change error:", error);

    errorBox.textContent =
      error.message || "Unable to change password.";
  } finally {
    button.disabled = false;
    button.textContent = "Update password";
  }
}

// =====================================
// RBT NUMBER LOGIN THROUGH CLOUDFLARE
// =====================================

$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const rbtNumber = $("loginEmail").value.trim().toUpperCase();
  const password = $("loginPassword").value;
  const button = $("loginButton");

  $("loginError").textContent = "";
  $("loginError").style.color = "#c0392b";

  if (!rbtNumber || !password) {
    $("loginError").textContent =
      "Please enter your RBT number and password.";
    return;
  }

  button.disabled = true;
  button.textContent = "Signing in...";

  try {
    // Step 1: Login through Cloudflare
    const loginResponse = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        rbtNumber,
        password
      })
    });

    const loginData = await loginResponse.json();

    if (
      !loginResponse.ok ||
      !loginData.success ||
      !loginData.token
    ) {
      throw new Error(
        loginData.message ||
        "Invalid RBT number or password."
      );
    }

    // Step 2: Verify login token
    const verifyResponse = await fetch(
      `${API_URL}/verify-token`,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${loginData.token}`
        }
      }
    );

    const verifyData = await verifyResponse.json();

    if (!verifyResponse.ok || !verifyData.success) {
      throw new Error(
        "Your login session could not be verified. Please sign in again."
      );
    }

    // Step 3: Store token in memory
    authToken = loginData.token;

    // Step 4: Use verified student information
    const student = verifyData.student;

    currentUser = {
      name: student.fullName,
      email: student.email || "",
      rbtNumber: student.rbtNumber,
      department: student.department,
      admissionYear: student.admissionYear,
      role: "student"
    };

    // Step 5: Show application
    $("loginScreen").style.display = "none";
    $("appShell").style.display = "";

    $("sidebarName").textContent = currentUser.name;
    $("sidebarRole").textContent = "Student account";

    $("avatarInitial").textContent =
      currentUser.name.charAt(0).toUpperCase();

    $("topAvatar").textContent =
      currentUser.name.charAt(0).toUpperCase();

    $("loginPassword").value = "";

    renderAll();

    // Step 6: Check whether password change is required
    if (student.mustChangePassword) {
      openChangePassword(true);
    } else {
      toast(
        "Login successful. Welcome, " +
        currentUser.name + "!"
      );
    }

  } catch (error) {
    console.error("Login error:", error);

    $("loginError").textContent =
      error.message ||
      "Unable to sign in. Please try again.";

  } finally {
    button.disabled = false;
    button.textContent = "Sign in";
  }
});

// =====================================
// FORGOT PASSWORD
// =====================================

$("forgotPasswordLink").addEventListener("click", (e) => {
  e.preventDefault();

  $("loginError").style.color = "#c0392b";

  $("loginError").textContent =
    "Password recovery for RBT accounts is not connected yet. Please contact your college administrator.";
});

// =====================================
// LOGOUT
// =====================================

const logoutButton = document.createElement("button");

logoutButton.className = "nav-link";
logoutButton.textContent = "↪ Log out";
logoutButton.id = "logoutButton";

$("sidebar").querySelector(".sidebar-bottom")
  .appendChild(logoutButton);

// Change password button
const changePasswordButton = document.createElement("button");

changePasswordButton.className = "nav-link";
changePasswordButton.textContent = "🔒 Change password";
changePasswordButton.id = "changePasswordButton";

$("sidebar").querySelector(".sidebar-bottom")
  .appendChild(changePasswordButton);

changePasswordButton.addEventListener("click", () => {
  openChangePassword(false);
});

logoutButton.addEventListener("click", () => {
  authToken = null;
  currentUser = null;
  isAdmin = false;
  passwordChangeRequired = false;

  document.body.classList.remove("admin-view");

  if ($("passwordChangeBackdrop")) {
    $("passwordChangeBackdrop").style.display = "none";
  }

  $("appShell").style.display = "none";
  $("loginScreen").style.display = "flex";

  $("loginEmail").value = "";
  $("loginPassword").value = "";
  $("loginError").textContent = "";

  $("sidebarRole").textContent = "Student account";
  $("switchRole").textContent = "↔ Switch to admin view";

  toast("You have logged out.");
});

// =====================================
// NAVIGATION
// =====================================

function go(page) {
  document.querySelectorAll(".page").forEach(p =>
    p.classList.remove("active")
  );

  $("page-" + page).classList.add("active");

  document.querySelectorAll(".nav-link[data-page]").forEach(b => {
    b.classList.toggle(
      "active",
      b.dataset.page === page
    );
  });

  const titles = {
    dashboard: "Lost & Found",
    deposit: "Deposit an item",
    activity: "My activity",
    admin: "Admin overview"
  };

  $("pageTitle").textContent = titles[page];
  $("sidebar").classList.remove("open");

  renderAll();
}

document.querySelectorAll("[data-page]").forEach(b => {
  b.addEventListener("click", () => go(b.dataset.page));
});

document.querySelectorAll("[data-goto]").forEach(b => {
  b.addEventListener("click", () => go(b.dataset.goto));
});

$("mobileMenu").onclick = () =>
  $("sidebar").classList.toggle("open");

// =====================================
// DEMO ROLE SWITCH
// NOT REAL ADMIN SECURITY
// =====================================

$("switchRole").onclick = () => {
  isAdmin = !isAdmin;

  document.body.classList.toggle("admin-view", isAdmin);

  $("sidebarRole").textContent = isAdmin
    ? "Administrator demo view"
    : "Student account";

  $("switchRole").textContent = isAdmin
    ? "↔ Switch to student view"
    : "↔ Switch to admin view";

  go(isAdmin ? "admin" : "dashboard");

  toast(
    isAdmin
      ? "Admin demo view enabled"
      : "Student view enabled"
  );
};

// =====================================
// HTML SAFETY
// =====================================

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

// =====================================
// ITEM CARDS
// =====================================

function itemCard(i, collected = false) {
  return `
    <article class="item-card">
      <div class="item-visual">${i.icon || "▣"}</div>

      <div class="item-body">
        <h3>${escapeHtml(i.name)}</h3>
        <p>${escapeHtml(i.description)}</p>

        <div class="item-meta">
          <span class="category">${escapeHtml(i.category)}</span>
          <span class="item-location">⌖ ${escapeHtml(i.location)}</span>
        </div>

        ${
          collected
            ? `<div class="item-meta">
                 <span class="item-status">COLLECTED</span>
                 <span class="item-location">By ${escapeHtml(i.collector || "student account")}</span>
               </div>`
            : `<button class="button primary" onclick="requestCollection(${i.id})">Request to collect</button>`
        }

        <button class="complaint-link" onclick="openComplaint(${i.id})">
          ⚑ I'm the owner — raise a complaint
        </button>
      </div>
    </article>`;
}

// =====================================
// RENDER AVAILABLE AND COLLECTED ITEMS
// =====================================

function renderItems() {
  const q = $("searchInput").value.toLowerCase();
  const cat = $("categoryFilter").value;

  const matches = i =>
    (cat === "all" || i.category === cat) &&
    (
      i.name + " " +
      i.description + " " +
      i.location
    ).toLowerCase().includes(q);

  const available = items.filter(
    i => i.status === "available" && matches(i)
  );

  const collected = items.filter(
    i => i.status === "collected" && matches(i)
  );

  $("itemGrid").innerHTML = available.length
    ? available.map(i => itemCard(i)).join("")
    : `<div class="empty-card">No available items match your search.</div>`;

  $("collectedGrid").innerHTML = collected.length
    ? collected.map(i => itemCard(i, true)).join("")
    : `<div class="empty-card">No recently collected items.</div>`;

  $("availableCount").textContent =
    items.filter(i => i.status === "available").length;

  $("adminAvailable").textContent =
    $("availableCount").textContent;
}

$("searchInput").addEventListener("input", renderItems);
$("categoryFilter").addEventListener("change", renderItems);

// =====================================
// OTP MODAL — DEMO ONLY
// =====================================

function openOtp(action, itemId = null, deposit = null) {
  pendingAction = action;
  pendingItemId = itemId;
  pendingDeposit = deposit;

  $("otpInput").value = "";
  $("otpError").textContent = "";
  $("demoCode").style.display = "grid";

  $("modalBackdrop").classList.add("show");

  if (action === "deposit") {
    $("modalEyebrow").textContent = "DEPOSIT VERIFICATION";
    $("modalTitle").textContent = "Verify your deposit";

    $("modalText").textContent =
      "A real system would send an OTP to your registered email and mobile number before opening the locker.";
  } else {
    $("modalEyebrow").textContent = "COLLECTION VERIFICATION";
    $("modalTitle").textContent = "Verify collection access";

    $("modalText").textContent =
      "Each requester receives a unique OTP. The first valid OTP wins the collection session and invalidates the others.";
  }
}

function closeModal() {
  $("modalBackdrop").classList.remove("show");

  pendingAction = null;
  pendingItemId = null;
  pendingDeposit = null;
}

$("modalClose").onclick = closeModal;
$("cancelModal").onclick = closeModal;

// =====================================
// VERIFY DEMO OTP
// =====================================

$("verifyOtp").onclick = () => {
  if (!currentUser) {
    toast("Please sign in first.");
    return;
  }

  if ($("otpInput").value !== DEMO_OTP) {
    $("otpError").textContent =
      "Incorrect OTP. Try the demo code shown above.";
    return;
  }

  if (pendingAction === "deposit") {
    if (lockerOccupied) {
      $("otpError").textContent =
        "The single demo compartment is occupied. Please wait until it is empty.";
      return;
    }

    lockerOccupied = true;

    const item = {
      ...pendingDeposit,
      id: Date.now(),
      status: "available",
      depositor: currentUser.name,
      collector: "—"
    };

    items.unshift(item);

    record(
      item.name,
      "Deposited",
      "Item stored in compartment A1"
    );

    logs.unshift({
      item: item.name,
      depositor: currentUser.name,
      collector: "—",
      action: "Deposited",
      status: "Available"
    });

    $("lockerState").textContent =
      "Occupied — " + item.name;

    $("lockerTag").textContent = "OCCUPIED";

    toast("Demo locker opened. Item deposited successfully.");

    closeModal();
    go("dashboard");

  } else if (pendingAction === "collect") {
    const item = items.find(
      i => i.id === pendingItemId
    );

    if (!item || item.status !== "available") {
      $("otpError").textContent =
        "This item has already been collected or is unavailable.";
      return;
    }

    if (!lockerOccupied) {
      $("otpError").textContent =
        "The locker is not reporting an occupied item. Ask the admin to check it.";
      return;
    }

    item.status = "collected";
    item.collector = currentUser.name;

    lockerOccupied = false;

    record(
      item.name,
      "Collected",
      "Collection recorded for this account"
    );

    logs.unshift({
      item: item.name,
      depositor: item.depositor,
      collector: currentUser.name,
      action: "Collected",
      status: "Collected"
    });

    $("lockerState").textContent =
      "Currently empty and ready for a deposit.";

    $("lockerTag").textContent = "AVAILABLE";

    toast(
      "Collection recorded. Other OTPs for this item would now be invalid."
    );

    closeModal();
    go("dashboard");
  }
};

// =====================================
// DEPOSIT AN ITEM
// =====================================

function record(item, action, status) {
  activity.unshift({
    item,
    action,
    time: new Date().toLocaleString(),
    status
  });
}

$("depositForm").addEventListener("submit", e => {
  e.preventDefault();

  if (!currentUser) {
    toast("Please sign in first.");
    return;
  }

  if (lockerOccupied) {
    toast(
      "The single compartment is occupied. It must be emptied first."
    );
    return;
  }

  const iconMap = {
    Electronics: "▦",
    Stationery: "▤",
    Accessories: "▱",
    Other: "▣"
  };

  const data = {
    name: $("itemName").value.trim(),
    category: $("itemCategory").value,
    location: $("itemLocation").value.trim(),
    description: $("itemDescription").value.trim(),
    icon: iconMap[$("itemCategory").value] || "▣"
  };

  if (
    !data.name ||
    !data.category ||
    !data.location ||
    !data.description
  ) {
    return;
  }

  openOtp("deposit", null, data);
});

// =====================================
// REQUEST COLLECTION
// =====================================

function requestCollection(id) {
  if (!currentUser) {
    toast("Please sign in first.");
    return;
  }

  const item = items.find(i => i.id === id);

  if (!item) return;

  if (item.status !== "available") {
    toast("This item is no longer available.");
    return;
  }

  if (!lockerOccupied) {
    toast("The locker status needs admin attention.");
    return;
  }

  openOtp("collect", id);
}

// =====================================
// OWNERSHIP COMPLAINTS
// =====================================

function openComplaint(id) {
  const item = items.find(i => i.id === id);

  if (!item) return;

  complaintItemId = id;

  $("complaintItemName").textContent =
    `Item: ${item.name}. Tell the college why you believe it belongs to you.`;

  $("complaintDetails").value = "";
  $("complaintError").textContent = "";

  $("complaintBackdrop").classList.add("show");
}

function closeComplaint() {
  $("complaintBackdrop").classList.remove("show");
  complaintItemId = null;
}

$("complaintClose").onclick = closeComplaint;
$("complaintCancel").onclick = closeComplaint;

$("complaintForm").addEventListener("submit", e => {
  e.preventDefault();

  const details = $("complaintDetails").value.trim();

  if (!details) {
    $("complaintError").textContent =
      "Please enter details to support your claim.";
    return;
  }

  const item = items.find(
    i => i.id === complaintItemId
  );

  if (!item || !currentUser) return;

  complaints.unshift({
    item: item.name,
    claimedBy: currentUser.name,
    details,
    submitted: new Date().toLocaleString(),
    status: "Pending review"
  });

  closeComplaint();
  renderAdmin();

  toast("Ownership complaint submitted to the demo admin panel.");
});

// =====================================
// STUDENT ACTIVITY
// =====================================

function renderActivity() {
  $("activityRows").innerHTML = activity.map(a => `
    <tr>
      <td>${escapeHtml(a.item)}</td>
      <td>${escapeHtml(a.action)}</td>
      <td>${escapeHtml(a.time)}</td>
      <td>${escapeHtml(a.status)}</td>
    </tr>
  `).join("");

  $("activityEmpty").style.display =
    activity.length ? "none" : "block";

  $("myDeposits").textContent =
    activity.filter(a => a.action === "Deposited").length;

  $("myCollections").textContent =
    activity.filter(a => a.action === "Collected").length;
}

// =====================================
// ADMIN DEMO VIEW
// =====================================

function renderAdmin() {
  $("adminDeposited").textContent =
    logs.filter(l => l.action === "Deposited").length;

  $("adminCollected").textContent =
    logs.filter(l => l.action === "Collected").length;

  $("adminRows").innerHTML = logs.length
    ? logs.map(l => `
        <tr>
          <td>${escapeHtml(l.item)}</td>
          <td>${escapeHtml(l.depositor)}</td>
          <td>${escapeHtml(l.collector)}</td>
          <td>${escapeHtml(l.action)}</td>
          <td>${escapeHtml(l.status)}</td>
        </tr>
      `).join("")
    : `<tr><td colspan="5">No audit events yet. Demo seed items are shown on the student dashboard.</td></tr>`;

  $("complaintRows").innerHTML = complaints.map(c => `
    <tr>
      <td>${escapeHtml(c.item)}</td>
      <td>${escapeHtml(c.claimedBy)}</td>
      <td>${escapeHtml(c.details)}</td>
      <td>${escapeHtml(c.submitted)}</td>
      <td><span class="complaint-status">${escapeHtml(c.status)}</span></td>
    </tr>
  `).join("");

  $("complaintsEmpty").style.display =
    complaints.length ? "none" : "block";
}

// =====================================
// RENDER EVERYTHING
// =====================================

function renderAll() {
  renderItems();
  renderActivity();
  renderAdmin();
}

// =====================================
// INLINE BUTTON FUNCTION ACCESS
// =====================================

window.requestCollection = requestCollection;
window.openComplaint = openComplaint;

// Initial render
renderAll();
