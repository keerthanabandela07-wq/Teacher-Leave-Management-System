// GET SAVED LEAVE APPLICATIONS

function getApplications() {
    return JSON.parse(localStorage.getItem("leaveApplications")) || [];
}


// SAVE APPLICATIONS

function saveApplications(applications) {
    localStorage.setItem("leaveApplications", JSON.stringify(applications));
}


// LEAVE APPLICATION FORM

const leaveForm = document.getElementById("leaveForm");

if (leaveForm) {
        const today = new Date().toISOString().split("T")[0];

    document.getElementById("fromDate").setAttribute("min", today);
    document.getElementById("toDate").setAttribute("min", today);
    document.getElementById("fromDate").addEventListener("change", function() {

    document.getElementById("toDate").setAttribute("min", this.value);

});

    leaveForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = document.getElementById("teacherName").value.trim();
        const department = document.getElementById("department").value;
        const type = document.getElementById("leaveType").value;
        const from = document.getElementById("fromDate").value;
        const to = document.getElementById("toDate").value;
        const reason = document.getElementById("reason").value.trim();

        if (to < from) {
            alert("End date cannot be earlier than start date!");
            return;
        }

        const application = {
    id: Date.now(),
    submittedDate: new Date().toLocaleDateString(),
    name: name,
    username: localStorage.getItem("loggedInTeacher"),
    department: department,
    type: type,
    from: from,
    to: to,
    reason: reason,
    status: "Pending"
};

        let applications = getApplications();

        applications.push(application);

        saveApplications(applications);

        document.getElementById("formMessage").innerHTML = `
    <strong>Application Submitted Successfully!</strong><br>
    Dear ${name}, your ${type} request has been submitted.<br>
    Department: ${department}<br>
    Leave Period: ${from} to ${to}<br>
    Status: Pending
`;

document.getElementById("formMessage").style.color = "green";

leaveForm.reset();

    });

}


// TEACHER DASHBOARD

function loadTeacherDashboard() {

    const teacherTable = document.getElementById("teacherRequests");

    if (!teacherTable) {
        return;
    }

    
const loggedInUsername = localStorage.getItem("loggedInTeacher");
const applications = getApplications().filter(function(app) {
    return app.username === loggedInUsername;
});

const teachers = JSON.parse(localStorage.getItem("teachers")) || [];

for (let i = 0; i < teachers.length; i++) {

    if (teachers[i].username === loggedInUsername) {

        document.getElementById("teacherNameDisplay").innerText =
            teachers[i].name;

        document.getElementById("teacherUsernameDisplay").innerText =
            teachers[i].username;

        document.getElementById("teacherDepartmentDisplay").innerText =
            teachers[i].department;

        break;
    }
}

    let approved = 0;
    let pending = 0;
    let rejected = 0;

    teacherTable.innerHTML = "";

    applications.forEach(function(app) {

        if (app.status === "Approved") {
            approved++;
        } else if (app.status === "Pending") {
            pending++;
        } else if (app.status === "Rejected") {
            rejected++;
        }

        teacherTable.innerHTML += `
    <tr>
        <td>${app.id}</td>
        <td>${app.submittedDate || "Not available"}</td>
        <td>${app.type}</td>
        <td>${app.from}</td>
        <td>${app.to}</td>
        <td>${app.reason}</td>
        <td>${app.status}</td>
    </tr>
`;
    });

    if (applications.length === 0) {
        teacherTable.innerHTML = `
            <tr>
                <td colspan="7">No leave applications submitted yet.</td>
            </tr>
        `;
    }

    document.getElementById("totalRequests").innerText = applications.length;
    document.getElementById("approvedRequests").innerText = approved;
    document.getElementById("pendingRequests").innerText = pending;
    document.getElementById("rejectedRequests").innerText = rejected;

}


// ADMIN DASHBOARD
// ADMIN DASHBOARD

