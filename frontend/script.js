
const API_URL = "http://127.0.0.1:5000";

// Load maintenance requests
async function loadRequests() {
  const table = document.getElementById("requestsTable");
  const filter = document.getElementById("statusFilter").value;

  table.innerHTML = `
        <tr><td colspan="5">Loading requests...</td></tr>
    `;

  try {
    let url = `${API_URL}/requests`;

    if (filter) {
      url += `?status=${encodeURIComponent(filter)}`;
    }

    const response = await fetch(url);
    const requests = await response.json();

    if (!response.ok) {
      throw new Error(requests.error || "Unable to load requests");
    }

    displayRequests(requests);
    updateStatistics(requests);

  } catch (error) {
    table.innerHTML = `
            <tr>
                <td colspan="5">Unable to connect to server.</td>
            </tr>
        `;
    console.error(error);
  }
}

// Display requests in table
function displayRequests(requests) {
  const table = document.getElementById("requestsTable");

  if (requests.length === 0) {
    table.innerHTML = `
            <tr>
                <td colspan="5">No maintenance requests found.</td>
            </tr>
        `;
    return;
  }

  table.innerHTML = requests.map(item => `
        <tr>
            <td>${item.request_id}</td>
            <td>${escapeHTML(item.location)}</td>
            <td>${escapeHTML(item.description)}</td>
            <td>
                <span class="status ${item.status}">
                    ${formatStatus(item.status)}
                </span>
            </td>
            <td>
                <button class="action-btn"
                    onclick="updateStatus(${item.request_id})">
                    Update
                </button>
            </td>
        </tr>
    `).join("");
}

// Prevent HTML injection in displayed text
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// Format status text
function formatStatus(status) {
  const names = {
    open: "Open",
    in_progress: "In Progress",
    resolved: "Resolved"
  };

  return names[status] || status;
}

// Update dashboard statistics
async function updateStatistics() {
  try {
    const response = await fetch(`${API_URL}/requests`);
    const requests = await response.json();

    if (!response.ok) {
      throw new Error("Unable to load statistics");
    }

    document.getElementById("totalRequests").textContent =
      requests.length;

    document.getElementById("openRequests").textContent =
      requests.filter(item => item.status === "open").length;

    document.getElementById("progressRequests").textContent =
      requests.filter(item => item.status === "in_progress").length;

    document.getElementById("resolvedRequests").textContent =
      requests.filter(item => item.status === "resolved").length;

  } catch (error) {
    console.error(error);
  }
}

// Create new maintenance request
document.getElementById("requestForm").addEventListener("submit",
  async function (event) {
    event.preventDefault();

    const location = document.getElementById("location").value.trim();
    const description = document.getElementById("description").value.trim();
    const message = document.getElementById("formMessage");

    try {
      const response = await fetch(`${API_URL}/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          location: location,
          description: description
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Request submission failed");
      }

      message.textContent = "Maintenance request submitted successfully!";
      message.style.color = "green";

      this.reset();

      loadRequests();

    } catch (error) {
      message.textContent = error.message;
      message.style.color = "red";
    }
  }
);

// Update request status
async function updateStatus(requestId) {
  const status = prompt(
    "Enter status: open, in_progress, or resolved"
  );

  if (status === null) return;

  const validStatuses = ["open", "in_progress", "resolved"];

  if (!validStatuses.includes(status.trim())) {
    alert("Invalid status. Please enter a valid status.");
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/requests/${requestId}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          status: status.trim()
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Status update failed");
    }

    alert("Status updated successfully!");
    loadRequests();

  } catch (error) {
    alert(error.message);
  }
}

// Filter requests by status
document.getElementById("statusFilter").addEventListener(
  "change", loadRequests
);

// Scroll to request form
function showRequestForm() {
  document.getElementById("new-request").scrollIntoView({
    behavior: "smooth"
  });
}

// Load dashboard when page opens
document.addEventListener("DOMContentLoaded", loadRequests);
