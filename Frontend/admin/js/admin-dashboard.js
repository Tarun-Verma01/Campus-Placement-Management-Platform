// Backend API address
const API_URL = "https://placementhub-api-crl7.onrender.com/api";

// Store data received from MongoDB
let students = [];
let jobs = [];

// Allowed application statuses
const APPLICATION_STATUSES = [
    "Applied",
    "Shortlisted",
    "Selected",
    "Rejected"
];


// ==========================================
// 1. GET ADMIN TOKEN
// ==========================================

function getAdminToken() {
    return localStorage.getItem("adminToken");
}


// ==========================================
// 2. DASHBOARD STATISTICS
// ==========================================

async function showStats() {
    try {
        // Fetch all jobs
        const jobResponse = await fetch(API_URL + "/jobs");

        if (!jobResponse.ok) {
            throw new Error("Could not load jobs.");
        }

        const allJobs = await jobResponse.json();

        // Fetch all applications using admin token
        const applicationResponse = await fetch(
            API_URL + "/applications",
            {
                headers: {
                    Authorization: "Bearer " + getAdminToken()
                }
            }
        );

        if (!applicationResponse.ok) {
            throw new Error("Could not load applications.");
        }

        const applications = await applicationResponse.json();

        // Count unique companies
        const companies = [];

        allJobs.forEach(function (job) {
            if (!companies.includes(job.company)) {
                companies.push(job.company);
            }
        });

        // Prepare dashboard statistics
        const statistics = [
            {
                label: "Registered Students",
                value: students.length,
                caption: "Total accounts",
                iconClass: "stat-icon--students",
                icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
            },
            {
                label: "Jobs Posted",
                value: allJobs.length,
                caption: "Active listings",
                iconClass: "stat-icon--jobs",
                icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`
            },
            {
                label: "Companies",
                value: companies.length,
                caption: "Hiring partners",
                iconClass: "stat-icon--companies",
                icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9v.01"/><path d="M9 12v.01"/><path d="M9 15v.01"/><path d="M9 18v.01"/></svg>`
            },
            {
                label: "Applications",
                value: applications.length,
                caption: "Total submissions",
                iconClass: "stat-icon--applications",
                icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>`
            }
        ];

        // Display statistics
        const statsRow = document.getElementById("statsRow");

        statsRow.innerHTML = statistics.map(function (stat) {
            return `
                <div class="stat-card">
                    <div class="stat-top">
                        <h4>${stat.label}</h4>
                        <span class="stat-icon ${stat.iconClass}" aria-hidden="true">${stat.icon}</span>
                    </div>
                    <div class="stat-bottom">
                        <p>${stat.value}</p>
                        <span class="stat-caption">${stat.caption}</span>
                    </div>
                </div>
            `;
        }).join("");

        // Display application table
        showApplications(applications);

    } catch (error) {
        console.error("Dashboard statistics error:", error);

        alert(
            "Could not load dashboard statistics: " +
            error.message
        );
    }
}


// ==========================================
// 3. APPLICATION MANAGEMENT
// ==========================================

function renderApplicationStatusBadge(cell, status) {
    const label = status || "—";
    const statusMap = {
        Applied: "badge-applied",
        Shortlisted: "badge-shortlisted",
        Selected: "badge-selected",
        Rejected: "badge-rejected"
    };

    const badge = document.createElement("span");
    badge.className = "badge " + (statusMap[label] || "badge-neutral");
    badge.textContent = label;

    cell.replaceChildren(badge);
}


function updateSectionCount(elementId, count) {
    const countElement = document.getElementById(elementId);

    if (!countElement) {
        return;
    }

    countElement.textContent = count;
    countElement.style.display = "inline-flex";
}


function showApplications(applications) {
    const tableBody = document.getElementById("applicationsBody");
    const emptyMessage = document.getElementById("applicationsEmpty");
    const errorMessage = document.getElementById("applicationsError");

    tableBody.replaceChildren();
    errorMessage.style.display = "none";
    updateSectionCount("applicationsCount", applications.length);

    applications.forEach(function (application) {
        const row = document.createElement("tr");

        // Display application information
        const columns = [
            { value: application.studentEmail, className: "cell-email" },
            { value: application.company, className: "cell-primary" },
            { value: application.role, className: "" },
            { value: formatApplicationDate(application.appliedAt), className: "cell-num" }
        ];

        columns.forEach(function (column) {
            const cell = document.createElement("td");
            if (column.className) {
                cell.className = column.className;
            }
            cell.textContent = column.value || "—";
            row.appendChild(cell);
        });

        // Display current status
        const statusCell = document.createElement("td");
        statusCell.className = "application-current-status";
        renderApplicationStatusBadge(statusCell, application.status);

        row.appendChild(statusCell);

        // Create status dropdown
        const actionCell = document.createElement("td");
        const actionWrap = document.createElement("div");
        actionWrap.className = "application-actions";

        const statusDropdown = document.createElement("select");

        statusDropdown.className = "application-status";

        APPLICATION_STATUSES.forEach(function (status) {
            const option = document.createElement("option");

            option.value = status;
            option.textContent = status;

            statusDropdown.appendChild(option);
        });

        statusDropdown.value = APPLICATION_STATUSES.includes(
            application.status
        ) ? application.status : "Applied";

        // Create update button
        const updateButton = document.createElement("button");

        updateButton.type = "button";
        updateButton.className = "btn btn-small";
        updateButton.textContent = "Update";
        updateButton.dataset.applicationId = application._id || "";
        updateButton.disabled = !application._id;

        actionWrap.appendChild(statusDropdown);
        actionWrap.appendChild(updateButton);
        actionCell.appendChild(actionWrap);

        row.appendChild(actionCell);
        tableBody.appendChild(row);
    });

    emptyMessage.style.display =
        applications.length === 0 ? "block" : "none";
}


// Format application date
function formatApplicationDate(value) {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString();
}


// Display application errors
function showApplicationsError(message) {
    const errorElement = document.getElementById("applicationsError");

    errorElement.textContent =
        "Could not load applications: " + message;

    errorElement.style.display = "block";
}


// Update application status
async function updateApplicationStatus(button) {
    const row = button.closest("tr");

    const dropdown = row.querySelector(".application-status");
    const statusCell = row.querySelector(".application-current-status");

    const applicationId = button.dataset.applicationId;
    const selectedStatus = dropdown.value;

    button.disabled = true;

    try {
        const response = await fetch(
            API_URL + "/applications/" + applicationId,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + getAdminToken()
                },

                body: JSON.stringify({
                    status: selectedStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Could not update application."
            );
        }

        // Update the table after server confirmation
        renderApplicationStatusBadge(statusCell, data.status);

    } catch (error) {
        alert(
            "Could not update application status: " +
            error.message
        );
    } finally {
        button.disabled = false;
    }
}


// ==========================================
// 4. JOB MANAGEMENT
// ==========================================

// Fetch all jobs
async function loadJobs() {
    const tableBody = document.getElementById("jobsBody");
    const emptyMessage = document.getElementById("jobsEmpty");
    const errorElement = document.getElementById("jobsError");

    errorElement.style.display = "none";

    try {
        const response = await fetch(API_URL + "/jobs");

        if (!response.ok) {
            throw new Error("Could not load jobs.");
        }

        jobs = await response.json();

        if (!Array.isArray(jobs)) {
            throw new Error("Invalid job data.");
        }

        showJobs();

    } catch (error) {
        console.error("Job loading error:", error);

        tableBody.replaceChildren();
        emptyMessage.style.display = "none";

        errorElement.textContent =
            "Could not load jobs: " + error.message;

        errorElement.style.display = "block";
    }
}


// Display jobs in the table
function showJobs() {
    const tableBody = document.getElementById("jobsBody");
    const emptyMessage = document.getElementById("jobsEmpty");

    tableBody.replaceChildren();
    updateSectionCount("jobsCount", jobs.length);

    jobs.forEach(function (job) {
        const row = document.createElement("tr");

        const companyCell = document.createElement("td");
        companyCell.className = "cell-primary";
        companyCell.textContent = job.company ?? "—";
        row.appendChild(companyCell);

        const roleCell = document.createElement("td");
        roleCell.textContent = job.role ?? "—";
        row.appendChild(roleCell);

        const locationCell = document.createElement("td");
        locationCell.textContent = job.location ?? "—";
        row.appendChild(locationCell);

        const salaryCell = document.createElement("td");
        salaryCell.className = "cell-num";
        salaryCell.textContent = job.salary ?? "—";
        row.appendChild(salaryCell);

        const cgpaCell = document.createElement("td");
        cgpaCell.className = "cell-num";
        cgpaCell.textContent = job.minCGPA ?? "—";
        row.appendChild(cgpaCell);

        const branchesCell = document.createElement("td");
        if (Array.isArray(job.branches) && job.branches.length > 0) {
            const tagList = document.createElement("div");
            tagList.className = "tag-list";

            job.branches.forEach(function (branch) {
                const tag = document.createElement("span");
                tag.className = "tag";
                tag.textContent = branch;
                tagList.appendChild(tag);
            });

            branchesCell.appendChild(tagList);
        } else {
            branchesCell.textContent = "—";
        }
        row.appendChild(branchesCell);

        const deadlineCell = document.createElement("td");
        deadlineCell.className = "cell-num";
        deadlineCell.textContent = formatJobDate(job.deadline);
        row.appendChild(deadlineCell);

        // Edit button
        const actionCell = document.createElement("td");
        actionCell.className = "actions";

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "btn btn-outline btn-small";
        editButton.textContent = "Edit";
        editButton.dataset.editJobId = job._id || "";

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className =
            "btn btn-danger btn-small job-delete-btn";

        deleteButton.textContent = "Delete";
        deleteButton.dataset.deleteJobId = job._id || "";

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        tableBody.appendChild(row);
    });

    emptyMessage.style.display =
        jobs.length === 0 ? "block" : "none";
}


// Format job deadline
function formatJobDate(value) {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString();
}


// Display a message below the job form
function showJobFormMessage(message, isError) {
    const messageElement = document.getElementById("jobFormMessage");

    messageElement.textContent = message;

    messageElement.className = isError
        ? "form-message form-message-error"
        : "form-message form-message-success";

    messageElement.style.display = "block";
}


// Reset job form
function resetJobForm() {
    document.getElementById("jobForm").reset();
    document.getElementById("jobId").value = "";

    document.getElementById("jobFormTitle").textContent = "Add New Job";
    document.getElementById("saveJobBtn").textContent = "Add Job";

    document.getElementById("cancelJobEditBtn").style.display = "none";
    document.getElementById("jobFormMessage").style.display = "none";
}


// Load existing job details into the form
function editJob(jobId) {
    const job = jobs.find(function (item) {
        return item._id === jobId;
    });

    if (!job) {
        return;
    }

    document.getElementById("jobId").value = job._id;
    document.getElementById("jobCompany").value = job.company || "";
    document.getElementById("jobRole").value = job.role || "";
    document.getElementById("jobLocation").value = job.location || "";
    document.getElementById("jobSalary").value = job.salary || "";

    document.getElementById("jobMinCGPA").value =
        job.minCGPA ?? "";

    document.getElementById("jobDeadline").value = job.deadline
        ? new Date(job.deadline).toISOString().slice(0, 10)
        : "";

    document.getElementById("jobBranches").value =
        Array.isArray(job.branches)
            ? job.branches.join(", ")
            : "";

    document.getElementById("jobSkills").value =
        Array.isArray(job.requiredSkills)
            ? job.requiredSkills.join(", ")
            : "";

    document.getElementById("jobFormTitle").textContent = "Edit Job";
    document.getElementById("saveJobBtn").textContent = "Save Changes";

    document.getElementById("cancelJobEditBtn").style.display =
        "inline-block";

    document.getElementById("jobFormMessage").style.display = "none";

    const jobView = document.getElementById("jobManagement");
    if (jobView && jobView.hidden) {
        switchDashboardView("jobManagement");
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Add a new job or update an existing job
async function saveJob(event) {
    event.preventDefault();

    const token = getAdminToken();
    const jobId = document.getElementById("jobId").value;

    // Collect values from the form
    const job = {
        company: document.getElementById("jobCompany").value.trim(),
        role: document.getElementById("jobRole").value.trim(),
        location: document.getElementById("jobLocation").value.trim(),
        salary: document.getElementById("jobSalary").value.trim(),

        minCGPA: Number(
            document.getElementById("jobMinCGPA").value
        ),

        deadline: document.getElementById("jobDeadline").value,

        branches: document.getElementById("jobBranches").value
            .split(",")
            .map(function (branch) {
                return branch.trim();
            })
            .filter(Boolean),

        requiredSkills: document.getElementById("jobSkills").value
            .split(",")
            .map(function (skill) {
                return skill.trim();
            })
            .filter(Boolean)
    };

    if (job.branches.length === 0) {
        showJobFormMessage(
            "Enter at least one eligible branch.",
            true
        );

        return;
    }

    const saveButton = document.getElementById("saveJobBtn");
    saveButton.disabled = true;

    try {
        let url = API_URL + "/jobs";
        let method = "POST";

        // If jobId exists, update that job instead
        if (jobId) {
            url = API_URL + "/jobs/" + jobId;
            method = "PUT";
        }

        const response = await fetch(url, {
            method: method,

            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + token
            },

            body: JSON.stringify(job)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not save job.");
        }

        showJobFormMessage(
            jobId
                ? "Job updated successfully."
                : "Job added successfully.",
            false
        );

        resetJobForm();

        await loadJobs();
        await showStats();

    } catch (error) {
        showJobFormMessage(error.message, true);

    } finally {
        saveButton.disabled = false;
    }
}


// Delete a job
async function deleteJob(jobId) {
    const job = jobs.find(function (item) {
        return item._id === jobId;
    });

    if (!job) {
        return;
    }

    const confirmed = confirm(
        "Delete the job at " +
        job.company +
        " for " +
        job.role +
        "?"
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            API_URL + "/jobs/" + jobId,
            {
                method: "DELETE",

                headers: {
                    Authorization: "Bearer " + getAdminToken()
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not delete job.");
        }

        await loadJobs();
        await showStats();

        showJobFormMessage("Job deleted successfully.", false);

    } catch (error) {
        showJobFormMessage(error.message, true);
    }
}


// ==========================================
// 5. STUDENT MANAGEMENT
// ==========================================

// Fetch all students from the backend
async function loadStudents() {
    try {
        const response = await fetch(API_URL + "/students", {
            headers: {
                Authorization: "Bearer " + getAdminToken()
            }
        });

        if (!response.ok) {
            throw new Error("Could not load students.");
        }

        students = await response.json();

        if (!Array.isArray(students)) {
            throw new Error("Invalid student data.");
        }

        showStudents();
        showBranchTable();

    } catch (error) {
        console.error("Student loading error:", error);

        alert("Could not load students: " + error.message);

        throw error;
    }
}


// Check whether a student is blocked
function isBlocked(student) {
    return student.blocked === true;
}


// Display all students
function showStudents() {
    const tableBody = document.getElementById("studentsBody");
    const emptyMessage = document.getElementById("studentsEmpty");

    tableBody.replaceChildren();
    updateSectionCount("studentsCount", students.length);

    students.forEach(function (student) {
        const row = document.createElement("tr");
        const blocked = isBlocked(student);

        if (blocked) {
            row.className = "row-blocked";
        }

        const columns = [
            { value: student.name, className: "cell-primary" },
            { value: student.email, className: "cell-email" },
            { value: student.branch, className: "" },
            { value: student.cgpa, className: "cell-num" }
        ];

        columns.forEach(function (column) {
            const cell = document.createElement("td");
            if (column.className) {
                cell.className = column.className;
            }
            cell.textContent = column.value ?? "—";

            row.appendChild(cell);
        });

        // Show student account status
        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.className = blocked
            ? "badge badge-blocked"
            : "badge badge-active";

        statusBadge.textContent = blocked ? "Blocked" : "Active";

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        // Create block/unblock button
        const actionCell = document.createElement("td");
        actionCell.className = "actions";

        const button = document.createElement("button");

        button.type = "button";

        button.className = blocked
            ? "btn btn-unblock btn-small"
            : "btn btn-danger btn-small";

        button.textContent = blocked ? "Unblock" : "Block";
        button.dataset.studentId = student._id;

        actionCell.appendChild(button);
        row.appendChild(actionCell);

        tableBody.appendChild(row);
    });

    emptyMessage.style.display =
        students.length === 0 ? "block" : "none";
}


// Block or unblock a student
async function toggleBlock(studentId) {
    const student = students.find(function (item) {
        return item._id === studentId;
    });

    if (!student) {
        return;
    }

    // Reverse the current blocked status
    const newBlockedStatus = !isBlocked(student);

    try {
        const response = await fetch(
            API_URL + "/students/" + studentId + "/block",
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + getAdminToken()
                },

                body: JSON.stringify({
                    blocked: newBlockedStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Could not update student status."
            );
        }

        // Replace the old student data with the updated data
        students = students.map(function (item) {
            if (item._id === studentId) {
                return data.student;
            }

            return item;
        });

        showStudents();

    } catch (error) {
        alert("Could not update student status: " + error.message);
    }
}


// ==========================================
// 6. BRANCH DISTRIBUTION
// ==========================================

function showBranchTable() {
    const tableBody = document.getElementById("branchBody");
    const emptyMessage = document.getElementById("branchEmpty");

    // Count students in each branch
    const branchCounts = {};

    students.forEach(function (student) {
        const branch = student.branch || "Not set";

        if (branchCounts[branch] === undefined) {
            branchCounts[branch] = 0;
        }

        branchCounts[branch]++;
    });

    const branches = Object.keys(branchCounts).sort();

    tableBody.replaceChildren();

    branches.forEach(function (branch) {
        const count = branchCounts[branch];

        const percentage = students.length > 0
            ? Math.round((count / students.length) * 100)
            : 0;

        const row = document.createElement("tr");

        const branchCell = document.createElement("td");
        branchCell.className = "cell-primary";
        branchCell.textContent = branch;

        const countCell = document.createElement("td");
        countCell.className = "cell-num";
        countCell.textContent = count;

        const percentageCell = document.createElement("td");

        const shareWrap = document.createElement("div");
        shareWrap.className = "branch-share";

        const pctText = document.createElement("span");
        pctText.className = "branch-pct";
        pctText.textContent = percentage + "%";

        // Create percentage bar
        const barTrack = document.createElement("div");
        barTrack.className = "bar-track";

        const barFill = document.createElement("span");
        barFill.className = "bar-fill";
        barFill.style.width = percentage + "%";

        barTrack.appendChild(barFill);
        shareWrap.appendChild(pctText);
        shareWrap.appendChild(barTrack);
        percentageCell.appendChild(shareWrap);

        row.appendChild(branchCell);
        row.appendChild(countCell);
        row.appendChild(percentageCell);

        tableBody.appendChild(row);
    });

    emptyMessage.style.display =
        branches.length === 0 ? "block" : "none";
}


// ==========================================
// 7. NAVIGATION & VIEW SWITCHING
// ==========================================

function switchDashboardView(viewId) {
    const views = Array.from(
        document.querySelectorAll(".dashboard-view[data-view]")
    );
    const navLinks = Array.from(
        document.querySelectorAll(".nav-link[data-section]")
    );

    if (views.length === 0) {
        return;
    }

    const hasTarget = views.some(function (view) {
        return view.dataset.view === viewId;
    });
    const activeViewId = hasTarget ? viewId : "overview";

    views.forEach(function (view) {
        const isActive = view.dataset.view === activeViewId;
        view.hidden = !isActive;
        view.classList.toggle("is-active", isActive);
    });

    let activeLink = null;

    navLinks.forEach(function (link) {
        const isMatch = link.dataset.section === activeViewId;
        link.classList.toggle("active", isMatch);

        if (isMatch) {
            link.setAttribute("aria-current", "page");
            activeLink = link;
        } else {
            link.removeAttribute("aria-current");
        }
    });

    if (activeLink) {
        const title = activeLink.dataset.title || "Admin Dashboard";
        const topbarTitle = document.getElementById("topbarTitle");
        const topbarCrumb = document.getElementById("topbarSectionCrumb");

        if (topbarTitle) {
            topbarTitle.textContent = title;
        }

        if (topbarCrumb) {
            topbarCrumb.textContent = title;
        }
    }

    window.scrollTo(0, 0);
}


function setupNavigationUI(currentAdmin) {
    const adminEmail = currentAdmin && currentAdmin.email
        ? currentAdmin.email
        : "Admin Portal";

    const topbarEmail = document.getElementById("adminEmail");
    const sidebarEmail = document.getElementById("sidebarAdminEmail");

    if (topbarEmail) {
        topbarEmail.textContent = adminEmail;
    }

    if (sidebarEmail) {
        sidebarEmail.textContent = adminEmail;
    }

    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebarBackdrop");
    const openBtn = document.getElementById("sidebarOpenBtn");
    const closeBtn = document.getElementById("sidebarCloseBtn");
    const navLinks = Array.from(
        document.querySelectorAll(".nav-link[data-section]")
    );

    function setDrawerOpen(isOpen) {
        if (!sidebar || !backdrop) {
            return;
        }

        sidebar.classList.toggle("open", isOpen);
        backdrop.classList.toggle("visible", isOpen);

        if (openBtn) {
            openBtn.setAttribute("aria-expanded", String(isOpen));
        }
    }

    if (openBtn) {
        openBtn.addEventListener("click", function () {
            setDrawerOpen(true);
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", function () {
            setDrawerOpen(false);
        });
    }

    if (backdrop) {
        backdrop.addEventListener("click", function () {
            setDrawerOpen(false);
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && sidebar && sidebar.classList.contains("open")) {
            setDrawerOpen(false);
        }
    });

    navLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            switchDashboardView(link.dataset.section);
            setDrawerOpen(false);
        });
    });

    switchDashboardView("overview");
}


// ==========================================
// 8. START DASHBOARD
// ==========================================

async function initDashboard() {
    // Check whether the admin is logged in
    const currentAdmin = adminAuthGuard();

    if (!currentAdmin) {
        return;
    }

    setupNavigationUI(currentAdmin);

    try {
        await loadStudents();
        await loadJobs();
        await showStats();

    } catch (error) {
        console.error("Dashboard initialization failed:", error);
    }
}


// Start the dashboard
initDashboard();


// ==========================================
// 8. BUTTON EVENT LISTENERS
// ==========================================

// Handle student block/unblock buttons
document.getElementById("studentsBody").addEventListener(
    "click",
    function (event) {
        const button = event.target.closest("button[data-student-id]");

        if (button) {
            toggleBlock(button.dataset.studentId);
        }
    }
);


// Handle application status update buttons
document.getElementById("applicationsBody").addEventListener(
    "click",
    function (event) {
        const button = event.target.closest(
            "button[data-application-id]"
        );

        if (button) {
            updateApplicationStatus(button);
        }
    }
);


// Handle job form submission and job buttons
document.getElementById("jobForm").addEventListener(
    "submit",
    saveJob
);

document.getElementById("cancelJobEditBtn").addEventListener(
    "click",
    resetJobForm
);

document.getElementById("jobsBody").addEventListener(
    "click",
    function (event) {
        const editButton = event.target.closest(
            "button[data-edit-job-id]"
        );

        const deleteButton = event.target.closest(
            "button[data-delete-job-id]"
        );

        if (editButton) {
            editJob(editButton.dataset.editJobId);
        }

        if (deleteButton) {
            deleteJob(deleteButton.dataset.deleteJobId);
        }
    }
);