function loadAdminDashboard() {

    const adminTable = document.getElementById("adminRequests");

    if (!adminTable) {
        return;
    }

    const applications = getApplications();

    let approved = 0;
    let pending = 0;
    let rejected = 0;

    applications.forEach(function(app) {

        if (app.status === "Approved") {
            approved++;
        } else if (app.status === "Pending") {
            pending++;
        } else if (app.status === "Rejected") {
            rejected++;
        }

    });

    document.getElementById("adminTotal").innerText = applications.length;
    document.getElementById("adminPending").innerText = pending;
    document.getElementById("adminApproved").innerText = approved;
    document.getElementById("adminRejected").innerText = rejected;


    // SEARCH AND FILTER VALUES

    const searchText = document.getElementById("searchTeacher").value.toLowerCase();

    const departmentValue = document.getElementById("filterDepartment").value;

    const statusValue = document.getElementById("filterStatus").value;


    // FILTER APPLICATIONS

    const filteredApplications = applications.filter(function(app) {

        const nameMatch = app.name.toLowerCase().includes(searchText);

        const departmentMatch =
            departmentValue === "" || app.department === departmentValue;

        const statusMatch =
            statusValue === "" || app.status === statusValue;

        return nameMatch && departmentMatch && statusMatch;

    });


    // DISPLAY APPLICATIONS

    adminTable.innerHTML = "";

    filteredApplications.forEach(function(app) {

        let actionButtons = "";

        if (app.status === "Pending") {

            actionButtons = `
                <button class="approve-btn"
                onclick="updateStatus(${app.id}, 'Approved')">
                    Approve
                </button>

                <button class="reject-btn"
                onclick="updateStatus(${app.id}, 'Rejected')">
                    Reject
                </button>
            `;

        } else {

            actionButtons = "Completed";

        }

        adminTable.innerHTML += `
            <tr>
                <td>${app.id}</td>
                <td>${app.submittedDate || "Not available"}</td>
                <td>${app.name}</td>
                <td>${app.department}</td>
                <td>${app.type}</td>
                <td>${app.from}</td>
                <td>${app.to}</td>
                <td>${app.reason}</td>

                <td>
                    <span class="status-badge status-${app.status.toLowerCase()}">
                        ${app.status}
                    </span>
                </td>

                <td>${actionButtons}</td>
            </tr>
        `;

    });


    // NO APPLICATIONS MESSAGE

    if (filteredApplications.length === 0) {

        adminTable.innerHTML = `
            <tr>
                <td colspan="10">No matching applications found.</td>
            </tr>
        `;

    }

}


// SEARCH AND FILTER EVENTS

const searchTeacher = document.getElementById("searchTeacher");
const filterDepartment = document.getElementById("filterDepartment");
const filterStatus = document.getElementById("filterStatus");

if (searchTeacher) {
    searchTeacher.addEventListener("input", loadAdminDashboard);
}

if (filterDepartment) {
    filterDepartment.addEventListener("change", loadAdminDashboard);
}

if (filterStatus) {
    filterStatus.addEventListener("change", loadAdminDashboard);
}


// APPROVE OR REJECT APPLICATION

function updateStatus(id, newStatus) {

    let applications = getApplications();

    applications.forEach(function(app) {

        if (app.id === id) {
            app.status = newStatus;
        }

    });

    saveApplications(applications);

    loadAdminDashboard();

    alert("Application " + newStatus + " successfully!");

}
// TEACHER DASHBOARD ACCESS PROTECTION

if (window.location.pathname.endsWith("teacher.html")) {

    const loggedInRole = localStorage.getItem("loggedInRole");

    if (loggedInRole !== "teacher") {

        alert("Please login as a Teacher to access this page.");

        window.location.href = "login.html";

    }

}
// ADMIN DASHBOARD ACCESS PROTECTION

if (window.location.pathname.endsWith("admin.html")) {

    const loggedInRole = localStorage.getItem("loggedInRole");

    if (loggedInRole !== "admin") {

        alert("Please login as an Administrator to access this page.");

        window.location.href = "login.html";

    }

}


// LOAD DASHBOARDS

loadTeacherDashboard();
loadAdminDashboard();
// DOWNLOAD TEACHER LEAVE HISTORY

// DOWNLOAD TEACHER LEAVE HISTORY

const downloadHistory = document.getElementById("downloadHistory");

