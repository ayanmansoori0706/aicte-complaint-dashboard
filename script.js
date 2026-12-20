const DB_KEY = "aicte_complaints_db_v1";

const BUREAU_SLA = {
  "Student Grievance Cell": 10,
  "Approval Bureau": 15,
  "Vigilance Cell": 15,
  "Regulation & Regional Office": 12
};

const CATEGORY_ROUTING = {
  "Fee Refund / Extra Charges": { bureau: "Student Grievance Cell", priority: "High" },
  "Original Documents Withheld": { bureau: "Student Grievance Cell", priority: "Critical" },
  "Fake Affiliation / Seat Violation": { bureau: "Approval Bureau", priority: "Critical" },
  "Corruption / Document Fraud": { bureau: "Vigilance Cell", priority: "Critical" },
  "Faculty / Infrastructure Deficit": { bureau: "Regulation & Regional Office", priority: "Medium" },
  "Ragging / Campus Safety": { bureau: "Student Grievance Cell", priority: "Critical" }
};

function getDefaultDB() {
  return {
    nextSeq: 1006,
    complaints: [
      {
        ticketId: "AICTE-2026-1001",
        college: "Metro Institute of Engineering, Delhi",
        role: "Student",
        complainant: "Aman Verma",
        category: "Original Documents Withheld",
        bureau: "Student Grievance Cell",
        priority: "Critical",
        description: "College administration refused to return original Class 12 marksheet after admission cancellation.",
        status: "Under Inquiry",
        daysPending: 14,
        escalated: false,
        similarCaseCount: 0,
        timeline: [
          { time: "06 Dec 2026, 10:15 AM", actor: "Auto-Router", text: "Case registered and routed to Student Grievance Cell (SLA: 10 days)." },
          { time: "10 Dec 2026, 02:40 PM", actor: "Grievance Officer", text: "Show-cause notice issued to institution principal." }
        ]
      },
      {
        ticketId: "AICTE-2026-1002",
        college: "Metro Institute of Engineering, Delhi",
        role: "Faculty",
        complainant: "Dr. S. Kulkarni",
        category: "Fake Affiliation / Seat Violation",
        bureau: "Approval Bureau",
        priority: "Critical",
        description: "Institution admitted 95 students in B.Tech CSE against AICTE sanctioned intake of 60 seats.",
        status: "Under Inquiry",
        daysPending: 8,
        escalated: false,
        similarCaseCount: 0,
        timeline: [
          { time: "12 Dec 2026, 11:00 AM", actor: "Auto-Router", text: "Case registered and routed to Approval Bureau (SLA: 15 days)." },
          { time: "15 Dec 2026, 04:10 PM", actor: "Approval Officer", text: "Admission records requested from university affiliating cell." }
        ]
      },
      {
        ticketId: "AICTE-2026-1003",
        college: "Deccan College of Management, Pune",
        role: "Anonymous Whistleblower",
        complainant: "Anonymous",
        category: "Corruption / Document Fraud",
        bureau: "Vigilance Cell",
        priority: "Critical",
        description: "Fake faculty experience certificates submitted during annual EOA renewal.",
        status: "New",
        daysPending: 18,
        escalated: true,
        similarCaseCount: 0,
        timeline: [
          { time: "02 Dec 2026, 09:30 AM", actor: "Auto-Router", text: "Case registered and routed to Vigilance Cell (SLA: 15 days)." },
          { time: "18 Dec 2026, 09:00 AM", actor: "SLA Monitor", text: "Auto-Escalated: Exceeded 15-day SLA limit." }
        ]
      },
      {
        ticketId: "AICTE-2026-1004",
        college: "Apex Technical Campus, Jaipur",
        role: "Parent",
        complainant: "Rajesh Sharma",
        category: "Fee Refund / Extra Charges",
        bureau: "Student Grievance Cell",
        priority: "High",
        description: "Delay in refunding caution deposit after course withdrawal within AICTE deadline.",
        status: "Resolved",
        daysPending: 5,
        escalated: false,
        similarCaseCount: 0,
        timeline: [
          { time: "05 Dec 2026, 01:20 PM", actor: "Auto-Router", text: "Case registered and routed to Student Grievance Cell." },
          { time: "08 Dec 2026, 03:00 PM", actor: "Grievance Officer", text: "Directed institution to process refund within 48 hours." },
          { time: "10 Dec 2026, 11:45 AM", actor: "Grievance Officer", text: "Refund UTR verified with parent. Case closed as Resolved." }
        ]
      },
      {
        ticketId: "AICTE-2026-1005",
        college: "Metro Institute of Engineering, Delhi",
        role: "Student",
        complainant: "Neha Gupta",
        category: "Faculty / Infrastructure Deficit",
        bureau: "Regulation & Regional Office",
        priority: "Medium",
        description: "Computer lab systems are non-functional and no qualified lab instructor assigned.",
        status: "Action Taken",
        daysPending: 6,
        escalated: false,
        similarCaseCount: 0,
        timeline: [
          { time: "14 Dec 2026, 04:05 PM", actor: "Auto-Router", text: "Case registered and routed to Regulation & Regional Office." },
          { time: "17 Dec 2026, 01:15 PM", actor: "Regional Officer", text: "Surprise inspection scheduled for next week." }
        ]
      }
    ]
  };
}

