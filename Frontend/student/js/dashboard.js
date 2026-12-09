const currentStudent = authGuard();

const API_URL = "https://placementhub-api-crl7.onrender.com/api";

async function loadDashboard() {
    if (!currentStudent) {
        return;
    }

    const welcomeEl = document.getElementById("welcome");
    const emailEl = document.getElementById("studentEmail");

    if (welcomeEl && currentStudent.name) {
        welcomeEl.textContent = "Welcome back, " + currentStudent.name;
    }

    if (emailEl && currentStudent.email) {
        emailEl.textContent = currentStudent.email;
    }

    try {
        // Fetch jobs and applications from MongoDB API
        const [jobsResponse, applicationsResponse] = await Promise.all([
            fetch(API_URL + "/jobs"),
            fetch(API_URL + "/applications", {
                headers: {
                    "Authorization": "Bearer " + localStorage.getItem("studentToken")
                }
            })
        ]);

        if (!jobsResponse.ok || !applicationsResponse.ok) {
            throw new Error("Could not load dashboard data.");
        }

        const allJobs = await jobsResponse.json();
        const allApplications = await applicationsResponse.json();

        // Keep only this student's applications
        const myApplications = allApplications.filter(function (application) {
            return application.studentEmail === currentStudent.email;
        });

        // ---------- Application statistics ----------

        const totalApplications = myApplications.length;

        const shortlistedCount = myApplications.filter(function (application) {
            return application.status === "Shortlisted";
        }).length;

        const interviewCount = myApplications.filter(function (application) {
            return application.status === "Interview";
        }).length;

        const selectedCount = myApplications.filter(function (application) {
            return application.status === "Selected";
        }).length;

        const statsRow = document.getElementById("statsRow");

        const statCards = [
            {
                label: "Total Applications",
                value: totalApplications,
                caption: "Submitted drives",
                iconClass: "stat-icon--indigo",
                icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>`
            },
            {
                label: "Shortlisted",
                value: shortlistedCount,
                caption: "In screening",
                iconClass: "stat-icon--amber",
                icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
            },
            {
                label: "Interview",
                value: interviewCount,
                caption: "Interview stage",
                iconClass: "stat-icon--blue",
                icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`
            },
            {
                label: "Selected",
                value: selectedCount,
                caption: "Offers received",
                iconClass: "stat-icon--emerald",
                icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`
            }
        ];

        statsRow.innerHTML = statCards.map(function (stat) {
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

        // ---------- Placement eligibility ----------

        function isEligible(student, job) {
            const branchEligible = Array.isArray(job.branches) &&
                job.branches.includes(student.branch);

            const cgpaEligible = Number(student.cgpa) >= Number(job.minCGPA);

            return branchEligible && cgpaEligible;
        }

        const eligibleJobs = allJobs.filter(function (job) {
            return isEligible(currentStudent, job);
        });

        const eligibilitySnapshot = document.getElementById(
            "eligibilitySnapshot"
        );

        eligibilitySnapshot.innerHTML = `
            <div class="eligibility-content">
                <h4>Placement Eligibility</h4>
                <p>Eligible for ${eligibleJobs.length} of ${allJobs.length} postings</p>
            </div>
            <span class="badge ${eligibleJobs.length > 0 ? "badge-active" : "badge-neutral"}">${eligibleJobs.length} Eligible</span>
        `;

        // ---------- Upcoming job deadlines ----------

        // MongoDB job IDs use _id, not id
        const appliedJobIds = myApplications.map(function (application) {
            return String(application.jobId);
        });

        const availableJobs = allJobs.filter(function (job) {
            const notApplied = !appliedJobIds.includes(String(job._id));
            const eligible = isEligible(currentStudent, job);

            return notApplied && eligible;
        });

        availableJobs.sort(function (a, b) {
            return new Date(a.deadline) - new Date(b.deadline);
        });

        const upcomingJobs = availableJobs.slice(0, 3);
        const upcomingDeadlines = document.getElementById("upcomingDeadlines");

        upcomingDeadlines.replaceChildren();

        if (upcomingJobs.length === 0) {
            const emptyCard = document.createElement("div");
            emptyCard.className = "card empty";
            emptyCard.style.gridColumn = "1 / -1";
            emptyCard.textContent = "No upcoming eligible deadlines right now.";
            upcomingDeadlines.appendChild(emptyCard);
        }

        upcomingJobs.forEach(function (job) {
            const card = document.createElement("div");
            card.className = "card";

            const company = document.createElement("h4");
            company.textContent = job.company;

            const role = document.createElement("p");
            role.textContent = job.role;

            const deadline = document.createElement("p");
            deadline.textContent =
                "Deadline: " + new Date(job.deadline).toLocaleDateString();

            card.appendChild(company);
            card.appendChild(role);
            card.appendChild(deadline);

            upcomingDeadlines.appendChild(card);
        });

    } catch (error) {
        console.error("Dashboard loading error:", error);
        alert("Could not load dashboard data. Please check your connection.");
    }
}

// Load dashboard data
loadDashboard();

// Handle logout
document.getElementById("logoutBtn").addEventListener("click", function (e) {
    e.preventDefault();
    logout();
});