if (downloadHistory) {

    downloadHistory.addEventListener("click", function() {

        const loggedInUsername = localStorage.getItem("loggedInTeacher");

        const applications = getApplications().filter(function(app) {
            return app.username === loggedInUsername;
        });

        if (applications.length === 0) {
            alert("No leave history available to download!");
            return;
        }

        let csvContent = "Application ID,Submitted Date,Teacher Name,Department,Leave Type,From Date,To Date,Reason,Status\n";

        applications.forEach(function(app) {

            csvContent += `"${app.id}","${app.submittedDate || "Not available"}","${app.name}","${app.department}","${app.type}","${app.from}","${app.to}","${app.reason}","${app.status}"\n`;

        });

        const blob = new Blob([csvContent], {
            type: "text/csv"
        });

        const link = document.createElement("a");

        link.href = URL.createObjectURL(blob);
        link.download = "Teacher_Leave_History.csv";

        link.click();

        URL.revokeObjectURL(link.href);

    });

}
// EXPORT ALL APPLICATIONS (ADMIN)

const exportApplications = document.getElementById("exportApplications");

if (exportApplications) {

    exportApplications.addEventListener("click", function() {

        const applications = getApplications();

        if (applications.length === 0) {
            alert("No applications available to export!");
            return;
        }

        let csvContent = "Teacher Name,Department,Leave Type,From Date,To Date,Reason,Status\n";

        applications.forEach(function(app) {

            csvContent += `"${app.name}","${app.department}","${app.type}","${app.from}","${app.to}","${app.reason}","${app.status}"\n`;

        });

        const blob = new Blob([csvContent], {
            type: "text/csv"
        });

        const link = document.createElement("a");

        link.href = URL.createObjectURL(blob);
        link.download = "All_Teacher_Leave_Applications.csv";

        link.click();

        URL.revokeObjectURL(link.href);

    });

}
// LOGIN FUNCTIONALITY
// LOGIN FUNCTIONALITY

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;
        const role = document.getElementById("role").value;

        // ADMIN LOGIN

        if (role === "admin" &&
            username === "admin" &&
            password === "admin123") {

            localStorage.setItem("loggedInRole", "admin");

            window.location.href = "admin.html";

            return;
        }

        // TEACHER LOGIN

        if (role === "teacher") {

            let teachers = JSON.parse(localStorage.getItem("teachers")) || [];

            let validTeacher = null;

            for (let i = 0; i < teachers.length; i++) {

                if (teachers[i].username === username &&
                    teachers[i].password === password) {

                    validTeacher = teachers[i];
                    break;

                }

            }

            if (validTeacher) {

                localStorage.setItem("loggedInRole", "teacher");
                localStorage.setItem("loggedInTeacher", username);

                window.location.href = "teacher.html";

            } else {

                document.getElementById("loginMessage").innerText =
                    "Invalid teacher username or password!";

                document.getElementById("loginMessage").style.color = "red";

            }

        }

    });

}

// LOGOUT FUNCTIONALITY

document.addEventListener("DOMContentLoaded", function() {

    const logoutButtons = document.querySelectorAll(".logout-btn");

    logoutButtons.forEach(function(button) {

        button.addEventListener("click", function(event) {

            event.preventDefault();

            localStorage.removeItem("loggedInRole");

            window.location.href = "login.html";

        });

    });

});
// TEACHER REGISTRATION

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = document.getElementById("regName").value.trim();
        const username = document.getElementById("regUsername").value.trim();
        const department = document.getElementById("regDepartment").value;
        const password = document.getElementById("regPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {

            document.getElementById("registerMessage").innerText =
                "Passwords do not match!";

            return;

        }

        let teachers = JSON.parse(localStorage.getItem("teachers")) || [];

        for (let i = 0; i < teachers.length; i++) {

            if (teachers[i].username === username) {

                document.getElementById("registerMessage").innerText =
                    "Username already exists!";

                return;

            }

        }

        const newTeacher = {
            name: name,
            username: username,
            department: department,
            password: password
        };

        teachers.push(newTeacher);

        localStorage.setItem("teachers", JSON.stringify(teachers));

        document.getElementById("registerMessage").innerText =
            "Registration successful! Please login.";

        document.getElementById("registerMessage").style.color = "green";

        registerForm.reset();

    });

}