let db = loadDB();

function loadDB() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const initial = getDefaultDB();
    localStorage.setItem(DB_KEY, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(raw);
}

function saveDB() {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function nowStamp() {
  return new Date().toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  });
}

function isSlaBreached(c) {
  const limit = BUREAU_SLA[c.bureau] || 15;
  return c.status !== "Resolved" && c.daysPending > limit;
}

function statusBadgeClass(status) {
  if (status === "Resolved") return "badge-resolved";
  if (status === "Action Taken") return "badge-action";
  if (status === "Under Inquiry") return "badge-inquiry";
  return "badge-new";
}

// ==================== RENDERING ====================
function renderAll() {
  renderKPIs();
  renderBureauChart();
  renderRepeatOffenders();
  renderMasterTable();
  renderBureauWorkspace();
}

function renderKPIs() {
  const total = db.complaints.length;
  const resolved = db.complaints.filter(c => c.status === "Resolved").length;
  const pending = total - resolved;
  const overdue = db.complaints.filter(isSlaBreached).length;

  document.getElementById("kpi-total").textContent = total;
  document.getElementById("kpi-pending").textContent = pending;
  document.getElementById("kpi-resolved").textContent = resolved;
  document.getElementById("kpi-overdue").textContent = overdue;
}

function renderBureauChart() {
  const container = document.getElementById("bureau-chart-list");
  const bureaus = Object.keys(BUREAU_SLA);

  container.innerHTML = bureaus.map(b => {
    const items = db.complaints.filter(c => c.bureau === b);
    const total = items.length;
    const resolved = items.filter(c => c.status === "Resolved").length;
    const pending = total - resolved;
    const overdue = items.filter(isSlaBreached).length;

    const pendingPct = total ? Math.round((pending / total) * 100) : 0;
    const resolvedPct = total ? 100 - pendingPct : 0;

    return `
      <div class="chart-row">
        <div class="chart-row-top">
          <span>${escapeHtml(b)}</span>
          <span>${pending} Active • ${resolved} Resolved ${overdue ? `• <strong style="color:#dc2626">${overdue} Overdue</strong>` : ""}</span>
        </div>
        <div class="bar-track">
          <div class="bar-pending" style="width:${pendingPct}%" title="Pending: ${pending}"></div>
          <div class="bar-resolved" style="width:${resolvedPct}%" title="Resolved: ${resolved}"></div>
        </div>
      </div>
    `;
  }).join("");
}

function renderRepeatOffenders() {
  const container = document.getElementById("repeat-offender-list");
  const counts = {};

  db.complaints.forEach(c => {
    if (!counts[c.college]) counts[c.college] = { total: 0, active: 0 };
    counts[c.college].total += 1;
    if (c.status !== "Resolved") counts[c.college].active += 1;
  });

  const flagged = Object.entries(counts)
    .filter(([, data]) => data.total >= 2)
    .sort((a, b) => b[1].total - a[1].total);

  if (flagged.length === 0) {
    container.innerHTML = `<p style="color:#64748b;font-size:13.5px;">No repeat-offender institutions flagged right now.</p>`;
    return;
  }

  container.innerHTML = flagged.map(([college, data]) => `
    <div class="offender-item">
      <div>
        <strong>${escapeHtml(college)}</strong>
        <small>${data.total} Total Complaints (${data.active} Active) — Inspection Recommended</small>
      </div>
      <span class="badge badge-breach">HIGH RISK</span>
    </div>
  `).join("");
}

