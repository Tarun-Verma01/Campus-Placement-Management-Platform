function getCurrentStudent() {
    const studentData = localStorage.getItem("currentStudent");

    if (!studentData) {
        return null;
    }

    try {
        return JSON.parse(studentData);
    } catch (error) {
        return null;
    }
}

// Protect student pages
function authGuard() {
    const student = getCurrentStudent();

    if (!student) {
        alert("You are not logged in. Redirecting to login page.");
        window.location.href = "../login.html";
        return null;
    }

    return student;
}

// Log out
function logout() {
    localStorage.removeItem("currentStudent");
    localStorage.removeItem("studentToken");
    window.location.href = "../index.html";
}

// Initialize shared student shell UI (sidebar drawer & profile indicator)
function initStudentShell() {
    const student = getCurrentStudent();
    const sidebarEmail = document.getElementById("sidebarStudentEmail");
    const portalEmail = document.getElementById("studentPortalEmail");
    const portalName = document.getElementById("studentPortalName");
    const avatar = document.getElementById("studentAvatar");

    if (student) {
        if (sidebarEmail && student.email) {
            sidebarEmail.textContent = student.email;
        }
        if (portalEmail && student.email) {
            portalEmail.textContent = student.email;
        }
        if (portalName && student.name) {
            portalName.textContent = student.name;
        }
        if (avatar && student.name) {
            const parts = student.name.trim().split(/\s+/).filter(Boolean);
            const initials = parts.length >= 2
                ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
                : student.name.trim().slice(0, 2).toUpperCase();
            if (initials) {
                avatar.textContent = initials;
            }
        }
    }

    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebarBackdrop");
    const openBtn = document.getElementById("sidebarOpenBtn");
    const closeBtn = document.getElementById("sidebarCloseBtn");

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
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initStudentShell);
} else {
    initStudentShell();
}