function renderMasterTable() {
  const search = document.getElementById("master-search").value.trim().toLowerCase();
  const bFilter = document.getElementById("filter-bureau").value;
  const sFilter = document.getElementById("filter-status").value;
  const tbody = document.getElementById("master-tbody");

  const filtered = db.complaints.filter(c => {
    const matchText =
      c.ticketId.toLowerCase().includes(search) ||
      c.college.toLowerCase().includes(search) ||
      c.category.toLowerCase().includes(search);
    const matchBureau = bFilter === "ALL" || c.bureau === bFilter;
    const matchStatus = sFilter === "ALL" || c.status === sFilter;
    return matchText && matchBureau && matchStatus;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#64748b;">No matching complaint cases found.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(c => {
    const breach = isSlaBreached(c);
    const slaLimit = BUREAU_SLA[c.bureau] || 15;
    return `
      <tr>
        <td>
          <strong>${escapeHtml(c.ticketId)}</strong>
          ${c.similarCaseCount > 0 ? `<br><span class="badge badge-cluster">Clustered (${c.similarCaseCount + 1})</span>` : ""}
        </td>
        <td>${escapeHtml(c.college)}</td>
        <td>${escapeHtml(c.category)}</td>
        <td>${escapeHtml(c.bureau)}</td>
        <td>
          ${c.status === "Resolved"
            ? `<span class="badge badge-ontrack">Closed in ${c.daysPending}d</span>`
            : breach
              ? `<span class="badge badge-breach">${c.daysPending}d / ${slaLimit}d (BREACHED)</span>`
              : `<span class="badge badge-ontrack">${c.daysPending}d / ${slaLimit}d (On Track)</span>`
          }
        </td>
        <td><span class="badge ${statusBadgeClass(c.status)}">${escapeHtml(c.status)}</span></td>
        <td><button class="btn-sm" onclick="jumpToTracker('${c.ticketId}')">Track</button></td>
      </tr>
    `;
  }).join("");
}

function renderBureauWorkspace() {
  const selectedBureau = document.getElementById("workspace-bureau-select").value;
  const container = document.getElementById("bureau-cases-container");
  const cases = db.complaints.filter(c => c.bureau === selectedBureau);
  const allBureaus = Object.keys(BUREAU_SLA);

  if (cases.length === 0) {
    container.innerHTML = `<div class="card"><p style="color:#64748b;">No complaint cases assigned to ${escapeHtml(selectedBureau)}.</p></div>`;
    return;
  }

  container.innerHTML = cases.map(c => {
    const breach = isSlaBreached(c);
    return `
      <div class="case-card ${breach ? 'breached' : 'normal'}">
        <div class="case-top">
          <strong>${escapeHtml(c.ticketId)}</strong>
          <div>
            ${breach ? `<span class="badge badge-breach">SLA BREACHED (${c.daysPending}d)</span>` : `<span class="badge badge-ontrack">${c.daysPending}d pending</span>`}
            <span class="badge ${statusBadgeClass(c.status)}">${escapeHtml(c.status)}</span>
          </div>
        </div>

        <p style="font-size:14px;font-weight:600;color:#0f172a;">${escapeHtml(c.college)}</p>
        <p style="font-size:12.5px;color:#64748b;">Category: ${escapeHtml(c.category)} • Filed by: ${escapeHtml(c.complainant)} (${escapeHtml(c.role)})</p>
        <div class="case-desc">${escapeHtml(c.description)}</div>

        <div class="officer-controls">
          <div class="form-row">
            <label>Update Status
              <select id="st-${c.ticketId}">
                ${["New", "Under Inquiry", "Action Taken", "Resolved"].map(st =>
                  `<option value="${st}" ${c.status === st ? "selected" : ""}>${st}</option>`
                ).join("")}
              </select>
            </label>

            <label>Transfer to Another Bureau
              <select id="tr-${c.ticketId}">
                ${allBureaus.map(b =>
                  `<option value="${b}" ${c.bureau === b ? "selected" : ""}>${b}</option>`
                ).join("")}
              </select>
            </label>
          </div>

          <input type="text" id="rm-${c.ticketId}" placeholder="Add officer inquiry remark (required for log)..." />
          <button class="btn-primary" onclick="officerUpdateCase('${c.ticketId}')">Save Update / Transfer</button>
        </div>
      </div>
    `;
  }).join("");
}

// ==================== ACTIONS ====================
window.officerUpdateCase = function (ticketId) {
  const c = db.complaints.find(item => item.ticketId === ticketId);
  if (!c) return;

  const newStatus = document.getElementById("st-" + ticketId).value;
  const newBureau = document.getElementById("tr-" + ticketId).value;
  const remark = document.getElementById("rm-" + ticketId).value.trim();

  const oldBureau = c.bureau;
  const oldStatus = c.status;

  c.status = newStatus;
  c.bureau = newBureau;

  const actions = [];
  if (oldBureau !== newBureau) actions.push(`Transferred from ${oldBureau} to ${newBureau}`);
  if (oldStatus !== newStatus) actions.push(`Status changed from ${oldStatus} to ${newStatus}`);
  if (remark) actions.push(`Remark: "${remark}"`);

  if (actions.length === 0) {
    actions.push("Officer reviewed case file.");
  }

  c.timeline.push({
    time: nowStamp(),
    actor: oldBureau + " Officer",
    text: actions.join(" | ")
  });

  saveDB();
  renderAll();
};

window.jumpToTracker = function (ticketId) {
  switchTab("track");
  document.getElementById("track-ticket-input").value = ticketId;
  renderTrackerResult(ticketId);
};

window.quickTrack = function (ticketId) {
  document.getElementById("track-ticket-input").value = ticketId;
  renderTrackerResult(ticketId);
};

function renderTrackerResult(ticketId) {
  const area = document.getElementById("track-result-area");
  const cleanId = ticketId.trim().toUpperCase();
  const c = db.complaints.find(item => item.ticketId.toUpperCase() === cleanId);

  area.classList.remove("hidden");

  if (!c) {
    area.innerHTML = `<div class="msg-box msg-error">No complaint record found for Ticket ID <strong>${escapeHtml(cleanId)}</strong>.</div>`;
    return;
  }

  const breach = isSlaBreached(c);
  const slaLimit = BUREAU_SLA[c.bureau] || 15;

  area.innerHTML = `
    <div class="track-summary">
      <div class="case-top">
        <h4 style="font-size:17px;">${escapeHtml(c.ticketId)}</h4>
        <div>
          <span class="badge ${statusBadgeClass(c.status)}">${escapeHtml(c.status)}</span>
          ${breach ? `<span class="badge badge-breach">SLA BREACHED</span>` : ""}
          ${c.escalated ? `<span class="badge badge-high">ESCALATED</span>` : ""}
        </div>
      </div>

      <div class="track-meta-grid">
        <div><strong>Institution:</strong><br>${escapeHtml(c.college)}</div>
        <div><strong>Assigned Bureau:</strong><br>${escapeHtml(c.bureau)}</div>
        <div><strong>Category:</strong><br>${escapeHtml(c.category)}</div>
        <div><strong>Pending Time:</strong><br>${c.daysPending} days (SLA: ${slaLimit} days)</div>
      </div>

      <p style="font-size:13.5px;color:#334155;"><strong>Summary:</strong> ${escapeHtml(c.description)}</p>

      ${breach && !c.escalated ? `
        <button class="btn-danger" style="margin-top:12px;" onclick="escalateCase('${c.ticketId}')">
          Escalate Overdue Case to AICTE Chairman Cell
        </button>
      ` : ""}

      <h4 style="margin-top:18px;font-size:15px;">Case Action Timeline</h4>
      <div class="timeline">
        ${c.timeline.map(step => `
          <div class="timeline-item">
            <small>${escapeHtml(step.time)} • <strong>${escapeHtml(step.actor)}</strong></small>
            <p>${escapeHtml(step.text)}</p>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

window.escalateCase = function (ticketId) {
  const c = db.complaints.find(item => item.ticketId === ticketId);
  if (!c) return;
  c.escalated = true;
  c.timeline.push({
    time: nowStamp(),
    actor: "Escalation Desk",
    text: "Overdue case escalated to AICTE Chairman Monitoring Cell for immediate intervention."
  });
  saveDB();
  renderAll();
  renderTrackerResult(ticketId);
};

function exportCSV() {
  const headers = ["Ticket ID", "Institution", "Category", "Bureau", "Priority", "Status", "Days Pending"];
  const rows = db.complaints.map(c => [
    c.ticketId,
    `"${c.college.replace(/"/g, '""')}"`,
    `"${c.category.replace(/"/g, '""')}"`,
    `"${c.bureau.replace(/"/g, '""')}"`,
    c.priority,
    c.status,
    c.daysPending
  ].join(","));

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "aicte_complaints_report.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function switchTab(tabName) {
  document.querySelectorAll(".nav-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.tab === tabName);
  });
  document.querySelectorAll(".tab-section").forEach(s => {
    s.classList.toggle("active", s.id === "tab-" + tabName);
  });
}

function updateAutoRoutePreview() {
  const cat = document.getElementById("inp-category").value;
  const info = CATEGORY_ROUTING[cat] || { bureau: "Student Grievance Cell", priority: "Medium" };
  document.getElementById("route-preview-bureau").textContent = info.bureau;
  document.getElementById("route-preview-priority").textContent = "Priority: " + info.priority;
}

// ==================== EVENTS ====================
document.addEventListener("DOMContentLoaded", () => {
  renderAll();
  updateAutoRoutePreview();

  // Tab buttons
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Master filters
  document.getElementById("master-search").addEventListener("input", renderMasterTable);
  document.getElementById("filter-bureau").addEventListener("change", renderMasterTable);
  document.getElementById("filter-status").addEventListener("change", renderMasterTable);
  document.getElementById("btn-export-csv").addEventListener("click", exportCSV);

  // Bureau workspace filter
  document.getElementById("workspace-bureau-select").addEventListener("change", renderBureauWorkspace);

  // Auto-routing live preview
  document.getElementById("inp-category").addEventListener("change", updateAutoRoutePreview);

  // Submit new complaint
  document.getElementById("complaint-form").addEventListener("submit", e => {
    e.preventDefault();
    const college = document.getElementById("inp-college").value;
    const role = document.getElementById("inp-role").value;
    const name = document.getElementById("inp-name").value.trim();
    const category = document.getElementById("inp-category").value;
    const description = document.getElementById("inp-desc").value.trim();

    const route = CATEGORY_ROUTING[category] || { bureau: "Student Grievance Cell", priority: "Medium" };
    const ticketId = `AICTE-2026-${db.nextSeq++}`;

    // Check similar open complaints for same college & category
    const similarOpen = db.complaints.filter(
      c => c.college === college && c.category === category && c.status !== "Resolved"
    ).length;

    const newCase = {
      ticketId,
      college,
      role,
      complainant: name,
      category,
      bureau: route.bureau,
      priority: route.priority,
      description,
      status: "New",
      daysPending: 0,
      escalated: false,
      similarCaseCount: similarOpen,
      timeline: [
        {
          time: nowStamp(),
          actor: "Auto-Router",
          text: `Ticket generated and auto-routed to ${route.bureau} (SLA: ${BUREAU_SLA[route.bureau]} days).${similarOpen ? " Flagged as similar to an existing open complaint." : ""}`
        }
      ]
    };

    db.complaints.unshift(newCase);
    saveDB();
    renderAll();

    const msg = document.getElementById("file-msg-box");
    msg.className = "msg-box msg-success";
    msg.innerHTML = `
      <strong>Complaint Registered Successfully!</strong><br>
      Ticket ID: <strong>${ticketId}</strong> • Auto-Routed to: <strong>${route.bureau}</strong>
      ${similarOpen ? `<br><span style="color:#9d174d;">Note: ${similarOpen} similar open complaint already exists for this college — linked in cluster for faster action.</span>` : ""}
      <div style="margin-top:10px;">
        <button type="button" class="btn-primary" onclick="jumpToTracker('${ticketId}')">Track This Ticket Now</button>
      </div>
    `;

    e.target.reset();
    updateAutoRoutePreview();
  });

  // Track complaint form
  document.getElementById("track-form").addEventListener("submit", e => {
    e.preventDefault();
    renderTrackerResult(document.getElementById("track-ticket-input").value);
  });

  // Reset demo DB
  document.getElementById("btn-reset-db").addEventListener("click", () => {
    localStorage.removeItem(DB_KEY);
    db = loadDB();
    document.getElementById("file-msg-box").classList.add("hidden");
    document.getElementById("track-result-area").classList.add("hidden");
    renderAll();
  });
});